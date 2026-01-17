import React, { useEffect, useState } from 'react';
import { API_PROVIDERS, callLLM, fetchModels } from '../../api';
import type { ApiConfig, Model, ProviderId, TestStatus } from '../../types';
import { Button } from '../ui';

interface SetupScreenProps {
  onConfigured: (config: ApiConfig) => void;
}

/**
 * Initial setup screen for API configuration
 */
export function SetupScreen({ onConfigured }: SetupScreenProps): React.JSX.Element {
  const [config, setConfig] = useState<ApiConfig>({
    provider: 'anthropic',
    model: '',
    apiKey: '',
  });
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus | null>(null);
  const [testing, setTesting] = useState(false);
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [customModel, setCustomModel] = useState('');

  const provider = API_PROVIDERS[config.provider];

  // Fetch models when API key changes
  useEffect(() => {
    const loadModels = async (): Promise<void> => {
      if (!config.apiKey || config.apiKey.length < 10) {
        setModels([]);
        return;
      }

      setLoadingModels(true);
      const fetchedModels = await fetchModels(config.provider, config.apiKey);
      setModels(fetchedModels);
      setLoadingModels(false);

      // Auto-select first model if none selected
      // Using functional update to check prev.model instead of config.model
      // This avoids needing config.model in the dependency array
      if (fetchedModels.length > 0) {
        setConfig(prev => {
          if (!prev.model) {
            const firstModel = fetchedModels[0];
            return firstModel ? { ...prev, model: firstModel.id } : prev;
          }
          return prev;
        });
      }
    };

    const debounce = setTimeout(() => void loadModels(), 500);
    return () => clearTimeout(debounce);
  }, [config.apiKey, config.provider]);

  const handleProviderChange = (newProvider: ProviderId): void => {
    setConfig(prev => ({
      ...prev,
      provider: newProvider,
      model: '',
      apiKey: '',
    }));
    setModels([]);
    setCustomModel('');
  };

  const testAndSave = async (): Promise<void> => {
    setTesting(true);
    setTestStatus(null);

    const finalConfig: ApiConfig = {
      ...config,
      model: customModel || config.model,
    };

    try {
      await callLLM(finalConfig, 'Respond with just "OK"', 'Test');
      localStorage.setItem('concept-trainer-api-config', JSON.stringify(finalConfig));
      onConfigured(finalConfig);
    } catch (err) {
      setTestStatus({
        success: false,
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }

    setTesting(false);
  };

  const currentModel = customModel || config.model;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">🎨 Concept Art Trainer</h1>
          <p className="text-gray-600">
            Practice breaking down client briefs with AI-generated prompts
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800">
          <strong>Bring Your Own API Key</strong>
          <p className="mt-1">
            This tool requires an AI API key to generate briefs and simulate client interactions.
            Your key is stored locally in your browser and never sent anywhere except directly to
            your chosen provider.
          </p>
        </div>

        <div className="space-y-4">
          {/* Provider Selection */}
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1">Choose Provider</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(API_PROVIDERS) as Array<[ProviderId, typeof provider]>).map(
                ([key, p]) => (
                  <button
                    key={key}
                    onClick={() => handleProviderChange(key)}
                    className={`p-3 text-left rounded-lg border-2 transition-colors ${
                      config.provider === key
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium text-gray-800">{p.name}</div>
                  </button>
                )
              )}
            </div>
          </div>

          {/* API Key */}
          <div>
            <label htmlFor="setup-api-key" className="block text-sm font-medium text-gray-700 mb-1">
              API Key
              <a
                href={provider.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-indigo-600 hover:text-indigo-800 text-xs"
              >
                Get one from {provider.name} →
              </a>
            </label>
            <div className="relative">
              <input
                id="setup-api-key"
                type={showKey ? 'text' : 'password'}
                value={config.apiKey}
                onChange={e => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                placeholder={provider.keyPlaceholder}
                className="w-full px-3 py-2 pr-20 border rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Model Selection */}
          <div>
            <label htmlFor="setup-model" className="block text-sm font-medium text-gray-700 mb-1">
              Model
              {loadingModels && (
                <span className="ml-2 text-xs text-gray-400">Loading available models...</span>
              )}
            </label>
            {models.length > 0 ? (
              <>
                <select
                  id="setup-model"
                  value={config.model}
                  onChange={e => setConfig(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select a model...</option>
                  {models.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setModels([])}
                  className="mt-1 text-xs text-indigo-600 hover:text-indigo-800"
                >
                  Enter model ID manually instead
                </button>
              </>
            ) : (
              <input
                id="setup-model"
                type="text"
                value={customModel}
                onChange={e => {
                  setCustomModel(e.target.value);
                  setConfig(prev => ({ ...prev, model: e.target.value }));
                }}
                placeholder={
                  config.apiKey
                    ? loadingModels
                      ? 'Loading...'
                      : 'Enter model ID (e.g., gpt-4o, claude-sonnet-4-20250514)'
                    : 'Enter API key first to load models...'
                }
                disabled={!config.apiKey}
                className="w-full px-3 py-2 border rounded-lg text-sm font-mono disabled:bg-gray-50 focus:ring-2 focus:ring-indigo-500"
              />
            )}
          </div>

          {testStatus && !testStatus.success && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              ✗ {testStatus.message}
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => void testAndSave()}
            disabled={!config.apiKey || !currentModel}
            loading={testing}
          >
            {testing ? 'Connecting...' : 'Connect & Start'}
          </Button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          You can change these settings anytime from the app menu
        </p>
      </div>
    </div>
  );
}

export default SetupScreen;
