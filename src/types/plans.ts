import { ENGINE_MODELS } from '@/engine/models';
import type { EngineModelId } from '@/engine/types';

export type ModelId = EngineModelId;
export type EffortLevel = 'low' | 'medium' | 'high';
export type PlanType = 'free';
export type BillingCycle = 'weekly' | 'monthly';

/** Shape consumed by the PlanCard component. */
export interface Plan {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceWeekly: number;
  creditsMonthly: number;
  creditsWeekly: number;
  popular?: boolean;
  badge?: string;
  currency: string;
  uploadLimit: string;
  uploadLimitMB: number;
  aiModels?: string[];
  apiAccess?: boolean;
  features: Array<{ text: string; included: boolean; highlight?: boolean }>;
  cta?: string;
}

export interface PlanDetails {
  id: PlanType;
  name: string;
  credits: number;
  creditsDisplay: string;
  uploadLimitMB: number;
  uploadDisplay: string;
  priceMonthly: number;
  currency: string;
  description: string;
  features: { text: string; included: boolean }[];
}

export const PLAN_DETAILS: Record<PlanType, PlanDetails> = {
  free: {
    id: 'free',
    name: 'Free (Forever)',
    credits: 999999999,
    creditsDisplay: 'Unlimited',
    uploadLimitMB: 10240,
    uploadDisplay: '10 GB',
    priceMonthly: 0,
    currency: '$',
    description:
      'Zevronat AI is completely free. Nine browser-native models, no payments, no subscriptions.',
    features: [
      { text: 'Nine specialised models (Zevzenith + Zevzenus)', included: true },
      { text: 'Unlimited research with live sources', included: true },
      { text: 'Web Builder with four coding agents', included: true },
      { text: 'Claude-style code artifacts', included: true },
      { text: 'Image generation', included: true },
      { text: 'Voice mode and speech input', included: true },
      { text: 'Free API keys for developers', included: true },
      { text: 'Learning cache for faster responses', included: true },
      { text: 'No credit card required', included: true },
    ],
  },
};

export const PLANS: PlanDetails[] = Object.values(PLAN_DETAILS);

export const DAILY_CREDIT_LIMITS: Record<PlanType, number> = {
  free: 999999999,
};

export const UPLOAD_LIMITS_BYTES: Record<PlanType, number> = {
  free: 10240 * 1024 * 1024,
};

export interface ApiTimePackage {
  id: string;
  durationLabel: string;
  durationHours: number;
  plusPriceINR: number;
  proPriceINR: number;
}

export const API_TIME_PACKAGES: ApiTimePackage[] = [];

export const API_TIER_SPECS = {
  free: {
    name: 'Free API Tier',
    rpm: 60,
    dailyCredits: 999999999,
    dailyCreditsDisplay: 'Unlimited',
  },
};

export interface ModelDefinition {
  id: ModelId;
  name: string;
  family: string;
  icon: string;
  baseCost: number;
  description: string;
  tagline: string;
  temperature: number;
  languages?: string[];
}

export const ALL_MODELS: ModelDefinition[] = ENGINE_MODELS.map((model) => ({
  id: model.id,
  name: model.name,
  family: model.family,
  icon: model.icon,
  baseCost: 0,
  description: model.description,
  tagline: model.tagline,
  temperature: model.temperature,
  languages: model.languages,
}));

export const ZEVZENITH_MODEL: ModelDefinition =
  ALL_MODELS.find((model) => model.id === 'krypton-1.1') ?? ALL_MODELS[0];

export const DEFAULT_MODEL: ModelId = 'krypton-1.1';

export const EFFORT_LEVELS: EffortLevel[] = ['low', 'medium', 'high'];

export const CREDIT_COSTS = {
  base: 0,
  image_generation: 0,
  model: Object.fromEntries(ALL_MODELS.map((model) => [model.id, 0])) as Record<ModelId, number>,
  effort: { low: 1, medium: 3, high: 6 } as Record<EffortLevel, number>,
};

export const PLAN_MODEL_ACCESS: Record<PlanType, ModelId[]> = {
  free: ALL_MODELS.map((model) => model.id),
};

export const PLAN_EFFORT_ACCESS: Record<PlanType, EffortLevel[]> = {
  free: ['low', 'medium', 'high'],
};

export function estimateCredits(
  _modelId: ModelId = 'krypton-1.1',
  _effortLevel: EffortLevel = 'low',
  _multiplier: number = 1
): number {
  return 0; // Everything is free
}
