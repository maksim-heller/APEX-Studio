import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { HERO_STATS, STUDIO_INFO } from '../data/catalog';
import { AnimatedNumber } from './AnimatedNumber';
import { StudioImageFallback } from './StudioImageFallback';

interface HeroProps {
  onStartQuiz: () => void;
  onViewWorks: () => void;
}

const HEADLINE_LINES = [
  'Эталонная защита',
  'и зеркальный блеск',
  'вашего автомобиля',
];

export function Hero({ onStartQuiz, onViewWorks }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);

  const mouseX = useMotionValue(360);
  const mouseY = useMotionValue(280);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 26, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 26, mass: 0.4 });

  const spotlight = useMotionTemplate`radial-gradient(620px circle at ${smoothX}px ${smoothY}px, rgba(245, 158, 11, 0.11), rgba(255, 255, 255, 0.03) 36%, transparent 72%)`;

  const magnetX = useMotionValue(0);
  const magnetY = useMotionValue(0);
  const smoothMagnetX = useSpring(magnetX, { stiffness: 260, damping: 20, mass: 0.25 });
  const smoothMagnetY = useSpring(magnetY, { stiffness: 260, damping: 20, mass: 0.25 });

  const handleSectionMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const handleCtaMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const offsetX = (event.clientX - (rect.left + rect.width / 2)) * 0.14;
    const offsetY = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
    magnetX.set(Math.max(-8, Math.min(8, offsetX)));
    magnetY.set(Math.max(-5, Math.min(5, offsetY)));
  };

  const handleCtaMouseLeave = () => {
    magnetX.set(0);
    magnetY.set(0);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleSectionMouseMove}
      className="relative min-h-[92vh] w-full flex flex-col justify-between overflow-hidden bg-[#09090B]"
    >
      {/* Background photography and architectural atmosphere */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {!imageFailed ? (
          <img
            src={STUDIO_INFO.heroImage}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover object-[74%_58%] sm:object-[72%_center] lg:object-right opacity-90"
          />
        ) : (
          <StudioImageFallback variant="hero" />
        )}

        {/* Directional contrast scrim keeping text crisp while revealing the Porsche */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/90 md:via-[#09090B]/76 lg:via-[#09090B]/62 to-[#09090B]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/65 via-transparent to-[#09090B]" />
        <div className="absolute inset-0 hero-grid opacity-80" />

        {/* Subtle mouse-reactive spotlight */}
        {!prefersReducedMotion && (
          <motion.div
            className="absolute inset-0 hidden md:block"
            style={{ background: spotlight }}
          />
        )}
      </div>

      {/* Main editorial copy */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 flex-1 flex items-center pt-7 pb-6 sm:pt-14 lg:pt-14 lg:pb-12">
        <div className="max-w-2xl">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#121215]/75 backdrop-blur-xl px-3.5 sm:px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#E4E4E7]"
          >
            <span>Запись открыта</span>
            <span className="text-[#F59E0B]" aria-hidden="true">•</span>
            <span className="text-[#D4D4D8]">Гарантия на плёнку 5 лет</span>
          </motion.div>

          <h1 className="mt-5 sm:mt-7 font-display font-bold text-[#F4F4F5] text-[clamp(1.95rem,4.6vw,4.15rem)] leading-[1.08] sm:leading-[1.06] tracking-[-0.035em] text-balance">
            {HEADLINE_LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-1 -mb-1">
                <motion.span
                  className={`block ${
                    index === 2
                      ? 'bg-gradient-to-r from-[#F4F4F5] via-[#E4E4E7] to-[#A1A1AA] bg-clip-text text-transparent'
                      : ''
                  }`}
                  initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.62,
                    delay: 0.08 + index * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-6 text-[15px] sm:text-[17px] leading-[1.6] sm:leading-[1.65] text-[#B4B4BC] max-w-xl"
          >
            Премиальный детейлинг в {STUDIO_INFO.cityPrepositional}: оклейка полиуретановой плёнкой PPF,
            многоэтапная коррекция лака и керамическая защита в стерильном боксе по официальному договору.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 sm:mt-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
          >
            <motion.div
              ref={ctaRef}
              onMouseMove={handleCtaMouseMove}
              onMouseLeave={handleCtaMouseLeave}
              style={{ x: smoothMagnetX, y: smoothMagnetY }}
              className="inline-flex"
            >
              <button
                type="button"
                onClick={onStartQuiz}
                className="cta-shimmer-sweep relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#F59E0B] hover:bg-[#FBBF24] active:bg-[#D97706] text-[#09090B] font-semibold text-sm sm:text-[15px] px-7 py-3.5 rounded-xl shadow-xl shadow-amber-500/20 transition-colors whitespace-nowrap min-h-[50px]"
              >
                <span>Рассчитать стоимость за 60 сек</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </motion.div>

            <button
              type="button"
              onClick={onViewWorks}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#121215]/75 hover:bg-[#1A1A1F] text-[#F4F4F5] font-medium text-sm sm:text-[15px] px-6 py-3.5 rounded-xl border border-white/10 hover:border-white/20 backdrop-blur-xl transition-colors whitespace-nowrap min-h-[50px]"
            >
              Смотреть работы
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom glass proof strip */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-6 sm:pb-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 rounded-2xl bg-[#121215]/75 backdrop-blur-xl border border-white/10">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 px-5 sm:px-6 py-3.5 sm:py-5 flex items-center justify-between sm:flex-col sm:items-start lg:flex-row lg:items-center gap-3 sm:gap-2 lg:gap-5"
            >
              <div className="font-display text-[22px] sm:text-[26px] lg:text-[32px] font-bold tracking-tight text-[#F4F4F5] tabular-nums whitespace-nowrap shrink-0">
                <AnimatedNumber
                  value={stat.value}
                  decimals={stat.decimals}
                  startFrom={0}
                  duration={1.15}
                  format="rub"
                />
                <span className="text-[#F59E0B]">{stat.suffix}</span>
              </div>
              <div className="text-right sm:text-left">
                <div className="text-[13px] sm:text-sm font-medium text-[#E4E4E7] leading-snug">
                  {stat.label}
                </div>
                <div className="text-[11px] sm:text-xs text-[#A1A1AA] mt-0.5 leading-snug">
                  {stat.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
