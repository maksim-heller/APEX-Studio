import { useId } from 'react';
import { BrandMark } from './BrandMark';

interface StudioImageFallbackProps {
  variant?: 'hero' | 'card' | 'modal';
  label?: string;
}

export function StudioImageFallback({ variant = 'card', label }: StudioImageFallbackProps) {
  const uid = useId().replace(/:/g, '');
  const isHero = variant === 'hero';
  const showLabel = Boolean(label) && !isHero;
  const ledId = `led-beam-${uid}`;
  const carId = `car-line-${uid}`;
  const floorId = `floor-glow-${uid}`;

  return (
    <div
      aria-hidden={!showLabel}
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#09090B] via-[#121216] to-[#1D150A]"
    >
      {/* Warm architectural studio glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_60%_at_76%_36%,rgba(245,158,11,0.22),rgba(245,158,11,0.05)_44%,transparent_72%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_18%_82%,rgba(255,255,255,0.06),transparent_68%)]" />

      {/* Linear LED ceiling reflection & minimalist coupe silhouette */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full ${isHero ? 'opacity-75' : 'opacity-90'}`}
      >
        <defs>
          <linearGradient id={ledId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#F4F4F5" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={carId} x1="12%" y1="50%" x2="90%" y2="50%">
            <stop offset="0%" stopColor="#F4F4F5" stopOpacity="0.08" />
            <stop offset="48%" stopColor="#F4F4F5" stopOpacity="0.58" />
            <stop offset="82%" stopColor="#F59E0B" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id={floorId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle overhead detailing bay light bars */}
        <path d="M120 72L680 72" stroke={`url(#${ledId})`} strokeWidth="2" />
        <path d="M190 108L640 108" stroke={`url(#${ledId})`} strokeWidth="1.2" opacity="0.65" />
        <path d="M260 140L590 140" stroke={`url(#${ledId})`} strokeWidth="0.9" opacity="0.4" />

        {/* Perspective floor horizon */}
        <path d="M80 356H720" stroke={`url(#${floorId})`} strokeWidth="1.2" />

        {/* Minimal fastback coupe contour */}
        <g transform={isHero ? 'translate(135 28) scale(0.98)' : 'translate(0 0)'}>
          <path
            d="M150 326C166 296 206 276 268 268C324 236 392 214 468 214C530 214 584 232 628 264C652 271 670 284 676 306C678 314 676 322 668 326"
            stroke={`url(#${carId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M286 268C346 244 416 232 496 234C542 235 578 246 606 264"
            stroke="#F4F4F5"
            strokeOpacity="0.22"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M194 316C260 300 356 292 478 294C554 295 612 302 652 312"
            stroke="#F59E0B"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="256" cy="326" r="31" stroke="#F4F4F5" strokeOpacity="0.34" strokeWidth="2" />
          <circle cx="256" cy="326" r="15" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="574" cy="326" r="31" stroke="#F4F4F5" strokeOpacity="0.34" strokeWidth="2" />
          <circle cx="574" cy="326" r="15" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.2" />
        </g>
      </svg>

      {showLabel && (
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-end pb-7 px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090B]/70 backdrop-blur-md px-3.5 py-1.5">
            <BrandMark className="w-4 h-4 text-[#F4F4F5]" />
            <span className="text-xs font-medium text-[#D4D4D8] tracking-tight">{label}</span>
          </div>
        </div>
      )}
    </div>
  );
}
