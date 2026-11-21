export type ModelId = 'zevzenith-1.2';
export type EffortLevel = 'low' | 'medium' | 'high';
export type PlanType = 'free';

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
    description: 'Zevronat AI is completely free. No limits, no payments, no subscriptions.',
    features: [
      { text: 'Unlimited messages with Zevzenith 1.2', included: true },
      { text: '10 GB upload storage', included: true },
      { text: 'Claude-style code artifacts', included: true },
      { text: 'Image generation', included: true },
      { text: 'Voice mode (bring your own Google AI Studio key)', included: true },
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

export const ZEVZENITH_MODEL = {
  id: 'zevzenith-1.2' as ModelId,
  name: 'Zevzenith 1.2',
  family: 'zevzenith',
  icon: '🧠',
  baseCost: 0,
  description: 'Our best model ever - optimized for speed, accuracy, and reasoning',
};

export const ALL_MODELS = [ZEVZENITH_MODEL];
export const EFFORT_LEVELS: EffortLevel[] = ['low', 'medium', 'high'];

export const CREDIT_COSTS = {
  base: 0,
  image_generation: 0,
  model: { 'zevzenith-1.2': 0 } as Record<ModelId, number>,
  effort: { low: 1, medium: 3, high: 6 } as Record<EffortLevel, number>,
};

export const PLAN_MODEL_ACCESS: Record<PlanType, ModelId[]> = {
  free: ['zevzenith-1.2'],
};

export const PLAN_EFFORT_ACCESS: Record<PlanType, EffortLevel[]> = {
  free: ['low', 'medium', 'high'],
};

export function estimateCredits(
  modelId: ModelId = 'zevzenith-1.2',
  effortLevel: EffortLevel = 'low',
  multiplier: number = 1
): number {
  return 0; // Everything is free
}