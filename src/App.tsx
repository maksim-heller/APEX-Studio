import { MotionConfig } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { BeforeAfterSection } from './components/BeforeAfterSection';
import { BrandMarquee } from './components/BrandMarquee';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MobileFloatingCta } from './components/MobileFloatingCta';
import { QuizCalculator } from './components/QuizCalculator';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyUsBento } from './components/WhyUsBento';
import { WorksSection } from './components/WorksSection';
import type { QuizState, QuizStep, ServiceId, VehicleClassId } from './types/detailing';
import { calculateEstimate } from './utils/pricing';

const INITIAL_QUIZ_STATE: QuizState = {
  vehicleClassId: null,
  serviceId: null,
  extraIds: [],
  urgency: 'standard',
};

export default function App() {
  const [quizState, setQuizState] = useState<QuizState>(INITIAL_QUIZ_STATE);
  const [quizStep, setQuizStep] = useState<QuizStep>(1);
  const [resetSignal, setResetSignal] = useState(0);

  const estimate = useMemo(() => calculateEstimate(quizState), [quizState]);

  const scrollToSection = useCallback((href: string) => {
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectServiceFromCatalog = useCallback(
    (serviceId: ServiceId) => {
      setQuizState((prev) => ({ ...prev, serviceId }));
      setQuizStep((prevStep) => (quizState.vehicleClassId ? (Math.max(prevStep, 3) as QuizStep) : 1));
      setResetSignal((n) => n + 1);
      scrollToSection('#calculator');
    },
    [quizState.vehicleClassId, scrollToSection],
  );

  const handleConfigureSimilarProject = useCallback(
    (vehicleClassId: VehicleClassId, serviceId: ServiceId) => {
      setQuizState((prev) => ({ ...prev, vehicleClassId, serviceId }));
      setQuizStep(3);
      setResetSignal((n) => n + 1);
      scrollToSection('#calculator');
    },
    [scrollToSection],
  );

  const handleResetQuiz = useCallback(() => {
    setQuizState(INITIAL_QUIZ_STATE);
    setQuizStep(1);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col">
        <Header onNavigate={scrollToSection} />

        <main className="flex-1">
          <Hero
            onStartQuiz={() => scrollToSection('#calculator')}
            onViewWorks={() => scrollToSection('#works')}
          />

          <BrandMarquee />

          <ServicesSection
            selectedServiceId={quizState.serviceId}
            onSelectService={handleSelectServiceFromCatalog}
          />

          <BeforeAfterSection />

          <WhyUsBento />

          <WorksSection onConfigureSimilar={handleConfigureSimilarProject} />

          <QuizCalculator
            quizState={quizState}
            step={quizStep}
            onChangeState={setQuizState}
            onChangeStep={setQuizStep}
            onReset={handleResetQuiz}
            resetSignal={resetSignal}
          />

          <ReviewsSection />

          <FaqSection />
        </main>

        <Footer onNavigate={scrollToSection} />

        <MobileFloatingCta
          onClick={() => scrollToSection('#calculator')}
          estimateMin={estimate.min}
        />
      </div>
    </MotionConfig>
  );
}
