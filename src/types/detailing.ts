export type VehicleClassId = 'sedan' | 'crossover' | 'suv' | 'sport';

export type ServiceId = 'ceramic' | 'ppf' | 'interior' | 'all-in';

export type ExtraOptionId =
  | 'anti-rain'
  | 'soundproofing'
  | 'windshield-ppf'
  | 'tinting'
  | 'wheel-detailing';

export type UrgencyId = 'standard' | 'express';

export type ContactMethod = 'telegram' | 'whatsapp' | 'phone';

export type QuizStep = 1 | 2 | 3 | 4;

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface HeroStat {
  value: number;
  decimals?: number;
  suffix: string;
  label: string;
  detail: string;
}

export interface VehicleClass {
  id: VehicleClassId;
  name: string;
  examples: string;
  multiplier: number;
  factorLabel: string;
}

export interface ServiceItem {
  id: ServiceId;
  index: string;
  name: string;
  shortName: string;
  summary: string;
  baseMin: number;
  baseMax: number;
  minDays: number;
  maxDays: number;
  warranty: string;
  highlights: string[];
  featured?: boolean;
}

export interface ExtraOption {
  id: ExtraOptionId;
  name: string;
  note: string;
  minPrice: number;
  maxPrice: number;
  extraDays: number;
}

export interface QuizState {
  vehicleClassId: VehicleClassId | null;
  serviceId: ServiceId | null;
  extraIds: ExtraOptionId[];
  urgency: UrgencyId;
}

export interface PriceEstimate {
  min: number;
  max: number;
  baseMin: number;
  baseMax: number;
  extrasMin: number;
  extrasMax: number;
  expressSurchargeMin: number;
  expressSurchargeMax: number;
  durationLabel: string;
  hasService: boolean;
  isExpress: boolean;
  expressNote: string | null;
}

export interface LeadFormValues {
  name: string;
  phone: string;
  contactMethod: ContactMethod;
  consent: boolean;
  honeypot: string;
}

export interface LeadValidationErrors {
  name?: string;
  phone?: string;
  consent?: string;
}

export type SubmissionMode = 'live' | 'demo';

export interface LeadRequestInput {
  requestId?: string;
  name: string;
  phone: string;
  contactMethod: ContactMethod;
  vehicleClass: string;
  service: string;
  extras: string[];
  urgency: UrgencyId;
  priceMin: number;
  priceMax: number;
  durationLabel: string;
  honeypot: string;
}

export type SubmitLeadResult =
  | {
      ok: true;
      mode: SubmissionMode;
      requestId: string;
    }
  | {
      ok: false;
      error: string;
      fields?: LeadValidationErrors;
    };

export interface LeadSubmissionPayload {
  requestId: string;
  mode: SubmissionMode;
  createdAt: string;
  city: string;
  vehicleClass: VehicleClass | null;
  service: ServiceItem | null;
  extras: ExtraOption[];
  urgency: UrgencyId;
  estimate: PriceEstimate;
  contact: LeadFormValues;
}

export type WorkFilterId = 'all' | 'ppf' | 'ceramic' | 'interior';

export interface WorkProject {
  id: string;
  vehicle: string;
  year: string;
  category: string;
  filter: Exclude<WorkFilterId, 'all'>;
  serviceId: ServiceId;
  vehicleClassId: VehicleClassId;
  duration: string;
  priceRub: number;
  spec: string;
  summary: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  initials: string;
  source: 'Яндекс Карты' | '2ГИС';
  rating: string;
  vehicle: string;
  service: string;
  date: string;
  quote: string;
}

export type BentoIconId = 'wind' | 'shield' | 'camera' | 'award' | 'lock' | 'gauge';

export interface BentoFeatureItem {
  id: string;
  title: string;
  description: string;
  metric: string;
  icon: BentoIconId;
  spanClass: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
