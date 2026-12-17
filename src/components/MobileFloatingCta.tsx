import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatRub } from '../utils/pricing';

interface MobileFloatingCtaProps {
  onClick: () => void;
  estimateMin: number;
}

export function MobileFloatingCta({ onClick, estimateMin }: MobileFloatingCtaProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pastHero, setPastHero] = useState(false);
  const [calculatorInView, setCalculatorInView] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const hero = document.querySelector('#top');
      const threshold = hero ? hero.getBoundingClientRect().height * 0.72 : window.innerHeight * 0.72;
      setPastHero(window.scrollY > threshold);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  useEffect(() => {
    const calc = document.querySelector('#calculator');
    if (!calc || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setCalculatorInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.12 },
    );

    observer.observe(calc);
    return () => observer.disconnect();
  }, []);

  const visible = pastHero && !calculatorInView;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="md:hidden fixed bottom-3 inset-x-4 z-40 pointer-events-none"
        >
          <button
            type="button"
            onClick={onClick}
            data-testid="mobile-floating-cta"
            className="pointer-events-auto w-full h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] active:bg-[#D97706] text-[#09090B] font-semibold text-sm px-5 shadow-xl shadow-amber-500/25 border border-amber-300/30 transition-colors whitespace-nowrap"
          >
            <span>
              Рассчитать цену
              {estimateMin > 0 ? ` · от ${formatRub(estimateMin)} ₽` : ''}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
