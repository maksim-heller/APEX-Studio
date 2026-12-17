import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Star } from 'lucide-react';
import { REVIEWS } from '../data/catalog';

const STARS = [0, 1, 2, 3, 4];

export function ReviewsSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Отзывы владельцев</p>
            <h2
              id="reviews-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Нам доверяют автомобили из салона и личные коллекции
            </h2>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div className="inline-flex items-center gap-2.5">
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F5] tabular-nums">
                5.0
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#F59E0B]" aria-label="Рейтинг 5 из 5">
                {STARS.map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" aria-hidden="true" />
                ))}
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1">Яндекс Карты · 2ГИС</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {REVIEWS.map((review, index) => (
            <motion.figure
              key={review.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: prefersReducedMotion ? 0 : index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="rounded-2xl bg-[#121215] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center font-display text-xs font-bold text-[#F4F4F5] shrink-0"
                    >
                      {review.initials}
                    </div>
                    <div className="min-w-0">
                      <figcaption className="font-display text-sm font-semibold text-[#F4F4F5] truncate">
                        {review.author}
                      </figcaption>
                      <p className="text-xs text-[#A1A1AA] mt-0.5 truncate">
                        {review.source}
                        <span className="mx-1.5 text-[#52525B]" aria-hidden="true">·</span>
                        {review.date}
                      </p>
                    </div>
                  </div>

                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4F4F5] tabular-nums shrink-0 pt-0.5"
                    aria-label={`Оценка ${review.rating} из 5`}
                  >
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                    <span>{review.rating}</span>
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <div className="inline-flex items-center gap-0.5 text-[#F59E0B]" aria-hidden="true">
                    {STARS.map((star) => (
                      <Star key={star} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                    <CheckCircle2 className="w-3 h-3 text-[#71717A]" aria-hidden="true" />
                    <span>Подтверждённый визит</span>
                  </span>
                </div>

                <blockquote className="mt-4 text-sm sm:text-[15px] leading-[1.68] text-[#E4E4E7]">
                  «{review.quote}»
                </blockquote>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
                <span className="font-medium text-[#D4D4D8]">{review.vehicle}</span>
                <span>{review.service}</span>
              </div>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
