import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchModels } from './models';

describe('fetchModels', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('validation', () => {
    it('should return empty array for invalid provider', async () => {
      const result = await fetchModels('invalid' as 'anthropic', 'test-key');
      expect(result).toEqual([]);
    });

    it('should return empty array when API key is missing', async () => {
      const result = await fetchModels('anthropic', '');
      expect(result).toEqual([]);
    });
  });

  describe('Anthropic models', () => {
    it('should fetch and parse Anthropic models', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [
              { id: 'claude-3-sonnet', type: 'model', display_name: 'Claude 3 Sonnet' },
              { id: 'claude-3-opus', type: 'model', display_name: 'Claude 3 Opus' },
              { id: 'some-other-type', type: 'not-a-model' },
            ],
          }),
      });

      const result = await fetchModels('anthropic', 'test-key');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 'claude-3-opus', name: 'Claude 3 Opus' });
      expect(result[1]).toEqual({ id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' });
    });

    it('should use id as name when display_name is missing', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [{ id: 'claude-instant', type: 'model' }],
          }),
      });

      const result = await fetchModels('anthropic', 'test-key');
      expect(result[0]).toEqual({ id: 'claude-instant', name: 'claude-instant' });
    });

    it('should send correct headers for Anthropic', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      });

      await fetchModels('anthropic', 'my-api-key');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'x-api-key': 'my-api-key',
            'anthropic-version': '2023-06-01',
          }),
        })
      );
    });

    it('should return empty array on API error', async () => {
      mockFetch.mockResolvedValue({ ok: false });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('anthropic', 'test-key');

      expect(result).toEqual([]);
      consoleSpy.mockRestore();
    });

    it('should return empty array when data is undefined', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      const result = await fetchModels('anthropic', 'test-key');
      expect(result).toEqual([]);
    });
  });

  describe('OpenAI models', () => {
    it('should fetch and filter GPT models', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [
              { id: 'gpt-4o' },
              { id: 'gpt-4-turbo' },
              { id: 'whisper-1' },
              { id: 'dall-e-3' },
              { id: 'gpt-3.5-turbo' },
            ],
          }),
      });

      const result = await fetchModels('openai', 'test-key');

      expect(result).toHaveLength(3);
      // Should only include gpt models, sorted descending
      expect(result.map(m => m.id)).toEqual(['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo']);
    });

    it('should send Authorization header for OpenAI', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      });

      await fetchModels('openai', 'my-api-key');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: { Authorization: 'Bearer my-api-key' },
        })
      );
    });

    it('should handle OpenAI API errors', async () => {
      mockFetch.mockResolvedValue({ ok: false });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('openai', 'test-key');

      expect(result).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('Google AI models', () => {
    it('should fetch and filter Google models', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            models: [
              {
                name: 'models/gemini-pro',
                displayName: 'Gemini Pro',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-pro-vision',
                displayName: 'Gemini Pro Vision',
                supportedGenerationMethods: ['generateContent'],
              },
              { name: 'models/embedding-001', supportedGenerationMethods: ['embedContent'] },
            ],
          }),
      });

      const result = await fetchModels('google', 'test-key');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 'gemini-pro', name: 'Gemini Pro' });
    });

    it('should use model name when displayName is missing', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            models: [
              { name: 'models/gemini-2.0-flash', supportedGenerationMethods: ['generateContent'] },
            ],
          }),
      });

      const result = await fetchModels('google', 'test-key');
      expect(result[0]).toEqual({ id: 'gemini-2.0-flash', name: 'gemini-2.0-flash' });
    });

    it('should include API key in URL for Google', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ models: [] }),
      });

      await fetchModels('google', 'my-google-key');

      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('key=my-google-key'));
    });

    it('should handle Google API errors', async () => {
      mockFetch.mockResolvedValue({ ok: false });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('google', 'test-key');

      expect(result).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('OpenRouter models', () => {
    it('should fetch and parse OpenRouter models', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [
              { id: 'anthropic/claude-3-sonnet', name: 'Claude 3 Sonnet' },
              { id: 'openai/gpt-4o', name: 'GPT-4o' },
              { id: 'meta/llama-3-70b' },
            ],
          }),
      });

      const result = await fetchModels('openrouter', 'test-key');

      expect(result).toHaveLength(3);
      // Should use name if available, id otherwise
      expect(result.find(m => m.id === 'meta/llama-3-70b')?.name).toBe('meta/llama-3-70b');
    });

    it('should handle OpenRouter API errors', async () => {
      mockFetch.mockResolvedValue({ ok: false });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('openrouter', 'test-key');

      expect(result).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('Groq models', () => {
    it('should fetch and filter active Groq models', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [
              { id: 'llama-3-70b', active: true },
              { id: 'mixtral-8x7b', active: true },
              { id: 'deprecated-model', active: false },
              { id: 'another-model' }, // no active field = should be included
            ],
          }),
      });

      const result = await fetchModels('groq', 'test-key');

      expect(result).toHaveLength(3);
      expect(result.map(m => m.id)).not.toContain('deprecated-model');
    });

    it('should handle Groq API errors', async () => {
      mockFetch.mockResolvedValue({ ok: false });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('groq', 'test-key');

      expect(result).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('error handling', () => {
    it('should return empty array on network error', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = await fetchModels('anthropic', 'test-key');

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
