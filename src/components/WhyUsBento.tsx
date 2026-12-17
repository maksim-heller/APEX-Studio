import { motion, useReducedMotion } from 'framer-motion';
import { Award, Camera, Gauge, Lock, Shield, Wind } from 'lucide-react';
import { WHY_US_ITEMS } from '../data/catalog';
import type { BentoFeatureItem, BentoIconId } from '../types/detailing';

function renderBentoIcon(icon: BentoIconId) {
  const cls = 'w-5 h-5';
  switch (icon) {
    case 'wind':
      return <Wind className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    case 'camera':
      return <Camera className={cls} aria-hidden="true" />;
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'lock':
      return <Lock className={cls} aria-hidden="true" />;
    case 'gauge':
      return <Gauge className={cls} aria-hidden="true" />;
  }
}

interface BentoCardProps {
  item: BentoFeatureItem;
  index: number;
  reducedMotion: boolean;
}

function BentoCard({ item, index, reducedMotion }: BentoCardProps) {
  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <motion.article
      onPointerMove={handlePointerMove}
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.45,
        delay: reducedMotion ? 0 : (index % 3) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={
        {
          '--mx': '50%',
          '--my': '0%',
        } as React.CSSProperties
      }
      className={`${item.spanClass} group relative rounded-2xl p-px bg-white/10 transition-colors duration-200`}
    >
      {/* Cursor-tracking amber border glow */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(280px circle at var(--mx) var(--my), rgba(245, 158, 11, 0.65), rgba(255, 255, 255, 0.16) 42%, transparent 72%)',
          }}
        />
      )}

      {/* Card surface */}
      <div className="relative h-full rounded-[15px] bg-[#121215] p-6 sm:p-7 flex flex-col justify-between gap-8 overflow-hidden">
        {/* Soft cursor-tracking surface spotlight */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(360px circle at var(--mx) var(--my), rgba(245, 158, 11, 0.09), transparent 65%)',
            }}
          />
        )}

        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 text-[#F59E0B] group-hover:border-[#F59E0B]/40 transition-colors">
            {renderBentoIcon(item.icon)}
          </span>
          <span className="text-xs font-medium text-[#A1A1AA] tabular-nums whitespace-nowrap">
            {item.metric}
          </span>
        </div>

        <div className="relative z-10">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#F4F4F5] tracking-tight">
            {item.title}
          </h3>
          <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">{item.description}</p>
        </div>
      </div>
    </motion.article>
  );
}

export function WhyUsBento() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Почему выбирают нас</p>
            <h2
              id="why-us-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Стандарты студии, где важен каждый микрон
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-[#A1A1AA] max-w-md leading-relaxed">
            Контролируем условия в боксе, подлинность материалов и безопасность автомобиля на
            каждом этапе — от приёмки до выдачи.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {WHY_US_ITEMS.map((item, index) => (
            <BentoCard
              key={item.id}
              item={item}
              index={index}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
