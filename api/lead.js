const TELEGRAM_TOKEN_PATTERN = /^\d+:[A-Za-z0-9_-]{20,}$/;
const REQUEST_ID_PATTERN = /^#?APX-\d{3,6}$/;
const CONTROL_CHARS_PATTERN = /[\u0000-\u001F\u007F]/g;
const MAX_BODY_BYTES = 16_384;
const TELEGRAM_TIMEOUT_MS = 10_000;

const CONTACT_METHOD_LABELS = {
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  phone: 'Звонок',
  Telegram: 'Telegram',
  WhatsApp: 'WhatsApp',
  Звонок: 'Звонок',
};

const URGENCY_LABELS = {
  standard: 'Стандартная',
  express: 'Экспресс (+20%)',
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeText(value, maxLength = 120) {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_PATTERN, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function formatRub(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '0';
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function generateServerRequestId() {
  const num = 100 + Math.floor(Math.random() * 900);
  return `#APX-${num}`;
}

export function sanitizeRequestId(raw) {
  if (typeof raw !== 'string') return generateServerRequestId();
  const trimmed = raw.trim();
  if (!REQUEST_ID_PATTERN.test(trimmed)) return generateServerRequestId();
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}

/**
 * Validates and normalizes a Russian phone number:
 * 11 digits total starting with 7 or 8 (10 digits after +7 / 8)
 * with Russian DEF/ABC prefix (3xx, 4xx, 8xx, 9xx).
 */
export function normalizeRuPhone(raw) {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 11) return null;
  if (digits[0] !== '7' && digits[0] !== '8') return null;

  const national = digits.slice(1);
  if (!/^[3489]\d{9}$/.test(national)) return null;

  return `+7 (${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6, 8)}-${national.slice(8, 10)}`;
}

export function formatMoscowTimestamp(date = new Date()) {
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

export function validateLeadPayload(rawBody) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      error: 'Некорректный формат данных заявки.',
      fields: {},
    };
  }

  const fields = {};
  const name = sanitizeText(rawBody.name, 80);
  if (name.length === 0) {
    fields.name = 'Введите ваше имя';
  } else if (name.length < 2) {
    fields.name = 'Имя должно содержать минимум 2 символа';
  }

  const normalizedPhone = normalizeRuPhone(rawBody.phone);
  if (!normalizedPhone) {
    fields.phone = 'Укажите российский номер в формате +7 (999) 123-45-67';
  }

  if (Object.keys(fields).length > 0) {
    return {
      ok: false,
      error: 'Проверьте корректность имени и номера телефона.',
      fields,
    };
  }

  const rawContact = sanitizeText(rawBody.contactMethod, 24);
  const contactLabel = CONTACT_METHOD_LABELS[rawContact] ?? 'Телефон';

  const vehicleClass = sanitizeText(rawBody.vehicleClass, 100) || 'Не указан';
  const service = sanitizeText(rawBody.service, 120) || 'Не указана';

  const extras = Array.isArray(rawBody.extras)
    ? rawBody.extras
        .map((item) => sanitizeText(item, 80))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  const rawUrgency = sanitizeText(rawBody.urgency, 24);
  const urgencyLabel = URGENCY_LABELS[rawUrgency] ?? 'Стандартная';

  const priceMin = Number.isFinite(Number(rawBody.priceMin)) ? Math.max(0, Math.round(Number(rawBody.priceMin))) : 0;
  const priceMax = Number.isFinite(Number(rawBody.priceMax)) ? Math.max(priceMin, Math.round(Number(rawBody.priceMax))) : priceMin;

  const durationLabel = sanitizeText(rawBody.durationLabel, 60) || 'Уточняется';
  const requestId = sanitizeRequestId(rawBody.requestId);

  return {
    ok: true,
    data: {
      requestId,
      name,
      phone: normalizedPhone,
      contactLabel,
      vehicleClass,
      service,
      extras,
      urgencyLabel,
      priceMin,
      priceMax,
      durationLabel,
    },
  };
}

