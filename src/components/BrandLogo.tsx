interface BrandLogoProps {
  variant?: 'compact' | 'hero';
}

export function BrandLogo({ variant = 'compact' }: BrandLogoProps) {
  if (variant === 'hero') {
    return (
      <div className="inline-flex items-center gap-3.5">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="44"
            height="44"
            rx="10"
            fill="#6B1D2F"
            stroke="#A67C2E"
            strokeWidth="1.5"
          />
          <path
            d="M14 16L24 33L34 16"
            stroke="#FAF8F5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 15H30M15 24H33M18 33H30"
            stroke="#D4AF6A"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
        <div className="flex flex-col">
          <span className="font-display text-3xl sm:text-4xl font-bold tracking-[0.06em] text-[#1C1917] leading-none">
            VS TEXTILE
          </span>
          <span className="text-xs tracking-[0.18em] uppercase text-[#A67C2E] font-semibold mt-1">
            Ariyalur · Fine Apparel
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="10"
          fill="#6B1D2F"
          stroke="#A67C2E"
          strokeWidth="1.5"
        />
        <path
          d="M14 16L24 33L34 16"
          stroke="#FAF8F5"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 15H30M15 24H33"
          stroke="#D4AF6A"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <span className="font-display text-xl font-bold tracking-[0.05em] text-[#1C1917]">
        VS TEXTILE
      </span>
    </span>
  );
}
