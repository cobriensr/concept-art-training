import type { ProviderId, ProviderConfig, Model } from '../types';
import { API_PROVIDERS } from './providers';

interface AnthropicModelsResponse {
  data?: Array<{ id: string; type: string; display_name?: string }>;
}

interface OpenAIModelsResponse {
  data?: Array<{ id: string }>;
}

interface GoogleModelsResponse {
  models?: Array<{ name: string; displayName?: string; supportedGenerationMethods?: string[] }>;
}

interface OpenRouterModelsResponse {
  data?: Array<{ id: string; name?: string }>;
}

interface GroqModelsResponse {
  data?: Array<{ id: string; active?: boolean }>;
}

/**
 * Fetch available models from a provider
 */
export async function fetchModels(provider: ProviderId, apiKey: string): Promise<Model[]> {
  const providerConfig = API_PROVIDERS[provider];
  if (!providerConfig || !apiKey) return [];

  try {
    switch (provider) {
      case 'anthropic':
        return await fetchAnthropicModels(providerConfig, apiKey);
      case 'openai':
        return await fetchOpenAIModels(providerConfig, apiKey);
      case 'google':
        return await fetchGoogleModels(providerConfig, apiKey);
      case 'openrouter':
        return await fetchOpenRouterModels(providerConfig, apiKey);
      case 'groq':
        return await fetchGroqModels(providerConfig, apiKey);
      default:
        return [];
    }
  } catch (err) {
    console.error('Error fetching models:', err);
    return [];
  }
}

async function fetchAnthropicModels(
  providerConfig: ProviderConfig,
  apiKey: string
): Promise<Model[]> {
  const response = await fetch(providerConfig.modelsEndpoint, {
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
  });
  if (!response.ok) throw new Error('Failed to fetch models');
  const data = (await response.json()) as AnthropicModelsResponse;
  return (data.data ?? [])
    .filter(m => m.type === 'model')
    .map(m => ({ id: m.id, name: m.display_name ?? m.id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchOpenAIModels(providerConfig: ProviderConfig, apiKey: string): Promise<Model[]> {
  const response = await fetch(providerConfig.modelsEndpoint, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) throw new Error('Failed to fetch models');
  const data = (await response.json()) as OpenAIModelsResponse;
  return (data.data ?? [])
    .filter(m => m.id.includes('gpt'))
    .map(m => ({ id: m.id, name: m.id }))
    .sort((a, b) => b.id.localeCompare(a.id));
}

async function fetchGoogleModels(providerConfig: ProviderConfig, apiKey: string): Promise<Model[]> {
  const response = await fetch(`${providerConfig.modelsEndpoint}?key=${apiKey}`);
  if (!response.ok) throw new Error('Failed to fetch models');
  const data = (await response.json()) as GoogleModelsResponse;
  return (data.models ?? [])
    .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
    .map(m => ({
      id: m.name.replace('models/', ''),
      name: m.displayName ?? m.name.replace('models/', ''),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchOpenRouterModels(
  providerConfig: ProviderConfig,
  apiKey: string
): Promise<Model[]> {
  const response = await fetch(providerConfig.modelsEndpoint, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) throw new Error('Failed to fetch models');
  const data = (await response.json()) as OpenRouterModelsResponse;
  return (data.data ?? [])
    .map(m => ({ id: m.id, name: m.name ?? m.id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchGroqModels(providerConfig: ProviderConfig, apiKey: string): Promise<Model[]> {
  const response = await fetch(providerConfig.modelsEndpoint, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) throw new Error('Failed to fetch models');
  const data = (await response.json()) as GroqModelsResponse;
  return (data.data ?? [])
    .filter(m => m.active !== false)
    .map(m => ({ id: m.id, name: m.id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
