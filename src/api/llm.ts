import type { ApiConfig, ChatMessage, ProviderConfig, ProviderId } from '../types';
import { API_PROVIDERS } from './providers';

interface AnthropicResponse {
  content: Array<{ text: string }>;
}

interface OpenAIResponse {
  choices: Array<{ message: { content: string } }>;
}

interface GoogleResponse {
  candidates: Array<{ content: { parts: Array<{ text: string }> } }>;
}

interface ApiError {
  error?: { message?: string };
}

/**
 * Call an LLM API with the given configuration
 */
export async function callLLM(
  config: ApiConfig,
  systemPrompt: string,
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  const { provider, model, apiKey } = config;
  const providerConfig = API_PROVIDERS[provider];

  if (!providerConfig) throw new Error('Invalid provider');
  if (!apiKey) throw new Error('API key required');
  if (!model) throw new Error('Model required');

  try {
    if (provider === 'anthropic') {
      return await callAnthropic(
        providerConfig,
        model,
        apiKey,
        systemPrompt,
        userMessage,
        conversationHistory
      );
    }

    if (provider === 'openai' || provider === 'openrouter' || provider === 'groq') {
      return await callOpenAICompatible(
        provider,
        providerConfig,
        model,
        apiKey,
        systemPrompt,
        userMessage,
        conversationHistory
      );
    }

    if (provider === 'google') {
      return await callGoogle(
        providerConfig,
        model,
        apiKey,
        systemPrompt,
        userMessage,
        conversationHistory
      );
    }

    throw new Error('Unsupported provider');
  } catch (err) {
    console.error('LLM API Error:', err);
    throw err;
  }
}

/**
 * Call Anthropic API
 */
async function callAnthropic(
  providerConfig: ProviderConfig,
  model: string,
  apiKey: string,
  systemPrompt: string,
  userMessage: string,
  conversationHistory: ChatMessage[]
): Promise<string> {
  const response = await fetch(providerConfig.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      system: systemPrompt,
      messages: [...conversationHistory, { role: 'user', content: userMessage }],
    }),
  });

  if (!response.ok) {
    const error = (await response.json()) as ApiError;
    throw new Error(error.error?.message ?? 'Anthropic API error');
  }

  const data = (await response.json()) as AnthropicResponse;
  return data.content[0]?.text ?? '';
}

/**
 * Call OpenAI-compatible APIs (OpenAI, OpenRouter, Groq)
 */
async function callOpenAICompatible(
  provider: ProviderId,
  providerConfig: ProviderConfig,
  model: string,
  apiKey: string,
  systemPrompt: string,
  userMessage: string,
  conversationHistory: ChatMessage[]
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  if (provider === 'openrouter') {
    headers['HTTP-Referer'] =
      globalThis.window === undefined ? 'http://localhost' : globalThis.window.location.origin;
    headers['X-Title'] = 'Concept Art Trainer';
  }

  const response = await fetch(providerConfig.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      messages: [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!response.ok) {
    const error = (await response.json()) as ApiError;
    throw new Error(error.error?.message ?? `${providerConfig.name} API error`);
  }

  const data = (await response.json()) as OpenAIResponse;
  return data.choices[0]?.message?.content ?? '';
}

/**
 * Call Google AI API
 */
async function callGoogle(
  providerConfig: ProviderConfig,
  model: string,
  apiKey: string,
  systemPrompt: string,
  userMessage: string,
  conversationHistory: ChatMessage[]
): Promise<string> {
  const endpoint = providerConfig.endpoint.replace('{model}', model) + `?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        ...conversationHistory.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: { maxOutputTokens: 2000 },
    }),
  });

  if (!response.ok) {
    const error = (await response.json()) as ApiError;
    throw new Error(error.error?.message ?? 'Google AI API error');
  }

  const data = (await response.json()) as GoogleResponse;
  return data.candidates[0]?.content?.parts[0]?.text ?? '';
}
