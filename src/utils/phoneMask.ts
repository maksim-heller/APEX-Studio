import type { LeadFormValues, LeadValidationErrors } from '../types/detailing';

/**
 * Extracts up to 10 national Russian digits from user input (e.g. "9991234567").
 * Strips a leading country/trunk code ("+7", "7", or "8") on formatted or 11-digit
 * sequences while keeping an explicitly pasted "+7 (7XX)" code intact so validation
 * can clearly reject non-Russian prefixes.
 */
export function extractRuDigits(raw: string): string {
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, '');

  if (!digits) return '';

  if (
    trimmed.startsWith('+7') ||
    trimmed.startsWith('7 ') ||
    trimmed.startsWith('7(') ||
    trimmed.startsWith('8 ') ||
    trimmed.startsWith('8(')
  ) {
    digits = digits.slice(1);
  } else if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    digits = digits.slice(1);
  } else if (trimmed === '7' || digits.startsWith('8')) {
    digits = digits.slice(1);
  }

  return digits.slice(0, 10);
}

/**
 * Formats input into "+7 (999) 123-45-67" (10 digits after +7).
 */
export function formatRuPhone(raw: string): string {
  const national = extractRuDigits(raw);
  if (!national) return '';

  const p1 = national.slice(0, 3);
  const p2 = national.slice(3, 6);
  const p3 = national.slice(6, 8);
  const p4 = national.slice(8, 10);

  let result = `+7 (${p1}`;
  if (national.length >= 3) {
    result += ')';
  }
  if (p2) {
    result += ` ${p2}`;
  }
  if (p3) {
    result += `-${p3}`;
  }
  if (p4) {
    result += `-${p4}`;
  }

  return result;
}

/**
 * Validates Russian phone numbers: exactly 10 digits after +7 using Russian DEF/ABC
 * prefixes (3xx, 4xx, 8xx, 9xx), explicitly excluding Kazakhstan +7 7XX codes.
 */
export function isValidRuPhone(formatted: string): boolean {
  const national = extractRuDigits(formatted);
  return national.length === 10 && /^[3489]/.test(national);
}

export function validateLeadForm(values: LeadFormValues): LeadValidationErrors {
  const errors: LeadValidationErrors = {};
  const cleanName = values.name.trim();

  if (cleanName.length === 0) {
    errors.name = 'Введите ваше имя';
  } else if (cleanName.length < 2) {
    errors.name = 'Имя должно содержать минимум 2 символа';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Введите номер телефона';
  } else if (!isValidRuPhone(values.phone)) {
    const national = extractRuDigits(values.phone);
    errors.phone = national.startsWith('7')
      ? 'Укажите российский номер в формате +7 (999) 123-45-67 (без кода 7XX)'
      : 'Укажите номер в формате +7 (999) 123-45-67';
  }

  if (!values.consent) {
    errors.consent = 'Подтвердите согласие на обработку данных';
  }

  return errors;
}
