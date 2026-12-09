/**
 * Zevzenith 1.1 response pipeline types
 *
 * Built on CLM (Compacted Language Models) hierarchical architecture
 * Capable of every valid and possible task within browser constraints
 * Honest about limitations, provides step-by-step guidance for complex operations
 */

export type KryptonCapabilityCategory =
  // Communication & Writing
  | 'email_drafting'
  | 'business_writing'
  | 'creative_writing'
  | 'technical_writing'
  | 'academic_writing'
  | 'translation'
  | 'summarization'
  | 'editing_proofreading'
  // Coding & Development
  | 'frontend_development'
  | 'backend_development'
  | 'fullstack_development'
  | 'mobile_development'
  | 'devops_deployment'
  | 'database_design'
  | 'api_design'
  | 'debugging'
  | 'code_review'
  | 'refactoring'
  | 'testing'
  | 'architecture_design'
  // Teaching & Education
  | 'subject_teaching'
  | 'language_teaching'
  | 'concept_explanation'
  | 'step_by_step_guides'
  | 'curriculum_design'
  | 'exercise_creation'
  | 'assessment_design'
  // Analysis & Reasoning
  | 'data_analysis'
  | 'statistical_analysis'
  | 'logical_reasoning'
  | 'critical_thinking'
  | 'problem_solving'
  | 'decision_support'
  | 'research_synthesis'
  | 'fact_checking'
  // Creative & Design
  | 'ui_ux_design'
  | 'graphic_design_concepts'
  | 'content_strategy'
  | 'marketing_copy'
  | 'brand_development'
  // Business & Professional
  | 'business_strategy'
  | 'project_management'
  | 'financial_analysis'
  | 'legal_document_review'
  | 'hr_guidance'
  | 'sales_support'
  // Science & Technical
  | 'scientific_explanation'
  | 'engineering_calculations'
  | 'physics_chemistry_biology'
  | 'medical_information'
  | 'environmental_analysis'
  // Life Skills & Practical
  | 'cooking_nutrition'
  | 'fitness_health'
  | 'personal_finance'
  | 'home_improvement'
  | 'travel_planning'
  | 'relationship_advice'
  | 'mental_health_support'
  // Meta-Cognitive
  | 'self_reflection'
  | 'uncertainty_quantification'
  | 'capability_assessment'
  | 'task_decomposition'
  | 'tool_selection';

export interface KryptonCapability {
  category: KryptonCapabilityCategory;
  name: string;
  description: string;
  confidence: number; // 0-1, honesty about capability level
  limitations: string[];
  prerequisites?: string[];
  examplePrompts: string[];
  clmPath: string[]; // Which CLM models handle this
}

export interface KryptonLimitation {
  category: string;
  description: string;
  reason: string;
  workaround?: string;
  alternative?: string;
}

export interface KryptonStepGuide {
  id: string;
  title: string;
  description: string;
  category: KryptonCapabilityCategory;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimatedTime: string;
  prerequisites: string[];
  steps: KryptonStep[];
  troubleshooting: KryptonTroubleshootingItem[];
  relatedGuides: string[];
}

export interface KryptonStep {
  number: number;
  title: string;
  description: string;
  code?: string;
  command?: string;
  explanation: string;
  tips?: string[];
  warnings?: string[];
  validation?: string; // How to verify this step worked
}

export interface KryptonTroubleshootingItem {
  problem: string;
  cause: string;
  solution: string;
  prevention?: string;
}

export interface KryptonResponse {
  content: string;
  capabilitiesUsed: KryptonCapabilityCategory[];
  confidence: number;
  limitationsNoted: KryptonLimitation[];
  stepGuidesReferenced: string[];
  clmExecutionTrace: {
    modelsUsed: string[];
    levelsTraversed: string[];
    totalLatencyMs: number;
    tokensUsed: number;
  };
  honestyStatement: string;
}

export interface KryptonConfig {
  effortLevel: 'low' | 'medium' | 'high' | 'max';
  verbosity: 'concise' | 'balanced' | 'detailed' | 'exhaustive';
  includeSteps: boolean;
  includeCode: boolean;
  includeCitations: boolean;
  honestyMode: 'transparent' | 'standard';
  teachingMode: boolean;
  language: string;
}

export const DEFAULT_KRYPTON_CONFIG: KryptonConfig = {
  effortLevel: 'max',
  verbosity: 'detailed',
  includeSteps: true,
  includeCode: true,
  includeCitations: true,
  honestyMode: 'transparent',
  teachingMode: true,
  language: 'en',
};