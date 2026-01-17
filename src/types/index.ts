// ============================================
// API Types
// ============================================
export type ProviderId = 'anthropic' | 'openai' | 'google' | 'openrouter' | 'groq';
export interface ProviderConfig {
  name: string;
  endpoint: string;
  modelsEndpoint: string;
  keyPlaceholder: string;
  docsUrl: string;
}
export interface ApiConfig {
  provider: ProviderId;
  model: string;
  apiKey: string;
}
export interface Model {
  id: string;
  name: string;
}
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}
// ============================================
// Brief Types
// ============================================
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type DesignType =
  | 'Character'
  | 'Environment'
  | 'Creature'
  | 'Prop'
  | 'Vehicle'
  | 'Weapon'
  | 'Architecture'
  | 'Mech/Robot'
  | 'Costume/Outfit'
  | 'Flora'
  | 'VFX/Magic'
  | 'Logo/Emblem/Heraldry'
  | 'Key Art'
  | 'UI/Interface'
  | 'Food/Consumable';
export interface BriefParameters {
  designType: DesignType;
  difficulty: Difficulty;
  projectType: string;
  genre: string;
  tone: string;
  artStyle: string;
  targetAudience: string;
  assetPriority: string;
  deliverableType: string;
  technicalContext: string;
  era: string;
  culture: string;
  twist: string;
  conditionalField1: string;
  conditionalField2: string;
  conditionalField3: string;
}
export interface ClientPersonality {
  id: string;
  name: string;
  desc: string;
}
export interface Brief {
  id: string;
  content: string;
  clientName: string;
  companyName: string;
  personality: ClientPersonality;
  parameters: BriefParameters;
  createdAt: string;
  breakdown: BreakdownData;
  qaHistory: ChatMessage[];
  submitted: boolean;
}
// ============================================
// Breakdown Types
// ============================================
export type BreakdownCategoryId =
  | 'silhouette'
  | 'color'
  | 'materials'
  | 'function'
  | 'context'
  | 'emotion'
  | 'technical'
  | 'research'
  | 'questions';
export interface BreakdownCategory {
  id: BreakdownCategoryId;
  name: string;
  icon: string;
  color: string;
}
export type BreakdownData = Partial<Record<BreakdownCategoryId, string>>;
export type AiComparisonData = Partial<Record<BreakdownCategoryId, string[]>>;
// ============================================
// Research Types
// ============================================
export interface ResearchSuggestions {
  historical: string[];
  visual: string[];
  technical: string[];
  inspiration: string[];
}
// ============================================
// Form Types
// ============================================
export type FormData = BriefParameters;
export interface ConditionalFieldConfig {
  key: string;
  label: string;
  options: string[];
}
// ============================================
// Component Props Types
// ============================================
export type ViewType = 'dashboard' | 'generator' | 'workspace' | 'history';
export interface TestStatus {
  success: boolean;
  message: string;
}
