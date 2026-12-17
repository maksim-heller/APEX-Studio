import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Armchair,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock,
  Layers,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Send,
  Shield,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CONTACT_METHODS,
  EXTRA_OPTIONS,
  SERVICES,
  STUDIO_INFO,
  VEHICLE_CLASSES,
} from '../data/catalog';
import { submitLead } from '../services/submitLead';
import type {
  ContactMethod,
  ExtraOptionId,
  LeadFormValues,
  LeadSubmissionPayload,
  LeadValidationErrors,
  QuizState,
  QuizStep,
  ServiceId,
  UrgencyId,
  VehicleClassId,
} from '../types/detailing';
import { extractRuDigits, formatRuPhone, validateLeadForm } from '../utils/phoneMask';
import { calculateEstimate, formatRub, generateRequestId, roundToStep } from '../utils/pricing';
import { EstimateSummary } from './EstimateSummary';
import { VehicleIcon } from './VehicleIcons';

interface QuizCalculatorProps {
  quizState: QuizState;
  step: QuizStep;
  onChangeState: (updater: (prev: QuizState) => QuizState) => void;
  onChangeStep: (next: QuizStep) => void;
  onReset: () => void;
  resetSignal?: number;
}

const STEP_META: { step: QuizStep; short: string; title: string; subtitle: string }[] = [
  {
    step: 1,
    short: 'Авто',
    title: 'Выберите класс автомобиля',
    subtitle: 'Площадь кузова и геометрия панелей влияют на расход материала и время работы.',
  },
  {
    step: 2,
    short: 'Услуга',
    title: 'Какая основная услуга нужна?',
    subtitle: 'Цены указаны с учётом выбранного класса автомобиля.',
  },
  {
    step: 3,
    short: 'Опции',
    title: 'Дополнительные опции и срочность',
    subtitle: 'Можно пропустить или добавить нужную защиту — комплекс выгоднее по времени.',
  },
  {
    step: 4,
    short: 'Запись',
    title: 'Зафиксируйте стоимость',
    subtitle: 'Отправим детальную смету и подберём ближайшее свободное окно в боксе.',
  },
];

const QUIZ_SERVICE_ORDER: ServiceId[] = ['ceramic', 'ppf', 'interior', 'all-in'];

const INITIAL_FORM: LeadFormValues = {
  name: '',
  phone: '',
  contactMethod: 'whatsapp',
  consent: false,
  honeypot: '',
};

function buildTelegramDirectUrl(payload: LeadSubmissionPayload): string {
  const parts = [
    `Здравствуйте! Оставил(а) заявку ${payload.requestId} на сайте ${STUDIO_INFO.brand}.`,
    payload.service ? `Услуга: ${payload.service.name}.` : null,
    payload.vehicleClass ? `Класс авто: ${payload.vehicleClass.name}.` : null,
    payload.estimate.min > 0
      ? `Расчёт: от ${formatRub(payload.estimate.min)} — до ${formatRub(payload.estimate.max)} ₽.`
      : null,
  ].filter(Boolean);
  return `${STUDIO_INFO.telegramUrl}?text=${encodeURIComponent(parts.join(' '))}`;
}

function renderServiceIcon(id: ServiceId) {
  switch (id) {
    case 'ceramic':
      return <Layers className="w-5 h-5" aria-hidden="true" />;
    case 'ppf':
      return <Shield className="w-5 h-5" aria-hidden="true" />;
    case 'interior':
      return <Armchair className="w-5 h-5" aria-hidden="true" />;
    case 'all-in':
      return <Award className="w-5 h-5" aria-hidden="true" />;
  }
}

function renderContactIcon(id: ContactMethod) {
  switch (id) {
    case 'telegram':
      return <Send className="w-4 h-4" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className="w-4 h-4" aria-hidden="true" />;
    case 'phone':
      return <Phone className="w-4 h-4" aria-hidden="true" />;
  }
}