export function formatTelegramMessage(lead, now = new Date()) {
  const priceText =
    lead.priceMin > 0
      ? `от ${formatRub(lead.priceMin)} — до ${formatRub(lead.priceMax)} ₽`
      : 'Уточняется';
  const extrasText = lead.extras.length > 0 ? lead.extras.join(', ') : 'Без допуслуг';

  const lines = [
    '🔥 <b>Новая заявка APEX DETAIL (Москва)</b>',
    `🆔 Заявка: <code>${escapeHtml(lead.requestId)}</code>`,
    '',
    `👤 <b>Имя:</b> ${escapeHtml(lead.name)}`,
    `📞 <b>Телефон:</b> <code>${escapeHtml(lead.phone)}</code>`,
    `💬 <b>Связь:</b> ${escapeHtml(lead.contactLabel)}`,
    '',
    `🚘 <b>Класс авто:</b> ${escapeHtml(lead.vehicleClass)}`,
    `🛡 <b>Услуга:</b> ${escapeHtml(lead.service)}`,
    `➕ <b>Допуслуги:</b> ${escapeHtml(extrasText)}`,
    `⚡ <b>Срочность:</b> ${escapeHtml(lead.urgencyLabel)}`,
    `⏱ <b>Срок работы:</b> ${escapeHtml(lead.durationLabel)}`,
    `💰 <b>Расчётная цена:</b> <b>${escapeHtml(priceText)}</b>`,
    '',
    `🕒 <b>Дата:</b> ${escapeHtml(formatMoscowTimestamp(now))}`,
  ];

  return lines.join('\n');
}

function sendJson(res, statusCode, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(statusCode).json(payload);
}

function parseRequestBody(req) {
  const raw = req.body;
  if (raw === undefined || raw === null) {
    return { ok: false, status: 400, error: 'Пустое тело запроса.' };
  }
  if (typeof raw === 'string') {
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Слишком большой размер запроса.' };
    }
    try {
      return { ok: true, body: JSON.parse(raw) };
    } catch {
      return { ok: false, status: 400, error: 'Некорректный JSON в запросе.' };
    }
  }
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const serializedLength = Buffer.byteLength(JSON.stringify(raw), 'utf8');
    if (serializedLength > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Слишком большой размер запроса.' };
    }
    return { ok: true, body: raw };
  }
  return { ok: false, status: 400, error: 'Некорректный формат данных заявки.' };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Метод не поддерживается.' });
  }

  const parsed = parseRequestBody(req);
  if (!parsed.ok) {
    return sendJson(res, parsed.status, { ok: false, error: parsed.error });
  }

  const body = parsed.body;
  const honeypotValue =
    (typeof body.honeypot === 'string' && body.honeypot.trim()) ||
    (typeof body.website === 'string' && body.website.trim()) ||
    '';

  if (honeypotValue.length > 0) {
    return sendJson(res, 200, {
      ok: true,
      requestId: sanitizeRequestId(body.requestId),
    });
  }

  const validation = validateLeadPayload(body);
  if (!validation.ok) {
    return sendJson(res, 400, {
      ok: false,
      error: validation.error,
      fields: validation.fields,
    });
  }

  const botToken = (process.env.TG_BOT_TOKEN ?? '').trim();
  const chatId = (process.env.TG_CHAT_ID ?? '').trim();

  if (!botToken || !chatId || !TELEGRAM_TOKEN_PATTERN.test(botToken)) {
    console.error('[api/lead] Telegram credentials are not configured properly.');
    return sendJson(res, 503, {
      ok: false,
      error: 'Отправка временно недоступна. Пожалуйста, напишите нам в Telegram или позвоните.',
    });
  }

  const messageText = formatTelegramMessage(validation.data);
  const telegramEndpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);

  try {
    const tgResponse = await fetch(telegramEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });

    if (!tgResponse.ok) {
      console.error(`[api/lead] Telegram API responded with status ${tgResponse.status}.`);
      return sendJson(res, 502, {
        ok: false,
        error: 'Не удалось доставить заявку. Попробуйте ещё раз или напишите нам в Telegram.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      requestId: validation.data.requestId,
    });
  } catch (error) {
    const reason = error && error.name === 'AbortError' ? 'timeout' : 'network error';
    console.error(`[api/lead] Failed to reach Telegram API (${reason}).`);
    return sendJson(res, 502, {
      ok: false,
      error: 'Не удалось связаться с сервером. Попробуйте ещё раз или напишите нам в Telegram.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
