import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STUDIO_INFO, WORK_FILTERS, WORKS } from '../data/catalog';
import type { ServiceId, VehicleClassId, WorkFilterId, WorkProject } from '../types/detailing';
import { formatRub } from '../utils/pricing';
import { StudioImageFallback } from './StudioImageFallback';

interface WorksSectionProps {
  onConfigureSimilar: (vehicleClassId: VehicleClassId, serviceId: ServiceId) => void;
}

export function WorksSection({ onConfigureSimilar }: WorksSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<WorkFilterId>('all');
  const [activeProject, setActiveProject] = useState<WorkProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeProject) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const filteredWorks =
    activeFilter === 'all' ? WORKS : WORKS.filter((project) => project.filter === activeFilter);
  const isSingle = filteredWorks.length === 1;

  return (
    <section
      id="works"
      aria-labelledby="works-heading"
      className="py-20 sm:py-24 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">Наши работы</p>
            <h2
              id="works-heading"
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Выполненные проекты в {STUDIO_INFO.cityPrepositional}
            </h2>
          </div>

          {/* Animated filter tabs */}
          <div
            role="tablist"
            aria-label="Фильтр выполненных работ"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#121215] border border-white/10 self-start lg:self-auto overflow-x-auto max-w-full"
          >
            {WORK_FILTERS.map((tab) => {
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`relative px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    selected ? 'text-[#09090B]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="works-filter-pill"
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="absolute inset-0 rounded-lg bg-[#F59E0B] shadow-md shadow-amber-500/20"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout={!prefersReducedMotion}
          data-testid="works-grid"
          className={`grid gap-6 ${isSingle ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredWorks.map((project) => (
              <motion.div
                key={project.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  aria-label={`Открыть проект ${project.vehicle}`}
                  className={`group text-left w-full h-full rounded-2xl bg-[#121215] border border-white/10 hover:border-white/20 overflow-hidden transition-colors duration-200 ${
                    isSingle
                      ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch'
                      : 'flex flex-col justify-between'
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-[#17171B] ${
                      isSingle
                        ? 'lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[380px]'
                        : 'aspect-[4/3] w-full'
                    }`}
                  >
                    {!failedImages[project.id] ? (
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(project.id)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <StudioImageFallback variant="card" label={project.vehicle} />
                    )}
                  </div>

                  <div
                    className={`p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6 ${
                      isSingle ? 'lg:col-span-5 lg:p-9' : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA] tabular-nums">
                        <span className="text-[#F59E0B] font-medium">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.duration}</span>
                      </div>
                      <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold text-[#F4F4F5] tracking-tight">
                        {project.vehicle}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#D4D4D8]">{project.spec}</p>
                      <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">
                        {project.summary}
                      </p>

                      {isSingle && (
                        <ul className="mt-5 pt-5 border-t border-white/[0.08] flex flex-col gap-2 text-[13px] text-[#D4D4D8]">
                          {project.deliverables.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span className="text-[#F59E0B] shrink-0" aria-hidden="true">
                                —
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                      <span className="font-display text-base sm:text-lg font-bold text-[#F4F4F5] tabular-nums whitespace-nowrap">
                        {formatRub(project.priceRub)} ₽
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-[#F4F4F5] group-hover:text-[#F59E0B] transition-colors whitespace-nowrap">
                        <span>Подробнее</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Case detail lightbox modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="work-modal-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)] overflow-y-auto rounded-2xl bg-[#121215] border border-white/10 my-auto"
            >
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Закрыть окно проекта"
                className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#09090B]/80 backdrop-blur-md border border-white/15 text-[#F4F4F5] hover:bg-[#09090B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="h-56 sm:h-[320px] w-full bg-[#17171B] overflow-hidden">
                {!failedImages[activeProject.id] ? (
                  <img
                    src={activeProject.image}
                    alt={activeProject.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(activeProject.id)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <StudioImageFallback variant="modal" label={activeProject.vehicle} />
                )}
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA] tabular-nums">
                    <span className="text-[#F59E0B] font-medium">{activeProject.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.spec}</span>
                  </div>
                  <span className="font-display text-lg sm:text-xl font-bold text-[#F59E0B] tabular-nums whitespace-nowrap">
                    {formatRub(activeProject.priceRub)} ₽
                  </span>
                </div>

                <h3
                  id="work-modal-title"
                  className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#F4F4F5] tracking-tight"
                >
                  {activeProject.vehicle}
                </h3>
                <p className="mt-2 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed">
                  {activeProject.summary}
                </p>

                <div className="mt-5 pt-4 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-[#D4D4D8] mb-3">Выполненные работы</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#D4D4D8]">
                    {activeProject.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#F59E0B] shrink-0" aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    className="px-5 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#E4E4E7] hover:bg-white/[0.05] transition-colors min-h-[46px]"
                  >
                    Закрыть
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const { vehicleClassId, serviceId } = activeProject;
                      setActiveProject(null);
                      onConfigureSimilar(vehicleClassId, serviceId);
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#FBBF24] text-[#09090B] font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors min-h-[46px] whitespace-nowrap"
                  >
                    <span>Хочу так же</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
