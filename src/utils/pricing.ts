import { EXTRA_OPTIONS, SERVICES, VEHICLE_CLASSES } from '../data/catalog';
import type { PriceEstimate, QuizState, UrgencyId } from '../types/detailing';

export const EXPRESS_SURCHARGE_RATE = 0.2;
const ROUNDING_STEP = 1_000;

export function roundToStep(value: number, step: number = ROUNDING_STEP): number {
  if (value <= 0) return 0;
  return Math.round(value / step) * step;
}

export function formatRub(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function pluralizeDays(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
  return 'дней';
}

export function formatDuration(
  minDays: number,
  maxDays: number,
  urgency: UrgencyId,
): { label: string; expressNote: string | null } {
  if (minDays <= 0 && maxDays <= 0) {
    return {
      label: urgency === 'express' ? 'Экспресс 24ч' : 'Уточняется после выбора',
      expressNote: urgency === 'express' ? 'Приоритетная запись вне очереди' : null,
    };
  }

  if (urgency === 'express') {
    if (maxDays <= 3.5) {
      return {
        label: 'до 24 часов',
        expressNote: 'Две смены мастеров, приоритетный бокс',
      };
    }
    return {
      label: '24–48 часов',
      expressNote: 'Срочный цикл в 2 смены (крупный объём)',
    };
  }

  const roundedMin = Math.max(1, Math.floor(minDays));
  const roundedMax = Math.max(roundedMin, Math.ceil(maxDays));

  if (roundedMin === roundedMax) {
    return {
      label: `${roundedMin} ${pluralizeDays(roundedMin)}`,
      expressNote: null,
    };
  }

  return {
    label: `${roundedMin}–${roundedMax} ${pluralizeDays(roundedMax)}`,
    expressNote: null,
  };
}

export function calculateEstimate(state: QuizState): PriceEstimate {
  const vehicleClass = VEHICLE_CLASSES.find((item) => item.id === state.vehicleClassId) ?? null;
  const service = SERVICES.find((item) => item.id === state.serviceId) ?? null;
  const selectedExtras = EXTRA_OPTIONS.filter((item) => state.extraIds.includes(item.id));

  const multiplier = vehicleClass?.multiplier ?? 1.0;

  const baseMin = service ? roundToStep(service.baseMin * multiplier) : 0;
  const baseMax = service ? roundToStep(service.baseMax * multiplier) : 0;

  const rawExtrasMin = selectedExtras.reduce((sum, item) => sum + item.minPrice, 0);
  const rawExtrasMax = selectedExtras.reduce((sum, item) => sum + item.maxPrice, 0);
  const extrasMin = roundToStep(rawExtrasMin);
  const extrasMax = roundToStep(rawExtrasMax);

  const subtotalMin = baseMin + extrasMin;
  const subtotalMax = baseMax + extrasMax;

  const isExpress = state.urgency === 'express';
  const expressSurchargeMin = isExpress ? roundToStep(subtotalMin * EXPRESS_SURCHARGE_RATE) : 0;
  const expressSurchargeMax = isExpress ? roundToStep(subtotalMax * EXPRESS_SURCHARGE_RATE) : 0;

  const totalMin = subtotalMin + expressSurchargeMin;
  const totalMax = subtotalMax + expressSurchargeMax;

  const extraDays = selectedExtras.reduce((sum, item) => sum + item.extraDays, 0);
  const totalMinDays = (service?.minDays ?? 0) + (extraDays >= 1 ? Math.floor(extraDays * 0.7) : 0);
  const totalMaxDays = (service?.maxDays ?? 0) + extraDays;

  const duration = formatDuration(
    service || selectedExtras.length > 0 ? totalMinDays : 0,
    service || selectedExtras.length > 0 ? totalMaxDays : 0,
    state.urgency,
  );

  return {
    min: totalMin,
    max: totalMax,
    baseMin,
    baseMax,
    extrasMin,
    extrasMax,
    expressSurchargeMin,
    expressSurchargeMax,
    durationLabel: duration.label,
    hasService: Boolean(service),
    isExpress,
    expressNote: duration.expressNote,
  };
}

export function generateRequestId(): string {
  const num = 100 + Math.floor(Math.random() * 900);
  return `#APX-${num}`;
}
