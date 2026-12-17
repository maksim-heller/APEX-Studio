import assert from 'node:assert/strict';
import test from 'node:test';
import handler, {
  escapeHtml,
  formatTelegramMessage,
  normalizeRuPhone,
  validateLeadPayload,
} from '../../api/lead.js';
import type { LeadRequestInput } from '../types/detailing';
import { generateRequestId } from '../utils/pricing';
import { submitLead } from './submitLead';

const SAMPLE_INPUT: LeadRequestInput = {
  requestId: '#APX-482',
  name: 'Александр',
  phone: '+7 (999) 123-45-67',
  contactMethod: 'telegram',
  vehicleClass: 'Внедорожник / G-класс',
  service: 'Оклейка полиуретаном',
  extras: ['Антидождь на все стёкла'],
  urgency: 'express',
  priceMin: 320_000,
  priceMax: 407_000,
  durationLabel: '24–48 часов',
  honeypot: '',
};

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown = null;
  return {
    setHeader(key: string, value: string) {
      headers[key.toLowerCase()] = value;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
    get result() {
      return { statusCode, headers, body };
    },
  };
}

test('generateRequestId produces #APX-XXX format', () => {
  for (let i = 0; i < 20; i += 1) {
    assert.match(generateRequestId(), /^#APX-\d{3}$/);
  }
});

test('api/lead helpers validate Russian phones (11 digits after +7/8) and escape HTML', () => {
  assert.equal(normalizeRuPhone('+7 (999) 123-45-67'), '+7 (999) 123-45-67');
  assert.equal(normalizeRuPhone('89991234567'), '+7 (999) 123-45-67');
  assert.equal(normalizeRuPhone('7 (495) 555-22-11'), '+7 (495) 555-22-11');
  assert.equal(normalizeRuPhone('9991234567'), null);
  assert.equal(normalizeRuPhone('+7 (777) 123-45-67'), null);
  assert.equal(normalizeRuPhone('+7 (999) 123-45-678'), null);

  assert.equal(
    escapeHtml('<script>alert("x")</script> & \'tag\''),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;tag&#39;',
  );

  const valid = validateLeadPayload({
    ...SAMPLE_INPUT,
    name: '<b>Иван</b> & Петр',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    const html = formatTelegramMessage(valid.data, new Date('2026-12-17T12:00:00Z'));
    assert.match(html, /🔥 <b>Новая заявка APEX DETAIL \(Москва\)<\/b>/);
    assert.match(html, /&lt;b&gt;Иван&lt;\/b&gt; &amp; Петр/);
    assert.doesNotMatch(html, /<b>Иван<\/b>/);
    assert.match(html, /от 320 000 — до 407 000 ₽/);
    assert.match(html, /17\.12\.2026, 15:00 МСК/);
  }
});

test('api/lead handler rejects non-POST with 405 and silently accepts honeypot hits', async () => {
  const getRes = createMockRes();
  await handler({ method: 'GET' }, getRes);
  assert.equal(getRes.result.statusCode, 405);
  assert.equal(getRes.result.headers.allow, 'POST');

  let calledTelegram = false;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    calledTelegram = true;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  try {
    const botRes = createMockRes();
    await handler(
      { method: 'POST', body: { ...SAMPLE_INPUT, honeypot: 'https://spam.example' } },
      botRes,
    );
    assert.equal(botRes.result.statusCode, 200);
    assert.deepEqual(botRes.result.body, { ok: true, requestId: '#APX-482' });
    assert.equal(calledTelegram, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('api/lead handler validates body, checks env credentials, and forwards HTML to Telegram', async () => {
  const badRes = createMockRes();
  await handler({ method: 'POST', body: { name: 'А', phone: '+7 (701) 123-45-67' } }, badRes);
  assert.equal(badRes.result.statusCode, 400);

  const prevToken = process.env.TG_BOT_TOKEN;
  const prevChat = process.env.TG_CHAT_ID;
  const originalFetch = globalThis.fetch;

  try {
    delete process.env.TG_BOT_TOKEN;
    delete process.env.TG_CHAT_ID;
    const noEnvRes = createMockRes();
    await handler({ method: 'POST', body: SAMPLE_INPUT }, noEnvRes);
    assert.equal(noEnvRes.result.statusCode, 503);

    process.env.TG_BOT_TOKEN = '123456789:ABCDEF_valid_token_value_12345';
    process.env.TG_CHAT_ID = '-1001234567890';

    let capturedUrl = '';
    let capturedBody: Record<string, unknown> = {};
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      capturedUrl = String(url);
      capturedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;

    const okRes = createMockRes();
    await handler({ method: 'POST', body: SAMPLE_INPUT }, okRes);
    assert.equal(okRes.result.statusCode, 200);
    assert.deepEqual(okRes.result.body, { ok: true, requestId: '#APX-482' });
    assert.equal(
      capturedUrl,
      'https://api.telegram.org/bot123456789:ABCDEF_valid_token_value_12345/sendMessage',
    );
    assert.equal(capturedBody.chat_id, '-1001234567890');
    assert.equal(capturedBody.parse_mode, 'HTML');
    assert.match(String(capturedBody.text), /#APX-482/);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevToken === undefined) delete process.env.TG_BOT_TOKEN;
    else process.env.TG_BOT_TOKEN = prevToken;
    if (prevChat === undefined) delete process.env.TG_CHAT_ID;
    else process.env.TG_CHAT_ID = prevChat;
  }
});

test('submitLead handles live 200, 400 validation errors, 404/HTML/network demo fallback', async () => {
  const live = await submitLead(SAMPLE_INPUT, {
    demoDelayMs: 0,
    fetchImpl: async () =>
      new Response(JSON.stringify({ ok: true, requestId: '#APX-777' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  });
  assert.deepEqual(live, { ok: true, mode: 'live', requestId: '#APX-777' });

  const validationErr = await submitLead(SAMPLE_INPUT, {
    demoDelayMs: 0,
    fetchImpl: async () =>
      new Response(JSON.stringify({ ok: false, error: 'Неверный телефон' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
  });
  assert.equal(validationErr.ok, false);
  if (!validationErr.ok) {
    assert.equal(validationErr.error, 'Неверный телефон');
  }

  const demo404 = await submitLead(SAMPLE_INPUT, {
    demoDelayMs: 0,
    fetchImpl: async () => new Response('Not Found', { status: 404 }),
  });
  assert.deepEqual(demo404, { ok: true, mode: 'demo', requestId: '#APX-482' });

  const demoHtml = await submitLead(SAMPLE_INPUT, {
    demoDelayMs: 0,
    fetchImpl: async () =>
      new Response('<!doctype html><html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      }),
  });
  assert.deepEqual(demoHtml, { ok: true, mode: 'demo', requestId: '#APX-482' });

  const demoNetwork = await submitLead(SAMPLE_INPUT, {
    demoDelayMs: 0,
    fetchImpl: async () => {
      throw new TypeError('Failed to fetch');
    },
  });
  assert.deepEqual(demoNetwork, { ok: true, mode: 'demo', requestId: '#APX-482' });
});
