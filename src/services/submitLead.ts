import type {
  ContactMethod,
  LeadRequestInput,
  LeadValidationErrors,
  SubmitLeadResult,
  UrgencyId,
} from '../types/detailing';
import { formatRub, generateRequestId } from '../utils/pricing';

const DEMO_DELAY_MS = 900;

const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  phone: 'Звонок',
};

const URGENCY_LABELS: Record<UrgencyId, string> = {
  standard: 'Стандартная',
  express: 'Экспресс (+20%)',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoscowTimestamp(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return `${formatted} МСК`;
}

export function buildTelegramPreviewMessage(input: LeadRequestInput, requestId: string): string {
  const priceText =
    input.priceMin > 0
      ? `от ${formatRub(input.priceMin)} — до ${formatRub(input.priceMax)} ₽`
      : 'Уточняется';
  const extrasText = input.extras.length > 0 ? input.extras.join(', ') : 'Без допуслуг';

  return [
    '🔥 <b>Новая заявка APEX DETAIL (Москва)</b>',
    `🆔 Заявка: <code>${escapeHtml(requestId)}</code>`,
    '',
    `👤 <b>Имя:</b> ${escapeHtml(input.name.trim())}`,
    `📞 <b>Телефон:</b> <code>${escapeHtml(input.phone.trim())}</code>`,
    `💬 <b>Связь:</b> ${escapeHtml(CONTACT_METHOD_LABELS[input.contactMethod])}`,
    '',
    `🚘 <b>Класс авто:</b> ${escapeHtml(input.vehicleClass || 'Не указан')}`,
    `🛡 <b>Услуга:</b> ${escapeHtml(input.service || 'Не указана')}`,
    `➕ <b>Допуслуги:</b> ${escapeHtml(extrasText)}`,
    `⚡ <b>Срочность:</b> ${escapeHtml(URGENCY_LABELS[input.urgency])}`,
    `⏱ <b>Срок работы:</b> ${escapeHtml(input.durationLabel || 'Уточняется')}`,
    `💰 <b>Расчётная цена:</b> <b>${escapeHtml(priceText)}</b>`,
    '',
    `🕒 <b>Дата:</b> ${escapeHtml(formatMoscowTimestamp())}`,
  ].join('\n');
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface SubmitLeadOptions {
  fetchImpl?: typeof fetch;
  demoDelayMs?: number;
  endpoint?: string;
}

async function runDemoFallback(
  input: LeadRequestInput,
  requestId: string,
  demoDelayMs: number,
): Promise<SubmitLeadResult> {
  await delay(demoDelayMs);
  const telegramMessage = buildTelegramPreviewMessage(input, requestId);
  console.log('[Демо-режим] Сообщение для Telegram:\n' + telegramMessage);
  return {
    ok: true,
    mode: 'demo',
    requestId,
  };
}

export async function submitLead(
  input: LeadRequestInput,
  options: SubmitLeadOptions = {},
): Promise<SubmitLeadResult> {
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const demoDelayMs = options.demoDelayMs ?? DEMO_DELAY_MS;
  const endpoint = options.endpoint ?? '/api/lead';
  const requestId = input.requestId || generateRequestId();

  const payload = {
    requestId,
    name: input.name.trim(),
    phone: input.phone.trim(),
    contactMethod: input.contactMethod,
    vehicleClass: input.vehicleClass,
    service: input.service,
    extras: input.extras,
    urgency: input.urgency,
    priceMin: input.priceMin,
    priceMax: input.priceMax,
    durationLabel: input.durationLabel,
    honeypot: input.honeypot,
  };

  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');

    // Local Vite preview (e.g. AI Studio) does not mount Vercel /api/* functions:
    // it returns 404/405/501 or an HTML SPA fallback.
    if (
      response.status === 404 ||
      response.status === 405 ||
      response.status === 501 ||
      (!isJson && response.status < 500)
    ) {
      return runDemoFallback(input, requestId, demoDelayMs);
    }

    if (!isJson) {
      return {
        ok: false,
        error: 'Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в Telegram.',
      };
    }

    const data = (await response.json()) as {
      ok?: boolean;
      requestId?: string;
      error?: string;
      fields?: LeadValidationErrors;
    };

    if (response.ok && data.ok) {
      return {
        ok: true,
        mode: 'live',
        requestId: typeof data.requestId === 'string' && data.requestId ? data.requestId : requestId,
      };
    }

    return {
      ok: false,
      error: data.error || 'Не удалось отправить заявку. Попробуйте ещё раз.',
      fields: data.fields,
    };
  } catch {
    return runDemoFallback(input, requestId, demoDelayMs);
  }
}
