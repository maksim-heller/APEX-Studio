import { NAV_LINKS, STUDIO_INFO } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-24 sm:pt-16 md:pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="min-w-0 lg:col-span-4">
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('#top');
              }}
              className="inline-flex items-center gap-2.5 text-[#F4F4F5] font-display text-lg font-bold tracking-tight"
            >
              <BrandMark className="w-6 h-6 text-[#F4F4F5]" />
              <span>{STUDIO_INFO.brand}</span>
            </a>
            <p className="mt-4 text-sm text-[#A1A1AA] leading-relaxed max-w-sm">
              Премиальная студия автодетейлинга в {STUDIO_INFO.cityPrepositional}. Защита кузова полиуретановой
              плёнкой, коррекция лака, керамика и уход за салоном с 2019 года.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-2">
            <p className="text-xs font-medium text-[#F4F4F5] mb-4">Разделы</p>
            <ul className="flex flex-col gap-2.5 text-sm text-[#A1A1AA]">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(link.href);
                    }}
                    className="hover:text-[#F4F4F5] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <p className="text-xs font-medium text-[#F4F4F5] mb-4">Студия</p>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              {STUDIO_INFO.city}, {STUDIO_INFO.address}
            </p>
            <p className="mt-1.5 text-sm text-[#D4D4D8]">{STUDIO_INFO.metro}</p>
            <p className="mt-2.5 text-sm text-[#A1A1AA]">{STUDIO_INFO.hours}</p>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <p className="text-xs font-medium text-[#F4F4F5] mb-4">Связь</p>
            <div className="flex flex-col gap-2.5 text-sm">
              <a
                href={STUDIO_INFO.phoneHref}
                className="text-[#F4F4F5] hover:text-[#F59E0B] transition-colors tabular-nums whitespace-nowrap"
              >
                {STUDIO_INFO.phoneDisplay}
              </a>
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
              >
                {STUDIO_INFO.email}
              </a>
              <span className="text-[#A1A1AA]">{STUDIO_INFO.instagram}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#71717A]">
          <span>© 2026 {STUDIO_INFO.brand}. Все права защищены.</span>
          <span>Москва, Россия · Цены в рублях (₽)</span>
        </div>
      </div>
    </footer>
  );
}
