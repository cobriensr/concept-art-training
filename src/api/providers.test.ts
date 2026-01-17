import { describe, it, expect } from 'vitest';
import { API_PROVIDERS, getProvider, getProviderIds, isValidProvider } from './providers';
import type { ProviderId } from '../types';

describe('API Providers', () => {
  it('should have all expected providers', () => {
    const expectedProviders: ProviderId[] = ['anthropic', 'openai', 'google', 'openrouter', 'groq'];
    expectedProviders.forEach(provider => {
      expect(API_PROVIDERS[provider]).toBeDefined();
    });
  });

  it('should have required fields for each provider', () => {
    Object.values(API_PROVIDERS).forEach(provider => {
      expect(provider).toHaveProperty('name');
      expect(provider).toHaveProperty('endpoint');
      expect(provider).toHaveProperty('modelsEndpoint');
      expect(provider).toHaveProperty('keyPlaceholder');
      expect(provider).toHaveProperty('docsUrl');
    });
  });

  it('should have valid URLs for endpoints', () => {
    Object.values(API_PROVIDERS).forEach(provider => {
      expect(provider.endpoint).toMatch(/^https:\/\//);
      expect(provider.modelsEndpoint).toMatch(/^https:\/\//);
      expect(provider.docsUrl).toMatch(/^https:\/\//);
    });
  });
});

describe('getProvider', () => {
  it('should return provider config for valid id', () => {
    const provider = getProvider('anthropic');
    expect(provider).toBe(API_PROVIDERS.anthropic);
  });
});

describe('getProviderIds', () => {
  it('should return array of provider ids', () => {
    const ids = getProviderIds();
    expect(Array.isArray(ids)).toBe(true);
    expect(ids).toContain('anthropic');
    expect(ids).toContain('openai');
  });
});

describe('isValidProvider', () => {
  it('should return true for valid providers', () => {
    expect(isValidProvider('anthropic')).toBe(true);
    expect(isValidProvider('openai')).toBe(true);
  });

  it('should return false for invalid providers', () => {
    expect(isValidProvider('invalid')).toBe(false);
    expect(isValidProvider('')).toBe(false);
  });
});
