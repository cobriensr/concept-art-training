import type { ProviderId, ProviderConfig } from '../types';

/**
 * API Provider configurations
 */
export const API_PROVIDERS: Record<ProviderId, ProviderConfig> = {
  anthropic: {
    name: 'Anthropic',
    endpoint: 'https://api.anthropic.com/v1/messages',
    modelsEndpoint: 'https://api.anthropic.com/v1/models',
    keyPlaceholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
  },
  openai: {
    name: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    modelsEndpoint: 'https://api.openai.com/v1/models',
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  google: {
    name: 'Google AI',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
    modelsEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    keyPlaceholder: 'AIza...',
    docsUrl: 'https://aistudio.google.com/app/apikey',
  },
  openrouter: {
    name: 'OpenRouter',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    modelsEndpoint: 'https://openrouter.ai/api/v1/models',
    keyPlaceholder: 'sk-or-...',
    docsUrl: 'https://openrouter.ai/keys',
  },
  groq: {
    name: 'Groq',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    modelsEndpoint: 'https://api.groq.com/openai/v1/models',
    keyPlaceholder: 'gsk_...',
    docsUrl: 'https://console.groq.com/keys',
  },
};

/**
 * Get provider configuration by ID
 */
export const getProvider = (providerId: ProviderId): ProviderConfig => {
  return API_PROVIDERS[providerId];
};

/**
 * Get all provider IDs
 */
export const getProviderIds = (): ProviderId[] => {
  return Object.keys(API_PROVIDERS) as ProviderId[];
};

/**
 * Check if a provider ID is valid
 */
export const isValidProvider = (providerId: string): providerId is ProviderId => {
  return providerId in API_PROVIDERS;
};
