import { animate, motion, useReducedMotion } from 'framer-motion';
import { ChevronsLeftRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STUDIO_INFO } from '../data/catalog';
import { StudioImageFallback } from './StudioImageFallback';

const MIN_SPLIT = 6;
const MAX_SPLIT = 94;
const INITIAL_SPLIT = 50;

function clampSplit(value: number): number {
  return Math.max(MIN_SPLIT, Math.min(MAX_SPLIT, value));
}

export function BeforeAfterSection() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);
  const introCompletedRef = useRef(false);
  const introControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    locked: 'horizontal' | 'vertical' | null;
    fromHandle: boolean;
  } | null>(null);

  const [position, setPosition] = useState<number>(INITIAL_SPLIT);
  const [isDragging, setIsDragging] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const markInteracted = useCallback(() => {
    hasInteractedRef.current = true;
    if (introControlsRef.current) {
      introControlsRef.current.stop();
      introControlsRef.current = null;
    }
  }, []);

  const handleViewportEnter = useCallback(() => {
    if (
      introCompletedRef.current ||
      introControlsRef.current !== null ||
      hasInteractedRef.current ||
      prefersReducedMotion
    ) {
      return;
    }
    introControlsRef.current = animate(50, [50, 28, 68, 50], {
      duration: 1.6,
      times: [0, 0.28, 0.77, 1],
      ease: 'easeInOut',
      onUpdate: (latest) => {
        if (!hasInteractedRef.current) {
          setPosition(latest);
        }
      },
      onComplete: () => {
        introControlsRef.current = null;
        introCompletedRef.current = true;
        if (!hasInteractedRef.current) {
          setPosition(INITIAL_SPLIT);
        }
      },
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (introControlsRef.current) {
        introControlsRef.current.stop();
        introControlsRef.current = null;
      }
    };
  }, []);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampSplit(rawPct));
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>, fromHandle = false) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const isTouch = event.pointerType === 'touch';

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      locked: fromHandle || !isTouch ? 'horizontal' : null,
      fromHandle,
    };

    if (fromHandle || !isTouch) {
      markInteracted();
      containerRef.current?.setPointerCapture?.(event.pointerId);
      setIsDragging(true);
      updateFromClientX(event.clientX);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (state.locked === 'vertical') return;

    if (state.locked === null) {
      const dx = Math.abs(event.clientX - state.startX);
      const dy = Math.abs(event.clientY - state.startY);
      if (dx < 4 && dy < 4) return;
      if (dy > dx) {
        state.locked = 'vertical';
        return;
      }
      state.locked = 'horizontal';
      markInteracted();
      containerRef.current?.setPointerCapture?.(event.pointerId);
      setIsDragging(true);
    }

    updateFromClientX(event.clientX);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;
    if (state.locked === 'horizontal') {
      if (containerRef.current?.hasPointerCapture?.(event.pointerId)) {
        containerRef.current.releasePointerCapture(event.pointerId);
      }
      setIsDragging(false);
    }
    dragStateRef.current = null;
  };

  const handleRangeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    markInteracted();
    setPosition(clampSplit(Number(event.target.value)));
  };

  const roundedPosition = Math.round(position);

  return (
    <section
      id="before-after"
      aria-labelledby="before-after-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Результат на лаке</p>
            <h2
              id="before-after-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              До и после полировки с керамикой 9H
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-[#A1A1AA] max-w-md leading-relaxed">
            Потяните ползунок влево или вправо: убираем паутину царапин после моек и возвращаем
            глубокий зеркальный глянец с сохранением заводского слоя лака.
          </p>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          onViewportEnter={handleViewportEnter}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div
            ref={containerRef}
            data-testid="before-after-slider"
            onPointerDown={(event) => handlePointerDown(event, false)}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            style={{ touchAction: 'pan-y' }}
            className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-white/10 bg-[#121215] select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-ew-resize'
            }`}
          >
            {/* AFTER photo (base layer — deep natural gloss + ceramic 9H) */}
            {!imageFailed ? (
              <>
                <img
                  src={STUDIO_INFO.beforeAfterImage}
                  alt={STUDIO_INFO.beforeAfterAlt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  style={{ filter: 'brightness(0.98) contrast(1.08) saturate(1.06)' }}
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(245,158,11,0.06),transparent_45%)]"
                />
              </>
            ) : (
              <StudioImageFallback variant="hero" />
            )}

            {/* BEFORE photo (clipped via clip-path so both images align 1:1) */}
            {!imageFailed && (
              <div
                aria-hidden="true"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                className="pointer-events-none absolute inset-0 will-change-[clip-path]"
              >
                <img
                  src={STUDIO_INFO.beforeImage}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  style={{ filter: 'brightness(1.01) contrast(0.91) saturate(0.75)' }}
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
              </div>
            )}

            {/* Edge labels (staggered top-left / bottom-right on narrow mobile so they never overlap) */}
            <div className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 z-10 max-w-[82%] sm:max-w-none rounded-lg border border-white/15 bg-[#09090B]/80 backdrop-blur-xl px-3 py-1.5 text-xs sm:text-[13px] font-medium text-[#E4E4E7]">
              До: паутина царапин и мутный лак
            </div>
            <div className="pointer-events-none absolute bottom-3 right-3 sm:bottom-auto sm:top-5 sm:right-5 z-10 max-w-[82%] sm:max-w-none rounded-lg border border-[#F59E0B]/45 bg-[#09090B]/80 backdrop-blur-xl px-3 py-1.5 text-xs sm:text-[13px] font-medium text-[#F4F4F5]">
              После: зеркальный глянец и керамика 9H
            </div>

            {/* Vertical amber laser divider & pulsing idle grab handle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
              style={{ left: `${position}%` }}
            >
              <div className="h-full w-[2px] bg-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.85)]" />
              <div
                onPointerDown={(event) => {
                  event.stopPropagation();
                  handlePointerDown(event, true);
                }}
                style={{ touchAction: 'none' }}
                className={`pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 border-[#F59E0B] bg-[#09090B]/92 backdrop-blur-xl text-[#F4F4F5] flex items-center justify-center shadow-xl shadow-amber-500/20 transition-transform duration-150 ${
                  isDragging ? 'scale-105' : 'hover:scale-105'
                }`}
              >
                {!isDragging && !prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    data-testid="slider-idle-pulse"
                    className="pointer-events-none absolute -inset-1.5 rounded-full border border-amber-400/70"
                    initial={{ scale: 0.92, opacity: 0.65 }}
                    animate={{ scale: [0.92, 1.35, 0.92], opacity: [0.65, 0, 0.65] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <ChevronsLeftRight className="w-5 h-5 text-[#F59E0B]" />
              </div>
            </div>

            {/* Keyboard & screen-reader accessible range input */}
            <input
              type="range"
              min={MIN_SPLIT}
              max={MAX_SPLIT}
              value={roundedPosition}
              onChange={handleRangeChange}
              aria-label="Сравнение до и после полировки и керамики"
              aria-valuetext={`Показано ${roundedPosition}% до и ${100 - roundedPosition}% после`}
              className="sr-only focus:not-sr-only focus:absolute focus:bottom-4 focus:left-4 focus:z-30 focus:w-44 focus:accent-[#F59E0B]"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A1A1AA]">
            <span>Porsche 911 · Трёхэтапная коррекция ЛКП + 2 слоя керамики 9H</span>
            <span className="tabular-nums">
              Перетащите ползунок · До {roundedPosition}% / После {100 - roundedPosition}%
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
