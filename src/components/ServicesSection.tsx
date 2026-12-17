import { ArrowUpRight } from 'lucide-react';
import { SERVICES } from '../data/catalog';
import type { ServiceId } from '../types/detailing';
import { formatRub } from '../utils/pricing';

interface ServicesSectionProps {
  selectedServiceId: ServiceId | null;
  onSelectService: (serviceId: ServiceId) => void;
}

export function ServicesSection({ selectedServiceId, onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Направления студии</p>
            <h2
              id="services-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Защита и восстановление на заводском уровне
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-[#A1A1AA] max-w-md leading-relaxed">
            Работаем в закрытых беспылевых боксах с контролем температуры и освещения. Выберите услугу,
            чтобы сразу подставить её в калькулятор.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {SERVICES.map((service, index) => {
            const isWide = index === 0 || index === 3;
            const isSelected = selectedServiceId === service.id;

            return (
              <article
                key={service.id}
                className={`${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                } group rounded-2xl bg-[#121215] border p-6 sm:p-8 flex flex-col justify-between gap-8 transition-colors duration-200 ${
                  isSelected
                    ? 'border-[#F59E0B]/60'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-[#A1A1AA]">
                    <div className="inline-flex items-center gap-2 tabular-nums">
                      <span className="font-semibold text-[#F59E0B]">{service.index}.</span>
                      <span>{service.warranty}</span>
                    </div>
                    <span className="tabular-nums">
                      {service.minDays}–{service.maxDays}{' '}
                      {service.maxDays <= 4 ? 'дня' : 'дней'}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#F4F4F5] tracking-tight">
                    {service.name}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed max-w-xl">
                    {service.summary}
                  </p>

                  <ul
                    className={`mt-6 grid grid-cols-1 ${
                      isWide ? 'sm:grid-cols-2' : ''
                    } gap-x-6 gap-y-2.5 text-[13px] text-[#D4D4D8]`}
                  >
                    {service.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#F59E0B] shrink-0" aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs text-[#A1A1AA]">Базовая стоимость</span>
                    <span className="mt-0.5 block font-display text-lg sm:text-xl font-bold text-[#F4F4F5] tabular-nums">
                      от {formatRub(service.baseMin)} ₽
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectService(service.id)}
                    aria-label={`Рассчитать услугу «${service.name}»`}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium border transition-colors min-h-[44px] whitespace-nowrap ${
                      isSelected
                        ? 'border-[#F59E0B]/70 bg-[#F59E0B]/12 text-[#F59E0B]'
                        : 'border-white/10 bg-white/[0.03] text-[#F4F4F5] hover:border-[#F59E0B]/50 hover:text-[#F59E0B]'
                    }`}
                  >
                    <span>{isSelected ? 'Выбрано' : 'Рассчитать'}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
