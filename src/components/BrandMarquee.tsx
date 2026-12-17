import { MARQUEE_BRANDS } from '../data/catalog';

export function BrandMarquee() {
  return (
    <section
      aria-label="Марки автомобилей, с которыми мы работаем"
      className="marquee-group relative border-y border-white/[0.06] bg-[#09090B] py-6 sm:py-7 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-3.5 text-center">
        <p className="text-xs font-medium text-[#71717A]">
          Ежедневно работаем с автомобилями премиум- и бизнес-класса
        </p>
      </div>

      <div className="marquee-mask w-full overflow-hidden">
        <div className="marquee-track items-center">
          <ul className="flex items-center gap-10 sm:gap-16 pr-10 sm:pr-16 shrink-0">
            {MARQUEE_BRANDS.map((brand) => (
              <li
                key={brand}
                className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#A1A1AA]/75 hover:text-[#F4F4F5] transition-colors duration-200 whitespace-nowrap select-none"
              >
                {brand}
              </li>
            ))}
          </ul>

          <ul
            aria-hidden="true"
            className="marquee-duplicate flex items-center gap-10 sm:gap-16 pr-10 sm:pr-16 shrink-0"
          >
            {MARQUEE_BRANDS.map((brand) => (
              <li
                key={`dup-${brand}`}
                className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#A1A1AA]/75 hover:text-[#F4F4F5] transition-colors duration-200 whitespace-nowrap select-none"
              >
                {brand}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
