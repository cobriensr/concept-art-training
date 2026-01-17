import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { callLLM } from './llm';
import type { ApiConfig } from '../types';

describe('callLLM', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const baseConfig: ApiConfig = {
    provider: 'anthropic',
    model: 'claude-3-sonnet',
    apiKey: 'test-key',
  };

  describe('validation', () => {
    it('should throw error for invalid provider', async () => {
      const config = { ...baseConfig, provider: 'invalid' as ApiConfig['provider'] };
      await expect(callLLM(config, 'system', 'user')).rejects.toThrow('Invalid provider');
    });

    it('should throw error when API key is missing', async () => {
      const config = { ...baseConfig, apiKey: '' };
      await expect(callLLM(config, 'system', 'user')).rejects.toThrow('API key required');
    });

    it('should throw error when model is missing', async () => {
      const config = { ...baseConfig, model: '' };
      await expect(callLLM(config, 'system', 'user')).rejects.toThrow('Model required');
    });
  });

  describe('Anthropic provider', () => {
    it('should call Anthropic API with correct headers', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [{ text: 'Response' }] }),
      });

      await callLLM(baseConfig, 'system prompt', 'user message');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.anthropic.com/v1/messages',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'x-api-key': 'test-key',
            'anthropic-version': '2023-06-01',
          }),
        })
      );
    });

    it('should return response text from Anthropic', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [{ text: 'Hello from Claude' }] }),
      });

      const result = await callLLM(baseConfig, 'system', 'user');
      expect(result).toBe('Hello from Claude');
    });

    it('should handle Anthropic API errors', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: { message: 'Rate limit exceeded' } }),
      });

      await expect(callLLM(baseConfig, 'system', 'user')).rejects.toThrow('Rate limit exceeded');
    });

    it('should include conversation history in Anthropic request', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [{ text: 'Response' }] }),
      });

      const history = [
        { role: 'user' as const, content: 'Previous question' },
        { role: 'assistant' as const, content: 'Previous answer' },
      ];

      await callLLM(baseConfig, 'system', 'new question', history);

      const calls = mockFetch.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const firstCall = calls[0] as [string, { body: string }];
      const body = JSON.parse(firstCall[1].body) as {
        messages: Array<{ role: string; content: string }>;
      };
      expect(body.messages).toHaveLength(3);
      expect(body.messages[0]).toEqual({ role: 'user', content: 'Previous question' });
    });

    it('should return empty string when content is empty', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ content: [] }),
      });

      const result = await callLLM(baseConfig, 'system', 'user');
      expect(result).toBe('');
    });
  });

  describe('OpenAI provider', () => {
    const openaiConfig: ApiConfig = {
      provider: 'openai',
      model: 'gpt-4o',
      apiKey: 'test-key',
    };

    it('should call OpenAI API with correct headers', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ choices: [{ message: { content: 'Response' } }] }),
      });

      await callLLM(openaiConfig, 'system prompt', 'user message');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-key',
          }),
        })
      );
    });

    it('should return response text from OpenAI', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ choices: [{ message: { content: 'Hello from GPT' } }] }),
      });

      const result = await callLLM(openaiConfig, 'system', 'user');
      expect(result).toBe('Hello from GPT');
    });

    it('should handle OpenAI API errors', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: { message: 'Invalid API key' } }),
      });

      await expect(callLLM(openaiConfig, 'system', 'user')).rejects.toThrow('Invalid API key');
    });
  });

  describe('OpenRouter provider', () => {
    const openrouterConfig: ApiConfig = {
      provider: 'openrouter',
      model: 'anthropic/claude-3-sonnet',
      apiKey: 'test-key',
    };

    it('should include OpenRouter specific headers', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ choices: [{ message: { content: 'Response' } }] }),
      });

      await callLLM(openrouterConfig, 'system', 'user');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://openrouter.ai/api/v1/chat/completions',
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Title': 'Concept Art Trainer',
          }),
        })
      );
    });
  });

  describe('Groq provider', () => {
    const groqConfig: ApiConfig = {
      provider: 'groq',
      model: 'llama-3-70b',
      apiKey: 'test-key',
    };

    it('should call Groq API', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ choices: [{ message: { content: 'Response' } }] }),
      });

      const result = await callLLM(groqConfig, 'system', 'user');
      expect(result).toBe('Response');
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.groq.com/openai/v1/chat/completions',
        expect.any(Object)
      );
    });
  });

  describe('Google provider', () => {
    const googleConfig: ApiConfig = {
      provider: 'google',
      model: 'gemini-pro',
      apiKey: 'test-key',
    };

    it('should call Google AI API with correct endpoint', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            candidates: [{ content: { parts: [{ text: 'Response' }] } }],
          }),
      });

      await callLLM(googleConfig, 'system', 'user');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('gemini-pro'),
        expect.any(Object)
      );
    });

    it('should return response text from Google', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            candidates: [{ content: { parts: [{ text: 'Hello from Gemini' }] } }],
          }),
      });

      const result = await callLLM(googleConfig, 'system', 'user');
      expect(result).toBe('Hello from Gemini');
    });

    it('should handle Google API errors', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: { message: 'Quota exceeded' } }),
      });

      await expect(callLLM(googleConfig, 'system', 'user')).rejects.toThrow('Quota exceeded');
    });

    it('should convert conversation history for Google format', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            candidates: [{ content: { parts: [{ text: 'Response' }] } }],
          }),
      });

      const history = [
        { role: 'user' as const, content: 'Hi' },
        { role: 'assistant' as const, content: 'Hello!' },
      ];

      await callLLM(googleConfig, 'system', 'New message', history);

      const calls = mockFetch.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const firstCall = calls[0] as [string, { body: string }];
      const body = JSON.parse(firstCall[1].body) as { contents: Array<{ role: string }> };
      // Assistant role should be converted to 'model' for Google
      expect(body.contents.length).toBeGreaterThan(1);
      // Use non-null assertion since we verified length above
      expect(body.contents[1]!.role).toBe('model');
    });
  });

  describe('error handling', () => {
    it('should throw and log errors', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(callLLM(baseConfig, 'system', 'user')).rejects.toThrow('Network error');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });
});
