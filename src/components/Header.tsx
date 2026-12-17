import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NAV_LINKS, STUDIO_INFO } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  onNavigate: (href: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 border-b backdrop-blur-xl ${
        scrolled || mobileOpen
          ? 'bg-[#09090B]/88 border-white/10'
          : 'bg-[#09090B]/60 border-white/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            handleLinkClick('#top');
          }}
          className="inline-flex items-center gap-2.5 text-[#F4F4F5] font-display text-[17px] font-bold tracking-tight whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-6 h-6 text-[#F4F4F5]" />
          <span>{STUDIO_INFO.brand}</span>
        </a>

        <nav
          aria-label="Основная навигация"
          className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#A1A1AA]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick(link.href);
              }}
              className="relative py-1 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#F59E0B] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 lg:gap-5 shrink-0">
          <a
            href={STUDIO_INFO.phoneHref}
            className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-[#E4E4E7] hover:text-[#F59E0B] transition-colors tabular-nums whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>{STUDIO_INFO.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => handleLinkClick('#calculator')}
            className="hidden sm:inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#FBBF24] active:bg-[#D97706] text-[#09090B] font-semibold text-sm px-4 py-2 rounded-lg shadow-lg shadow-amber-500/20 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Рассчитать цену
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-white/[0.04] text-[#F4F4F5] hover:bg-white/[0.08] transition-colors shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden absolute top-full inset-x-0 border-t border-b border-white/10 bg-[#09090B]/96 backdrop-blur-2xl shadow-2xl shadow-black/60"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col gap-6">
              <nav aria-label="Мобильная навигация" className="flex flex-col divide-y divide-white/[0.07]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      handleLinkClick(link.href);
                    }}
                    className="py-3.5 text-base font-medium text-[#F4F4F5] hover:text-[#F59E0B] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleLinkClick('#calculator')}
                  className="w-full inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#FBBF24] text-[#09090B] font-semibold text-sm px-5 py-3.5 rounded-xl shadow-lg shadow-amber-500/20 transition-colors min-h-[48px]"
                >
                  Рассчитать цену
                </button>
                <a
                  href={STUDIO_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 border border-white/10 bg-[#121215] text-[#F4F4F5] font-medium text-sm px-5 py-3 rounded-xl tabular-nums min-h-[46px]"
                >
                  <Phone className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                  <span>{STUDIO_INFO.phoneDisplay}</span>
                </a>
                <p className="text-xs text-[#A1A1AA] text-center pt-1 leading-relaxed">
                  {STUDIO_INFO.city}, {STUDIO_INFO.address}
                  <br />
                  {STUDIO_INFO.metro} · {STUDIO_INFO.hours}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
