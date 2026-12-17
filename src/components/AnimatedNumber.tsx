import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { formatRub } from '../utils/pricing';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  duration?: number;
  startFrom?: number;
  format?: 'rub' | 'plain';
  className?: string;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  duration = 0.55,
  startFrom,
  format = 'rub',
  className = '',
}: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialValue = prefersReducedMotion ? value : (startFrom ?? value);
  const [display, setDisplay] = useState<number>(initialValue);
  const prevValueRef = useRef<number>(initialValue);

  useEffect(() => {
    if (prefersReducedMotion) {
      prevValueRef.current = value;
      setDisplay(value);
      return;
    }

    const from = prevValueRef.current;
    if (from === value) return;

    const controls = animate(from, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(latest);
      },
      onComplete: () => {
        prevValueRef.current = value;
        setDisplay(value);
      },
    });

    return () => {
      prevValueRef.current = value;
      controls.stop();
    };
  }, [value, duration, prefersReducedMotion]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : format === 'rub'
        ? formatRub(Math.round(display))
        : Math.round(display).toString();

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
