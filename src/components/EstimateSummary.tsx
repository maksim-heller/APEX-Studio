import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, ShieldCheck, Zap } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_OPTIONS, SERVICES, VEHICLE_CLASSES } from '../data/catalog';
import type { PriceEstimate, QuizState } from '../types/detailing';
import { formatRub } from '../utils/pricing';
import { AnimatedNumber } from './AnimatedNumber';

interface EstimateSummaryProps {
  quizState: QuizState;
  estimate: PriceEstimate;
  isSubmitted: boolean;
}

export function EstimateSummary({ quizState, estimate, isSubmitted }: EstimateSummaryProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const vehicleClass = VEHICLE_CLASSES.find((item) => item.id === quizState.vehicleClassId) ?? null;
  const service = SERVICES.find((item) => item.id === quizState.serviceId) ?? null;
  const selectedExtras = EXTRA_OPTIONS.filter((item) => quizState.extraIds.includes(item.id));
  const hasAnyPrice = estimate.min > 0 || estimate.max > 0;

  const compactSummaryParts = [
    vehicleClass?.name,
    service?.shortName,
    selectedExtras.length > 0 ? `+${selectedExtras.length} опц.` : null,
    estimate.isExpress ? 'Экспресс' : null,
  ].filter(Boolean);

  return (
    <aside
      aria-label="Предварительный расчёт стоимости"
      data-testid="estimate-summary"
      className="rounded-2xl bg-[#121215]/85 backdrop-blur-xl border border-white/10 p-5 sm:p-6 lg:p-7 flex flex-col gap-4 lg:gap-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#A1A1AA]">
            {isSubmitted ? 'Зафиксированный расчёт' : 'Предварительный расчёт'}
          </p>
          <span className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#E4E4E7] tabular-nums whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
            <span>{estimate.hasService ? estimate.durationLabel : 'После выбора'}</span>
          </span>
        </div>

        <div className="mt-2 font-display tracking-tight flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          {hasAnyPrice ? (
            <>
              <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-sm font-medium text-[#A1A1AA]">от</span>
                <span
                  data-testid="estimate-min"
                  className="text-2xl sm:text-[26px] font-bold text-[#F4F4F5] tabular-nums"
                >
                  <AnimatedNumber value={estimate.min} duration={0.45} /> ₽
                </span>
              </span>
              <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-sm font-medium text-[#A1A1AA]">— до</span>
                <span
                  data-testid="estimate-max"
                  className="text-2xl sm:text-[26px] font-bold text-[#F59E0B] tabular-nums"
                >
                  <AnimatedNumber value={estimate.max} duration={0.45} /> ₽
                </span>
              </span>
            </>
          ) : (
            <span
              data-testid="estimate-placeholder"
              className="text-xl sm:text-2xl font-semibold text-[#F4F4F5] tabular-nums"
            >
              от 18 000 ₽
            </span>
          )}
        </div>

        {!hasAnyPrice && (
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            Выберите класс авто и услугу — сумма пересчитается автоматически.
          </p>
        )}

        {/* Mobile compact toggle row */}
        <div className="lg:hidden mt-3 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <p className="text-xs text-[#D4D4D8] truncate">
            {compactSummaryParts.length > 0
              ? compactSummaryParts.join(' · ')
              : 'Параметры пока не выбраны'}
          </p>
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            aria-controls="estimate-breakdown"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#F59E0B] whitespace-nowrap shrink-0 py-1"
          >
            <span>{mobileExpanded ? 'Скрыть' : 'Детали'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                mobileExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Full breakdown: always visible on desktop, expandable on mobile */}
      <div
        id="estimate-breakdown"
        className={`${mobileExpanded ? 'flex' : 'hidden'} lg:flex flex-col gap-5`}
      >
        <dl className="divide-y divide-white/[0.08] lg:border-y border-b border-white/[0.08] text-sm">
          <div className="py-2.5 lg:py-3 flex items-baseline justify-between gap-4">
            <dt className="text-[#A1A1AA] shrink-0">Класс авто</dt>
            <dd className="text-right font-medium text-[#F4F4F5] truncate">
              {vehicleClass ? (
                vehicleClass.name
              ) : (
                <span className="text-[#71717A] font-normal">Не выбран</span>
              )}
            </dd>
          </div>

          <div className="py-2.5 lg:py-3 flex items-baseline justify-between gap-4">
            <dt className="text-[#A1A1AA] shrink-0">Услуга</dt>
            <dd className="text-right font-medium text-[#F4F4F5]">
              {service ? (
                <span>{service.name}</span>
              ) : (
                <span className="text-[#71717A] font-normal">Не выбрана</span>
              )}
            </dd>
          </div>

          <div className="py-2.5 lg:py-3 flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[#A1A1AA] shrink-0">Доп. опции</dt>
              <dd className="text-right text-xs text-[#A1A1AA] tabular-nums whitespace-nowrap">
                {selectedExtras.length > 0
                  ? `+${formatRub(estimate.extrasMin)} – ${formatRub(estimate.extrasMax)} ₽`
                  : 'Без доп. опций'}
              </dd>
            </div>
            <AnimatePresence initial={false}>
              {selectedExtras.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-wrap justify-end gap-x-2 gap-y-1 text-xs text-[#D4D4D8] pt-0.5"
                >
                  {selectedExtras.map((extra, index) => (
                    <li key={extra.id} className="inline-flex items-center gap-2">
                      {index > 0 && (
                        <span className="text-[#52525B]" aria-hidden="true">·</span>
                      )}
                      <span>{extra.name}</span>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <div className="py-2.5 lg:py-3 flex items-baseline justify-between gap-4">
            <dt className="text-[#A1A1AA] shrink-0 inline-flex items-center gap-1.5">
              {estimate.isExpress && (
                <Zap className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              )}
              <span>Срочность</span>
            </dt>
            <dd className="text-right">
              {estimate.isExpress ? (
                <span className="font-medium text-[#F59E0B] tabular-nums">
                  Экспресс (+20%
                  {estimate.expressSurchargeMin > 0
                    ? `, +${formatRub(estimate.expressSurchargeMin)} ₽`
                    : ''}
                  )
                </span>
              ) : (
                <span className="text-[#D4D4D8]">Обычная запись</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] whitespace-nowrap">
              <Clock className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>Срок работы</span>
            </div>
            <span
              data-testid="estimate-duration"
              className="text-sm font-semibold text-[#F4F4F5] text-right tabular-nums whitespace-nowrap"
            >
              {estimate.hasService || estimate.isExpress ? estimate.durationLabel : 'После выбора'}
            </span>
          </div>

          {estimate.expressNote && (
            <p className="text-xs text-[#F59E0B]/90">{estimate.expressNote}</p>
          )}

          <div className="flex items-start gap-2 pt-1 text-xs text-[#A1A1AA] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Точная цена закрепляется после осмотра кузова под лампой в студии и не растёт в
              процессе работы.
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
