import { motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { FAQ_ITEMS } from '../data/catalog';

export function FaqSection() {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Частые вопросы</p>
            <h2
              id="faq-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Ответы перед записью в студию
            </h2>
            <p className="mt-3.5 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed">
              Коротко о гарантии, уходе за покрытием, сроках и оплате. Остались вопросы — ответим в
              Telegram, WhatsApp или по телефону.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-white/10 border-y border-white/10">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              const buttonId = `${item.id}-button`;

              return (
                <motion.div
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.38,
                    delay: prefersReducedMotion ? 0 : index * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="w-full py-5 sm:py-6 flex items-center justify-between gap-6 text-left group min-h-[56px]"
                    >
                      <span
                        className={`font-display text-base sm:text-lg font-semibold tracking-tight transition-colors ${
                          isOpen
                            ? 'text-[#F4F4F5]'
                            : 'text-[#E4E4E7] group-hover:text-[#F4F4F5]'
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'border-[#F59E0B]/60 bg-[#F59E0B]/12 text-[#F59E0B] rotate-45'
                            : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] group-hover:border-white/25 group-hover:text-[#F4F4F5]'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-8 text-sm sm:text-[15px] leading-[1.7] text-[#A1A1AA]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
