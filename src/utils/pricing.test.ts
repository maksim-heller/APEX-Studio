import assert from 'node:assert/strict';
import test from 'node:test';
import { extractRuDigits, formatRuPhone, isValidRuPhone, validateLeadForm } from './phoneMask';
import { calculateEstimate, formatDuration, formatRub, roundToStep } from './pricing';

test('roundToStep and formatRub format rubles cleanly', () => {
  assert.equal(roundToStep(0), 0);
  assert.equal(roundToStep(35_400), 35_000);
  assert.equal(roundToStep(35_600), 36_000);
  assert.equal(formatRub(315_000), '315 000');
  assert.equal(formatRub(18_000), '18 000');
});

test('calculateEstimate returns zeroed state when nothing is selected', () => {
  const estimate = calculateEstimate({
    vehicleClassId: null,
    serviceId: null,
    extraIds: [],
    urgency: 'standard',
  });
  assert.equal(estimate.hasService, false);
  assert.equal(estimate.min, 0);
  assert.equal(estimate.max, 0);
  assert.equal(estimate.expressSurchargeMin, 0);
});

test('calculateEstimate computes sedan ceramic base tariff accurately in RUB', () => {
  const estimate = calculateEstimate({
    vehicleClassId: 'sedan',
    serviceId: 'ceramic',
    extraIds: [],
    urgency: 'standard',
  });
  assert.equal(estimate.hasService, true);
  assert.equal(estimate.min, 35_000);
  assert.equal(estimate.max, 48_000);
  assert.equal(estimate.durationLabel, '2–3 дня');
  assert.equal(estimate.isExpress, false);
});

test('calculateEstimate applies SUV multiplier, extras, and +20% express surcharge in RUB', () => {
  const estimate = calculateEstimate({
    vehicleClassId: 'suv',
    serviceId: 'ppf',
    extraIds: ['anti-rain', 'wheel-detailing'],
    urgency: 'express',
  });
  // Base PPF 190k–240k * 1.32 = 250_800 – 316_800 -> rounded 251_000 – 317_000
  // Extras: 6k+10k = 16_000, 8k+14k = 22_000
  // Subtotal: 267_000 – 339_000
  // Express 20%: 53_400 -> 53_000, 67_800 -> 68_000
  // Total: 320_000 – 407_000
  assert.equal(estimate.baseMin, 251_000);
  assert.equal(estimate.baseMax, 317_000);
  assert.equal(estimate.extrasMin, 16_000);
  assert.equal(estimate.extrasMax, 22_000);
  assert.equal(estimate.expressSurchargeMin, 53_000);
  assert.equal(estimate.expressSurchargeMax, 68_000);
  assert.equal(estimate.min, 320_000);
  assert.equal(estimate.max, 407_000);
  assert.equal(estimate.isExpress, true);
  assert.equal(estimate.durationLabel, '24–48 часов');
});

test('formatDuration handles express 24h for shorter services', () => {
  const shortExpress = formatDuration(2, 3, 'express');
  assert.equal(shortExpress.label, 'до 24 часов');
  assert.ok(shortExpress.expressNote);
});

test('Russian phone mask normalizes pasted and typed inputs and rejects 7XX codes', () => {
  assert.equal(formatRuPhone(''), '');
  assert.equal(formatRuPhone('999'), '+7 (999)');
  assert.equal(formatRuPhone('9991234567'), '+7 (999) 123-45-67');
  assert.equal(formatRuPhone('+79991234567'), '+7 (999) 123-45-67');
  assert.equal(formatRuPhone('79991234567'), '+7 (999) 123-45-67');
  assert.equal(formatRuPhone('89991234567'), '+7 (999) 123-45-67');
  assert.equal(formatRuPhone('8 (999) 123-45-67'), '+7 (999) 123-45-67');
  assert.equal(formatRuPhone('+7 (999) 123-45'), '+7 (999) 123-45');
  assert.equal(extractRuDigits('7'), '');
  assert.equal(extractRuDigits('+7 (9'), '9');
  assert.equal(extractRuDigits('+7 ('), '');
  assert.equal(isValidRuPhone('+7 (999) 123-45-67'), true);
  assert.equal(isValidRuPhone('+7 (495) 123-45-67'), true);
  assert.equal(isValidRuPhone('+7 (999) 123-45'), false);
  assert.equal(isValidRuPhone('+7 (701) 123-45-67'), false);
});

test('validateLeadForm flags missing fields, rejects 7XX codes, and accepts Russian numbers', () => {
  const invalid = validateLeadForm({
    name: ' ',
    phone: '+7 (999) 12',
    contactMethod: 'whatsapp',
    consent: false,
    honeypot: '',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.phone);
  assert.ok(invalid.consent);

  const kzCode = validateLeadForm({
    name: 'Алексей Смирнов',
    phone: '+7 (701) 123-45-67',
    contactMethod: 'telegram',
    consent: true,
    honeypot: '',
  });
  assert.ok(kzCode.phone);
  assert.equal(kzCode.name, undefined);

  const valid = validateLeadForm({
    name: 'Алексей Смирнов',
    phone: '+7 (999) 123-45-67',
    contactMethod: 'telegram',
    consent: true,
    honeypot: '',
  });
  assert.deepEqual(valid, {});
});
