import React, { useEffect, useState } from 'react';
import { API_PROVIDERS, callLLM, fetchModels } from '../../api';
import type { ApiConfig, Model, ProviderId, TestStatus } from '../../types';
import { Button, Modal } from '../ui';

interface ApiConfigPanelProps {
  config: ApiConfig;
  setConfig: (config: ApiConfig) => void;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * API Configuration panel for managing provider settings
 */
export function ApiConfigPanel({
  config,
  setConfig,
  isOpen,
  onClose,
}: ApiConfigPanelProps): React.JSX.Element {
  const [localConfig, setLocalConfig] = useState<ApiConfig>(config);
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus | null>(null);
  const [testing, setTesting] = useState(false);
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [customModel, setCustomModel] = useState('');

  // Reset state when panel opens
  useEffect(() => {
    setLocalConfig(config);
    setModels([]);
    setCustomModel('');
    setTestStatus(null);
  }, [config, isOpen]);

  // Fetch models when API key changes
  useEffect(() => {
    const loadModels = async (): Promise<void> => {
      if (!localConfig.apiKey || localConfig.apiKey.length < 10) {
        setModels([]);
        return;
      }

      setLoadingModels(true);
      const fetchedModels = await fetchModels(localConfig.provider, localConfig.apiKey);
      setModels(fetchedModels);
      setLoadingModels(false);

      // Auto-select first model if none selected
      // Using functional update to check prev.model instead of localConfig.model
      // This avoids needing localConfig.model in the dependency array
      if (fetchedModels.length > 0) {
        setLocalConfig(prev => {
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
  }, [localConfig.apiKey, localConfig.provider]);

  const provider = API_PROVIDERS[localConfig.provider];

  const testConnection = async (): Promise<void> => {
    setTesting(true);
    setTestStatus(null);

    try {
      await callLLM(localConfig, 'Respond with just "OK"', 'Test');
      setTestStatus({ success: true, message: 'Connection successful!' });
    } catch (err) {
      setTestStatus({
        success: false,
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }

    setTesting(false);
  };

  const saveConfig = (): void => {
    const finalConfig: ApiConfig = {
      ...localConfig,
      model: customModel || localConfig.model,
    };
    setConfig(finalConfig);
    localStorage.setItem('concept-trainer-api-config', JSON.stringify(finalConfig));
    onClose();
  };

  const handleProviderChange = (newProvider: ProviderId): void => {
    setLocalConfig(prev => ({
      ...prev,
      provider: newProvider,
      model: '',
    }));
    setModels([]);
    setCustomModel('');
  };

  const footer = (
    <>
      <Button variant="ghost" onClick={onClose}>
        Cancel
      </Button>
      <Button
        variant="primary"
        onClick={saveConfig}
        disabled={!localConfig.apiKey || !localConfig.model}
      >
        Save Configuration
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="⚙️ API Configuration" size="lg" footer={footer}>
      <div className="p-4 space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          <strong>🔒 Your API key is stored locally</strong> in your browser only. It's never sent
          to any server except the AI provider you select.
        </div>

        {/* Provider Selection */}
        <div>
          <label htmlFor="provider-select" className="block text-sm font-medium text-gray-700 mb-1">
            Provider
          </label>
          <select
            id="provider-select"
            value={localConfig.provider}
            onChange={e => handleProviderChange(e.target.value as ProviderId)}
            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
          >
            {(Object.entries(API_PROVIDERS) as Array<[ProviderId, typeof provider]>).map(
              ([key, p]) => (
                <option key={key} value={key}>
                  {p.name}
                </option>
              )
            )}
          </select>
        </div>

        {/* API Key */}
        <div>
          <label htmlFor="api-key-input" className="block text-sm font-medium text-gray-700 mb-1">
            API Key
            <a
              href={provider.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-indigo-600 hover:text-indigo-800 text-xs"
            >
              Get one →
            </a>
          </label>
          <div className="relative">
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              value={localConfig.apiKey}
              onChange={e => setLocalConfig(prev => ({ ...prev, apiKey: e.target.value }))}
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
          <label htmlFor="model-select" className="block text-sm font-medium text-gray-700 mb-1">
            Model
            {loadingModels && <span className="ml-2 text-xs text-gray-400">Loading models...</span>}
          </label>
          {models.length > 0 ? (
            <>
              <select
                id="model-select"
                value={localConfig.model}
                onChange={e => setLocalConfig(prev => ({ ...prev, model: e.target.value }))}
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
              id="model-select"
              type="text"
              value={customModel || localConfig.model}
              onChange={e => {
                setCustomModel(e.target.value);
                setLocalConfig(prev => ({ ...prev, model: e.target.value }));
              }}
              placeholder={
                loadingModels
                  ? 'Loading...'
                  : 'Enter model ID (e.g., gpt-4o, claude-sonnet-4-20250514)'
              }
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500"
            />
          )}
        </div>

        {/* Test Connection */}
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => void testConnection()}
            disabled={!localConfig.apiKey || !localConfig.model}
            loading={testing}
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </Button>
          {testStatus && (
            <span className={`text-sm ${testStatus.success ? 'text-green-600' : 'text-red-600'}`}>
              {testStatus.success ? '✓' : '✗'} {testStatus.message}
            </span>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ApiConfigPanel;
