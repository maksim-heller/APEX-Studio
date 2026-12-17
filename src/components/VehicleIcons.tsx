import type { VehicleClassId } from '../types/detailing';

interface VehicleIconProps {
  type: VehicleClassId;
  className?: string;
}

export function VehicleIcon({ type, className = 'w-12 h-6' }: VehicleIconProps) {
  switch (type) {
    case 'sedan':
      return (
        <svg viewBox="0 0 64 28" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5 19.5V16.2C5 14.9 6 13.8 7.3 13.5L15.2 12.1L22.5 7.2C23.8 6.4 25.3 6 26.8 6H40.5C42.2 6 43.8 6.6 45.1 7.6L50.8 12.2L56.5 13.5C58 13.8 59 15.1 59 16.6V19.5H52.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M5 19.5H11.5M21.5 19.5H42.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M19.5 12.2H47.2M33 6.2V12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
          <circle cx="16.5" cy="19.5" r="4" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="47.5" cy="19.5" r="4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'crossover':
      return (
        <svg viewBox="0 0 64 28" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5.5 19.5V14.8C5.5 13.4 6.5 12.2 7.9 11.9L15.8 10.6L22.2 5.9C23.3 5.1 24.7 4.7 26.1 4.7H43.5C45.3 4.7 47 5.5 48.2 6.8L53.2 12.1L56.8 13.1C58.1 13.5 59 14.7 59 16.1V19.5H52.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M5.5 19.5H11.2M22.2 19.5H41.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M19.8 11.1H49.5M34.5 4.9V11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
          <circle cx="16.7" cy="19.5" r="4.3" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="47.3" cy="19.5" r="4.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'suv':
      return (
        <svg viewBox="0 0 64 28" fill="none" aria-hidden="true" className={className}>
          <path
            d="M6.5 19.2V12.8C6.5 11.7 7.4 10.8 8.5 10.8H19.8L22.8 4.8C23.2 4.1 23.9 3.7 24.7 3.7H52.8C54.1 3.7 55.2 4.7 55.3 6L56.5 19.2H52"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M56.2 9.5H58.5C59.3 9.5 60 10.2 60 11V14.8C60 15.6 59.3 16.3 58.5 16.3H56.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M6.5 19.2H11.5M23 19.2H40.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M21 10.8H54.5M34 3.9V10.6M44.5 3.9V10.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
          <circle cx="17.2" cy="19.2" r="4.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="46.2" cy="19.2" r="4.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'sport':
      return (
        <svg viewBox="0 0 64 28" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.5 19.8V17.6C4.5 16.1 5.6 14.8 7.1 14.5L18.5 12.6L28.5 7.9C30 7.2 31.6 6.9 33.2 7L43.5 8C46.5 8.3 49.3 9.5 51.6 11.4L54.8 13.8H57.8C58.7 13.8 59.5 14.6 59.5 15.5V19.8H52.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M55 11.2H59.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M4.5 19.8H12M22 19.8H42.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M23.5 12.7H47.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
          <circle cx="17" cy="19.8" r="3.9" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="47.5" cy="19.8" r="3.9" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
  }
}