export function QuizCalculator({
  quizState,
  step,
  onChangeState,
  onChangeStep,
  onReset,
  resetSignal = 0,
}: QuizCalculatorProps) {
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState<1 | -1>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<LeadFormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<LeadValidationErrors>({});
  const [shakingFields, setShakingFields] = useState<Partial<Record<keyof LeadValidationErrors, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedPayload, setSubmittedPayload] = useState<LeadSubmissionPayload | null>(null);
  const isSubmittingRef = useRef(false);
  const isMountedRef = useRef(true);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (resetSignal > 0) {
      setSubmittedPayload(null);
      setStepError(null);
      setSubmitError(null);
    }
  }, [resetSignal]);

  const estimate = calculateEstimate(quizState);
  const activeMeta = STEP_META[step - 1];
  const selectedClass = VEHICLE_CLASSES.find((item) => item.id === quizState.vehicleClassId) ?? null;
  const multiplier = selectedClass?.multiplier ?? 1;

  const orderedServices = QUIZ_SERVICE_ORDER.map((id) =>
    SERVICES.find((service) => service.id === id)!,
  );

  const goToStep = (target: QuizStep) => {
    setStepError(null);
    setDirection(target >= step ? 1 : -1);
    onChangeStep(target);
  };

  const canJumpToStep = (target: QuizStep): boolean => {
    if (target <= step) return true;
    if (target === 2) return Boolean(quizState.vehicleClassId);
    if (target === 3) return Boolean(quizState.vehicleClassId && quizState.serviceId);
    if (target === 4) return Boolean(quizState.vehicleClassId && quizState.serviceId);
    return false;
  };

  const handleSelectClass = (vehicleClassId: VehicleClassId) => {
    setStepError(null);
    onChangeState((prev) => ({ ...prev, vehicleClassId }));
  };

  const handleSelectService = (serviceId: ServiceId) => {
    setStepError(null);
    onChangeState((prev) => ({ ...prev, serviceId }));
  };

  const handleToggleExtra = (extraId: ExtraOptionId) => {
    onChangeState((prev) => {
      const exists = prev.extraIds.includes(extraId);
      return {
        ...prev,
        extraIds: exists ? prev.extraIds.filter((id) => id !== extraId) : [...prev.extraIds, extraId],
      };
    });
  };

  const handleSelectUrgency = (urgency: UrgencyId) => {
    onChangeState((prev) => ({ ...prev, urgency }));
  };

  const handleNext = () => {
    if (step === 1 && !quizState.vehicleClassId) {
      setStepError('Выберите класс автомобиля, чтобы продолжить.');
      return;
    }
    if (step === 2 && !quizState.serviceId) {
      setStepError('Выберите основную услугу, чтобы перейти к опциям.');
      return;
    }
    if (step < 4) {
      goToStep((step + 1) as QuizStep);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      goToStep((step - 1) as QuizStep);
    }
  };

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatRuPhone(event.target.value);
    setFormValues((prev) => ({ ...prev, phone: formatted }));
    if (formErrors.phone) {
      setFormErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handlePhoneKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Backspace') return;
    const input = event.currentTarget;
    if (input.selectionStart !== input.selectionEnd) return;
    const cursor = input.selectionStart ?? 0;
    const value = formValues.phone;

    if (cursor > 0 && /[\s)\-(+]/.test(value[cursor - 1])) {
      event.preventDefault();
      const digits = extractRuDigits(value);
      const trimmedDigits = digits.slice(0, -1);
      setFormValues((prev) => ({
        ...prev,
        phone: trimmedDigits ? formatRuPhone(trimmedDigits) : '',
      }));
    }
  };

  const triggerFieldShake = (errors: LeadValidationErrors) => {
    if (prefersReducedMotion) return;
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setShakingFields({});
    window.requestAnimationFrame(() => {
      if (!isMountedRef.current) return;
      setShakingFields({
        name: Boolean(errors.name),
        phone: Boolean(errors.phone),
        consent: Boolean(errors.consent),
      });
      shakeTimerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) {
          setShakingFields({});
        }
      }, 380);
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmittingRef.current) return;

    const errors = validateLeadForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSubmitError(null);
      triggerFieldShake(errors);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    const requestId = generateRequestId();
    const selectedService = SERVICES.find((item) => item.id === quizState.serviceId) ?? null;
    const selectedExtras = EXTRA_OPTIONS.filter((item) => quizState.extraIds.includes(item.id));
    const trimmedName = formValues.name.trim();
    const trimmedPhone = formValues.phone.trim();

    try {
      const result = await submitLead({
        requestId,
        name: trimmedName,
        phone: trimmedPhone,
        contactMethod: formValues.contactMethod,
        vehicleClass: selectedClass?.name ?? 'Не указан',
        service: selectedService?.name ?? 'Не указана',
        extras: selectedExtras.map((item) => item.name),
        urgency: quizState.urgency,
        priceMin: estimate.min,
        priceMax: estimate.max,
        durationLabel: estimate.durationLabel,
        honeypot: formValues.honeypot,
      });

      if (!isMountedRef.current) return;

      if (!result.ok) {
        if (result.fields && Object.keys(result.fields).length > 0) {
          setFormErrors(result.fields);
          triggerFieldShake(result.fields);
        }
        setSubmitError(result.error);
        return;
      }

      setSubmittedPayload({
        requestId: result.requestId,
        mode: result.mode,
        createdAt: new Date().toISOString(),
        city: STUDIO_INFO.city,
        vehicleClass: selectedClass,
        service: selectedService,
        extras: selectedExtras,
        urgency: quizState.urgency,
        estimate,
        contact: {
          ...formValues,
          name: trimmedName,
          phone: trimmedPhone,
        },
      });
    } finally {
      isSubmittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  const handleRestart = () => {
    setSubmittedPayload(null);
    setFormValues(INITIAL_FORM);
    setFormErrors({});
    setShakingFields({});
    setSubmitError(null);
    setStepError(null);
    setDirection(-1);
    onReset();
  };

  const progressRatio = submittedPayload ? 1 : step / 4;
  const stepVariants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: dir * 22 },
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: dir * -22 },
  };

  const CONTACT_PHRASE: Record<ContactMethod, string> = {
    telegram: 'в Telegram',
    whatsapp: 'в WhatsApp',
    phone: 'по телефону',
  };
  const submittedContactPhrase = submittedPayload
    ? CONTACT_PHRASE[submittedPayload.contact.contactMethod]
    : 'по телефону';

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="relative py-16 sm:py-22 scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#F59E0B]">
              Онлайн-калькулятор
            </p>
            <h2
              id="calculator-heading"
              className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] text-balance"
            >
              Рассчитайте стоимость защиты за минуту
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-[#A1A1AA] max-w-md leading-relaxed">
            Четыре коротких шага — получите актуальную вилку цены в рублях и ориентировочные сроки работы.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Interactive quiz card */}
          <div className="lg:col-span-7 xl:col-span-8 order-2 lg:order-1 rounded-2xl bg-[#121215]/80 backdrop-blur-xl border border-white/10 overflow-hidden">
            {/* Progress header */}
            <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-white/[0.08]">
              <div className="flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="font-medium text-[#E4E4E7] tabular-nums">
                  {submittedPayload ? 'Расчёт завершён' : `Шаг ${step} из 4`}
                </span>

                {!submittedPayload && (
                  <ol className="hidden sm:flex items-center gap-5" aria-label="Этапы расчёта">
                    {STEP_META.map((item) => {
                      const reachable = canJumpToStep(item.step);
                      const isCurrent = item.step === step;
                      const isCompleted = item.step < step;
                      return (
                        <li key={item.step}>
                          <button
                            type="button"
                            disabled={isSubmitting || !reachable}
                            onClick={() => !isSubmitting && reachable && goToStep(item.step)}
                            aria-current={isCurrent ? 'step' : undefined}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                              isCurrent
                                ? 'text-[#F59E0B]'
                                : isCompleted
                                  ? 'text-[#E4E4E7] hover:text-[#F59E0B]'
                                  : reachable
                                    ? 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                                    : 'text-[#52525B] cursor-not-allowed'
                            }`}
                          >
                            <span className="tabular-nums">0{item.step}.</span>
                            <span>{item.short}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <span className="text-xs font-medium text-[#A1A1AA] tabular-nums sm:hidden">
                  {Math.round(progressRatio * 100)}%
                </span>
              </div>

              <div
                className="mt-4 h-1 w-full rounded-full bg-white/[0.08] overflow-hidden"
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={4}
                aria-valuenow={step}
                aria-label="Прогресс квиза"
              >
                <motion.div
                  className="h-full w-full origin-left bg-[#F59E0B]"
                  initial={false}
                  animate={{ scaleX: progressRatio }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>

            {/* Step body */}
            <div className="p-5 sm:p-7">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                {submittedPayload ? (
                  <motion.div
                    key="success"
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    data-testid="quiz-success"
                    className="py-6 sm:py-10 flex flex-col items-center text-center max-w-lg mx-auto"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#F59E0B]/12 border border-[#F59E0B]/40 flex items-center justify-center shadow-lg shadow-amber-500/20">
                      <svg
                        viewBox="0 0 36 36"
                        fill="none"
                        className="w-8 h-8 text-[#F59E0B]"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M8.5 18.5L15 25L27.5 12"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.48, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </svg>
                    </div>

                    <p className="mt-6 text-xs font-medium text-[#F59E0B] tabular-nums">
                      Заявка {submittedPayload.requestId}
                    </p>
                    <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F4F4F5] tracking-tight">
                      Заявка принята
                    </h3>
                    <p className="mt-3 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed">
                      Спасибо, {submittedPayload.contact.name}. Мы зафиксировали расчёт и свяжемся с
                      вами {submittedContactPhrase} по номеру{' '}
                      <span className="text-[#F4F4F5] tabular-nums whitespace-nowrap">
                        {submittedPayload.contact.phone}
                      </span>
                      .
                    </p>

                    <div className="mt-7 w-full border-y border-white/[0.08] py-4 flex flex-col gap-2.5 text-sm text-left">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[#A1A1AA] shrink-0">Конфигурация</span>
                        <span className="text-[#F4F4F5] font-medium text-right">
                          {submittedPayload.service?.name}
                          {submittedPayload.vehicleClass
                            ? ` · ${submittedPayload.vehicleClass.name}`
                            : ''}
                        </span>
                      </div>
                      {submittedPayload.extras.length > 0 && (
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-[#A1A1AA] shrink-0">Допуслуги</span>
                          <span className="text-[#E4E4E7] text-right">
                            {submittedPayload.extras.map((item) => item.name).join(', ')}
                          </span>
                        </div>
                      )}
                      {submittedPayload.urgency === 'express' && (
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-[#A1A1AA] shrink-0">Срочность</span>
                          <span className="text-[#F59E0B] font-medium text-right whitespace-nowrap">
                            Экспресс (+20%)
                          </span>
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[#A1A1AA] shrink-0">Вилка стоимости</span>
                        <span className="text-[#F59E0B] font-semibold tabular-nums text-right">
                          <span className="whitespace-nowrap">
                            от {formatRub(submittedPayload.estimate.min)}
                          </span>{' '}
                          <span className="whitespace-nowrap">
                            — до {formatRub(submittedPayload.estimate.max)} ₽
                          </span>
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[#A1A1AA] shrink-0">Срок выполнения</span>
                        <span className="text-[#F4F4F5] tabular-nums text-right whitespace-nowrap">
                          {submittedPayload.estimate.durationLabel}
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                      <a
                        href={buildTelegramDirectUrl(submittedPayload)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#FBBF24] active:bg-[#D97706] text-[#09090B] font-semibold text-[13px] sm:text-sm px-4 sm:px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors min-h-[46px] whitespace-nowrap"
                      >
                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Написать в Telegram прямо сейчас</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="inline-flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.1] text-[#F4F4F5] font-medium text-sm px-5 py-3 rounded-xl border border-white/10 transition-colors min-h-[46px] whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Пройти заново</span>
                      </button>
                    </div>

                    {submittedPayload.mode === 'demo' && (
                      <p
                        data-testid="demo-mode-note"
                        className="mt-4 text-xs text-[#71717A]"
                      >
                        Демо-режим: заявка сформирована
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`step-${step}`}
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F4F5] tracking-tight">
                      {activeMeta.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#A1A1AA]">{activeMeta.subtitle}</p>

                    {/* STEP 1: Vehicle class */}
                    {step === 1 && (
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {VEHICLE_CLASSES.map((item) => {
                          const isSelected = quizState.vehicleClassId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectClass(item.id)}
                              className={`group text-left rounded-xl p-4 sm:p-5 border transition-all duration-150 flex flex-col gap-3 ${
                                isSelected
                                  ? 'border-[#F59E0B]/80 bg-[#F59E0B]/[0.08] shadow-lg shadow-amber-500/20'
                                  : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.045] hover:border-white/20'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <VehicleIcon
                                  type={item.id}
                                  className={`w-16 h-7 transition-colors ${
                                    isSelected
                                      ? 'text-[#F59E0B]'
                                      : 'text-[#D4D4D8] group-hover:text-[#F4F4F5]'
                                  }`}
                                />
                                <span
                                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                    isSelected
                                      ? 'border-[#F59E0B] bg-[#F59E0B] text-[#09090B]'
                                      : 'border-white/20 bg-transparent'
                                  }`}
                                  aria-hidden="true"
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                </span>
                              </div>

                              <div>
                                <div className="font-display text-base font-semibold text-[#F4F4F5]">
                                  {item.name}
                                </div>
                                <div className="mt-1 text-xs text-[#A1A1AA]">{item.examples}</div>
                                <div className="mt-2.5 text-xs font-medium text-[#D4D4D8] tabular-nums">
                                  {item.factorLabel}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* STEP 2: Main service */}
                    {step === 2 && (
                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {orderedServices.map((service) => {
                          const isSelected = quizState.serviceId === service.id;
                          const scaledMin = roundToStep(service.baseMin * multiplier);
                          return (
                            <button
                              key={service.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectService(service.id)}
                              className={`group text-left rounded-xl p-5 border transition-all duration-150 flex flex-col justify-between gap-4 ${
                                isSelected
                                  ? 'border-[#F59E0B]/80 bg-[#F59E0B]/[0.08] shadow-lg shadow-amber-500/20'
                                  : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.045] hover:border-white/20'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-3">
                                  <span
                                    className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors ${
                                      isSelected
                                        ? 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]'
                                        : 'border-white/10 bg-white/[0.03] text-[#D4D4D8] group-hover:text-[#F4F4F5]'
                                    }`}
                                  >
                                    {renderServiceIcon(service.id)}
                                  </span>
                                  <span
                                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                      isSelected
                                        ? 'border-[#F59E0B] bg-[#F59E0B] text-[#09090B]'
                                        : 'border-white/20 bg-transparent'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  </span>
                                </div>

                                <div className="mt-4 font-display text-base font-semibold text-[#F4F4F5]">
                                  {service.name}
                                </div>
                                <p className="mt-1.5 text-xs text-[#A1A1AA] leading-relaxed">
                                  {service.summary}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-white/[0.07] flex items-baseline justify-between gap-2 text-xs">
                                <span className="font-semibold text-[#F4F4F5] tabular-nums">
                                  от {formatRub(scaledMin)} ₽
                                </span>
                                <span className="text-[#A1A1AA] tabular-nums">
                                  {service.minDays}–{service.maxDays}{' '}
                                  {service.maxDays <= 4 ? 'дня' : 'дней'}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* STEP 3: Extra options (pill checkboxes) + urgency */}
                    {step === 3 && (
                      <div className="mt-6 flex flex-col gap-7">
                        <div>
                          <p className="text-xs font-medium text-[#D4D4D8] mb-3">
                            Дополнительная защита и уход
                          </p>
                          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Дополнительные опции">
                            {EXTRA_OPTIONS.map((option) => {
                              const active = quizState.extraIds.includes(option.id);
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleToggleExtra(option.id)}
                                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm border transition-all duration-150 min-h-[44px] ${
                                    active
                                      ? 'border-[#F59E0B] bg-[#F59E0B]/14 text-[#F4F4F5] shadow-md shadow-amber-500/20'
                                      : 'border-white/10 bg-white/[0.02] text-[#D4D4D8] hover:border-white/25 hover:bg-white/[0.05]'
                                  }`}
                                >
                                  <span
                                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full transition-colors shrink-0 ${
                                      active
                                        ? 'bg-[#F59E0B] text-[#09090B]'
                                        : 'bg-white/10 text-[#A1A1AA]'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {active ? (
                                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    ) : (
                                      <Plus className="w-2.5 h-2.5 stroke-[2.5]" />
                                    )}
                                  </span>
                                  <span className="font-medium whitespace-nowrap">{option.name}</span>
                                  <span
                                    className={`text-xs tabular-nums whitespace-nowrap ${
                                      active ? 'text-[#F59E0B]' : 'text-[#A1A1AA]'
                                    }`}
                                  >
                                    +{formatRub(option.minPrice)} ₽
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-6 border-t border-white/[0.08]">
                          <p className="text-xs font-medium text-[#D4D4D8] mb-3">
                            Срочность выполнения
                          </p>
                          <div
                            role="radiogroup"
                            aria-label="Срочность выполнения"
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-xl bg-[#09090B]/70 border border-white/10"
                          >
                            {(
                              [
                                {
                                  id: 'standard' as UrgencyId,
                                  title: 'Обычная запись',
                                  desc: 'Стандартная очередь · без доплат',
                                  icon: <Clock className="w-4 h-4" aria-hidden="true" />,
                                },
                                {
                                  id: 'express' as UrgencyId,
                                  title: 'Экспресс за 24ч, +20%',
                                  desc: 'Приоритетный бокс · 2 смены мастеров',
                                  icon: <Zap className="w-4 h-4" aria-hidden="true" />,
                                },
                              ] as const
                            ).map((mode) => {
                              const selected = quizState.urgency === mode.id;
                              return (
                                <button
                                  key={mode.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  onClick={() => handleSelectUrgency(mode.id)}
                                  className={`relative text-left rounded-lg px-4 py-3.5 transition-colors flex items-start gap-3 min-h-[60px] ${
                                    selected ? 'text-[#F4F4F5]' : 'text-[#A1A1AA] hover:text-[#E4E4E7]'
                                  }`}
                                >
                                  {selected && (
                                    <motion.span
                                      layoutId="urgency-active-pill"
                                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                      className={`absolute inset-0 rounded-lg border ${
                                        mode.id === 'express'
                                          ? 'bg-[#F59E0B]/12 border-[#F59E0B]/70 shadow-md shadow-amber-500/20'
                                          : 'bg-[#17171B] border-white/15'
                                      }`}
                                    />
                                  )}
                                  <span
                                    className={`relative z-10 mt-0.5 shrink-0 ${
                                      selected && mode.id === 'express'
                                        ? 'text-[#F59E0B]'
                                        : selected
                                          ? 'text-[#F4F4F5]'
                                          : 'text-[#71717A]'
                                    }`}
                                  >
                                    {mode.icon}
                                  </span>
                                  <span className="relative z-10">
                                    <span className="block text-sm font-semibold">{mode.title}</span>
                                    <span className="block text-xs text-[#A1A1AA] mt-0.5">
                                      {mode.desc}
                                    </span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: Final calculation & lead form */}
                    {step === 4 && (
                      <form
                        id="quiz-lead-form"
                        noValidate
                        onSubmit={handleSubmit}
                        className="relative mt-6 flex flex-col gap-5"
                      >
                        {/* Honeypot anti-spam field */}
                        <div
                          aria-hidden="true"
                          className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
                        >
                          <label htmlFor="lead-website">Ваш сайт</label>
                          <input
                            id="lead-website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={formValues.honeypot}
                            onChange={(event) =>
                              setFormValues((prev) => ({ ...prev, honeypot: event.target.value }))
                            }
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className={shakingFields.name ? 'animate-field-shake' : ''}>
                            <label
                              htmlFor="lead-name"
                              className="block text-xs font-medium text-[#D4D4D8] mb-2"
                            >
                              Ваше имя
                            </label>
                            <input
                              id="lead-name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              maxLength={80}
                              disabled={isSubmitting}
                              placeholder="Например, Александр"
                              value={formValues.name}
                              onChange={(event) => {
                                setFormValues((prev) => ({ ...prev, name: event.target.value }));
                                if (formErrors.name) {
                                  setFormErrors((prev) => ({ ...prev, name: undefined }));
                                }
                                if (submitError) setSubmitError(null);
                              }}
                              aria-invalid={Boolean(formErrors.name)}
                              aria-describedby={formErrors.name ? 'lead-name-error' : undefined}
                              className={`w-full rounded-xl bg-[#09090B]/80 border px-4 py-3 text-sm text-[#F4F4F5] placeholder:text-[#71717A] transition-colors min-h-[48px] ${
                                formErrors.name
                                  ? 'border-red-500/70 focus:border-red-400'
                                  : 'border-white/10 focus:border-[#F59E0B]'
                              }`}
                            />
                            {formErrors.name && (
                              <p
                                id="lead-name-error"
                                role="alert"
                                className="mt-1.5 text-xs text-red-400 flex items-start gap-1.5"
                              >
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{formErrors.name}</span>
                              </p>
                            )}
                          </div>

                          <div className={shakingFields.phone ? 'animate-field-shake' : ''}>
                            <label
                              htmlFor="lead-phone"
                              className="block text-xs font-medium text-[#D4D4D8] mb-2"
                            >
                              Телефон
                            </label>
                            <input
                              id="lead-phone"
                              name="phone"
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel"
                              disabled={isSubmitting}
                              placeholder="+7 (999) 123-45-67"
                              value={formValues.phone}
                              onChange={(event) => {
                                handlePhoneChange(event);
                                if (submitError) setSubmitError(null);
                              }}
                              onKeyDown={handlePhoneKeyDown}
                              aria-invalid={Boolean(formErrors.phone)}
                              aria-describedby={formErrors.phone ? 'lead-phone-error' : undefined}
                              className={`w-full rounded-xl bg-[#09090B]/80 border px-4 py-3 text-sm text-[#F4F4F5] placeholder:text-[#71717A] tabular-nums transition-colors min-h-[48px] ${
                                formErrors.phone
                                  ? 'border-red-500/70 focus:border-red-400'
                                  : 'border-white/10 focus:border-[#F59E0B]'
                              }`}
                            />
                            {formErrors.phone && (
                              <p
                                id="lead-phone-error"
                                role="alert"
                                className="mt-1.5 text-xs text-red-400 flex items-start gap-1.5"
                              >
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{formErrors.phone}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-medium text-[#D4D4D8] mb-2">
                            Удобный способ связи
                          </span>
                          <div
                            role="radiogroup"
                            aria-label="Удобный способ связи"
                            className="grid grid-cols-3 gap-2.5"
                          >
                            {CONTACT_METHODS.map((method) => {
                              const active = formValues.contactMethod === method.id;
                              return (
                                <button
                                  key={method.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  disabled={isSubmitting}
                                  onClick={() =>
                                    setFormValues((prev) => ({
                                      ...prev,
                                      contactMethod: method.id,
                                    }))
                                  }
                                  className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border px-2 sm:px-3 py-3 text-xs sm:text-sm font-medium transition-all min-h-[46px] ${
                                    active
                                      ? 'border-[#F59E0B]/80 bg-[#F59E0B]/12 text-[#F4F4F5] shadow-md shadow-amber-500/15'
                                      : 'border-white/10 bg-[#09090B]/60 text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/20'
                                  }`}
                                >
                                  <span className={active ? 'text-[#F59E0B]' : ''}>
                                    {renderContactIcon(method.id)}
                                  </span>
                                  <span className="whitespace-nowrap">{method.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className={shakingFields.consent ? 'animate-field-shake' : ''}>
                          <label className="flex items-start gap-3 cursor-pointer select-none group">
                            <input
                              type="checkbox"
                              disabled={isSubmitting}
                              checked={formValues.consent}
                              onChange={(event) => {
                                setFormValues((prev) => ({
                                  ...prev,
                                  consent: event.target.checked,
                                }));
                                if (formErrors.consent) {
                                  setFormErrors((prev) => ({ ...prev, consent: undefined }));
                                }
                                if (submitError) setSubmitError(null);
                              }}
                              aria-invalid={Boolean(formErrors.consent)}
                              aria-describedby={formErrors.consent ? 'lead-consent-error' : undefined}
                              className="sr-only peer"
                            />
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#F59E0B] ${
                                formValues.consent
                                  ? 'bg-[#F59E0B] border-[#F59E0B] text-[#09090B]'
                                  : formErrors.consent
                                    ? 'border-red-500/80 bg-[#09090B]'
                                    : 'border-white/20 bg-[#09090B] group-hover:border-white/35'
                              }`}
                            >
                              {formValues.consent && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </span>
                            <span className="text-xs sm:text-[13px] text-[#A1A1AA] leading-relaxed">
                              Согласен на обработку персональных данных и получение расчёта от {STUDIO_INFO.brand}.
                            </span>
                          </label>
                          {formErrors.consent && (
                            <p
                              id="lead-consent-error"
                              role="alert"
                              className="mt-1.5 text-xs text-red-400 flex items-start gap-1.5"
                            >
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{formErrors.consent}</span>
                            </p>
                          )}
                        </div>
                      </form>
                    )}

                    {/* Inline step or submission error */}
                    {(stepError || submitError) && (
                      <p
                        role="alert"
                        className={`mt-4 text-xs sm:text-sm inline-flex items-center gap-1.5 ${
                          submitError ? 'text-red-400' : 'text-amber-400'
                        }`}
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{submitError ?? stepError}</span>
                      </p>
                    )}

                    {/* Step footer actions */}
                    <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                      {step > 1 ? (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handleBack}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-[#E4E4E7] transition-colors min-h-[48px] whitespace-nowrap"
                        >
                          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          <span>Назад</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#71717A] hidden sm:inline">
                          Без обязательств и скрытых доплат
                        </span>
                      )}

                      {step < 4 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#FBBF24] active:bg-[#D97706] text-[#09090B] font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-colors min-h-[48px] whitespace-nowrap"
                        >
                          <span>{step === 3 ? 'Перейти к итогу' : 'Далее'}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          form="quiz-lead-form"
                          disabled={isSubmitting}
                          aria-busy={isSubmitting}
                          className={`${
                            isSubmitting ? 'opacity-85 cursor-wait' : 'cta-shimmer-sweep hover:bg-[#FBBF24] active:bg-[#D97706]'
                          } relative overflow-hidden inline-flex items-center justify-center gap-2 bg-[#F59E0B] text-[#09090B] font-semibold text-[13px] sm:text-sm px-4 sm:px-6 py-3.5 rounded-xl shadow-xl shadow-amber-500/20 transition-colors min-h-[50px] whitespace-nowrap`}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                              <span>Отправляем...</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Зафиксировать цену и записаться</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Live estimate summary card (top on mobile, sticky right on desktop) */}
          <div className="lg:col-span-5 xl:col-span-4 order-1 lg:order-2 lg:sticky lg:top-24">
            <EstimateSummary
              quizState={quizState}
              estimate={estimate}
              isSubmitted={Boolean(submittedPayload)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
