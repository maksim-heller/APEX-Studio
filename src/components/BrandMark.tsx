interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 3L25 23.5H20.3L14 11.4L7.7 23.5H3L14 3Z"
        fill="currentColor"
      />
      <path
        d="M10.4 19.6H17.6L19.1 22.5H8.9L10.4 19.6Z"
        fill="#F59E0B"
      />
    </svg>
  );
}
