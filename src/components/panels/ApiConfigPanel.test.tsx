import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiConfig } from '../../types';
import { ApiConfigPanel } from './ApiConfigPanel';

// Get references to mocked functions
const mockFetchModels = vi.fn();
const mockCallLLM = vi.fn();

// Mock the API module
vi.mock('../../api', () => ({
  API_PROVIDERS: {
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
  },
  fetchModels: (...args: unknown[]) => mockFetchModels(...args),
  callLLM: (...args: unknown[]) => mockCallLLM(...args),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    clear: () => {
      store = {};
    },
  };
})();

describe('ApiConfigPanel', () => {
  const mockConfig: ApiConfig = {
    provider: 'anthropic',
    model: 'claude-sonnet-4-20250514',
    apiKey: 'sk-ant-test-key',
  };

  const defaultProps = {
    config: mockConfig,
    setConfig: vi.fn(),
    isOpen: true,
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchModels.mockResolvedValue([]);
    mockCallLLM.mockResolvedValue('OK');
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });
    localStorageMock.clear();
  });

  it('should not render when closed', () => {
    render(<ApiConfigPanel {...defaultProps} isOpen={false} />);
    expect(screen.queryByText('API Configuration')).not.toBeInTheDocument();
  });

  it('should render when open', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText(/API Configuration/)).toBeInTheDocument();
  });

  it('should show security notice', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText(/Your API key is stored locally/)).toBeInTheDocument();
  });

  it('should render provider selector', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('Provider')).toBeInTheDocument();
    const select = screen.getByLabelText('Provider');
    expect(select).toBeInTheDocument();
  });

  it('should render API key input', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('API Key')).toBeInTheDocument();
  });

  it('should show/hide API key', async () => {
    const user = userEvent.setup();
    render(<ApiConfigPanel {...defaultProps} />);

    const keyInput = screen.getByPlaceholderText('sk-ant-...');
    expect(keyInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByText('Show'));
    expect(keyInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByText('Hide'));
    expect(keyInput).toHaveAttribute('type', 'password');
  });

  it('should render model input/selector', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('Model')).toBeInTheDocument();
  });

  it('should render test connection button', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('Test Connection')).toBeInTheDocument();
  });

  it('should render save button', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('Save Configuration')).toBeInTheDocument();
  });

  it('should render cancel button', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('should call onClose when cancel clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<ApiConfigPanel {...defaultProps} onClose={onClose} />);

    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should have link to get API key', () => {
    render(<ApiConfigPanel {...defaultProps} />);
    const link = screen.getByText('Get one →');
    expect(link).toHaveAttribute('href', 'https://console.anthropic.com/settings/keys');
  });

  it('should disable save when no API key', () => {
    const configWithoutKey: ApiConfig = {
      ...mockConfig,
      apiKey: '',
    };
    render(<ApiConfigPanel {...defaultProps} config={configWithoutKey} />);

    expect(screen.getByText('Save Configuration')).toBeDisabled();
  });

  it('should disable save when no model', () => {
    const configWithoutModel: ApiConfig = {
      ...mockConfig,
      model: '',
    };
    render(<ApiConfigPanel {...defaultProps} config={configWithoutModel} />);

    expect(screen.getByText('Save Configuration')).toBeDisabled();
  });

  it('should change provider', async () => {
    const user = userEvent.setup();
    render(<ApiConfigPanel {...defaultProps} />);

    const select = screen.getByLabelText('Provider');
    await user.selectOptions(select, 'openai');

    // Placeholder should change
    expect(screen.getByPlaceholderText('sk-...')).toBeInTheDocument();
  });

  it('should update API key input', async () => {
    const user = userEvent.setup();
    render(<ApiConfigPanel {...defaultProps} />);

    const keyInput = screen.getByPlaceholderText('sk-ant-...');
    await user.clear(keyInput);
    await user.type(keyInput, 'new-api-key');

    expect(keyInput).toHaveValue('new-api-key');
  });

  // ==================== Model Fetching Tests ====================

  it('should fetch models when API key is long enough', async () => {
    const mockModels = [
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} />);

    // Wait for debounced fetch
    await waitFor(
      () => {
        expect(mockFetchModels).toHaveBeenCalledWith('anthropic', 'sk-ant-test-key');
      },
      { timeout: 1000 }
    );
  });

  it('should display model dropdown when models are fetched', async () => {
    const mockModels = [
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    expect(screen.getByText('Claude 3 Sonnet')).toBeInTheDocument();
  });

  it('should allow selecting a model from dropdown', async () => {
    const user = userEvent.setup();
    const mockModels = [
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    const modelSelect = screen.getByLabelText('Model');
    await user.selectOptions(modelSelect, 'claude-3-sonnet');

    expect(modelSelect).toHaveValue('claude-3-sonnet');
  });

  it('should allow switching to manual model entry', async () => {
    const user = userEvent.setup();
    const mockModels = [{ id: 'claude-3-opus', name: 'Claude 3 Opus' }];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    // Click to enter manually
    await user.click(screen.getByText('Enter model ID manually instead'));

    // Should now show text input instead of dropdown
    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    expect(modelInput).toBeInTheDocument();
  });

  it('should auto-select first model when none selected', async () => {
    const configNoModel: ApiConfig = {
      provider: 'anthropic',
      model: '',
      apiKey: 'sk-ant-test-key-12345',
    };
    const mockModels = [
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} config={configNoModel} />);

    await waitFor(() => {
      const modelSelect = screen.getByLabelText('Model');
      expect(modelSelect).toHaveValue('claude-3-opus');
    });
  });

  it('should not fetch models when API key is too short', async () => {
    vi.useFakeTimers();

    const configShortKey: ApiConfig = {
      provider: 'anthropic',
      model: 'claude-3',
      apiKey: 'short',
    };

    render(<ApiConfigPanel {...defaultProps} config={configShortKey} />);

    // Advance past the debounce timeout, wrapped in act to handle state updates
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(mockFetchModels).not.toHaveBeenCalled();

    vi.useRealTimers();
  });

  it('should clear models when provider changes', async () => {
    const user = userEvent.setup();
    const mockModels = [{ id: 'claude-3-opus', name: 'Claude 3 Opus' }];
    mockFetchModels.mockResolvedValue(mockModels);

    render(<ApiConfigPanel {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    // Change provider
    const select = screen.getByLabelText('Provider');
    await user.selectOptions(select, 'openai');

    // Models should be cleared, showing manual input
    await waitFor(() => {
      expect(screen.queryByText('Claude 3 Opus')).not.toBeInTheDocument();
    });
  });

  it('should show loading models indicator', async () => {
    // Make fetchModels take some time
    mockFetchModels.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve([]), 100))
    );

    render(<ApiConfigPanel {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Loading models...')).toBeInTheDocument();
    });
  });

  // ==================== Test Connection Tests ====================

  it('should test connection successfully', async () => {
    const user = userEvent.setup();
    mockCallLLM.mockResolvedValue('OK');

    render(<ApiConfigPanel {...defaultProps} />);

    await user.click(screen.getByText('Test Connection'));

    await waitFor(() => {
      expect(screen.getByText(/Connection successful!/)).toBeInTheDocument();
    });

    expect(mockCallLLM).toHaveBeenCalled();
  });

  it('should show error on connection failure', async () => {
    const user = userEvent.setup();
    mockCallLLM.mockRejectedValue(new Error('Invalid API key'));

    render(<ApiConfigPanel {...defaultProps} />);

    await user.click(screen.getByText('Test Connection'));

    await waitFor(() => {
      expect(screen.getByText(/Invalid API key/)).toBeInTheDocument();
    });
  });

  it('should show unknown error for non-Error exceptions', async () => {
    const user = userEvent.setup();
    mockCallLLM.mockRejectedValue('String error');

    render(<ApiConfigPanel {...defaultProps} />);

    await user.click(screen.getByText('Test Connection'));

    await waitFor(() => {
      expect(screen.getByText(/Unknown error/)).toBeInTheDocument();
    });
  });

  it('should disable test connection when no API key', () => {
    const configWithoutKey: ApiConfig = {
      ...mockConfig,
      apiKey: '',
    };
    render(<ApiConfigPanel {...defaultProps} config={configWithoutKey} />);

    expect(screen.getByText('Test Connection')).toBeDisabled();
  });

  it('should disable test connection when no model', () => {
    const configWithoutModel: ApiConfig = {
      ...mockConfig,
      model: '',
    };
    render(<ApiConfigPanel {...defaultProps} config={configWithoutModel} />);

    expect(screen.getByText('Test Connection')).toBeDisabled();
  });

  it('should show loading state while testing', async () => {
    const user = userEvent.setup();
    // Make callLLM take some time
    mockCallLLM.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve('OK'), 100))
    );

    render(<ApiConfigPanel {...defaultProps} />);

    await user.click(screen.getByText('Test Connection'));

    // Should show testing state
    expect(screen.getByText('Testing...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Connection successful!/)).toBeInTheDocument();
    });
  });

  // ==================== Save Configuration Tests ====================

  it('should save configuration and close', async () => {
    const user = userEvent.setup();
    const setConfig = vi.fn();
    const onClose = vi.fn();

    render(<ApiConfigPanel {...defaultProps} setConfig={setConfig} onClose={onClose} />);

    await user.click(screen.getByText('Save Configuration'));

    expect(setConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: 'anthropic',
        apiKey: 'sk-ant-test-key',
      })
    );
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'concept-trainer-api-config',
      expect.any(String)
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('should save with custom model when entered manually', async () => {
    const user = userEvent.setup();
    const setConfig = vi.fn();
    const configNoModel: ApiConfig = {
      provider: 'anthropic',
      model: '',
      apiKey: 'sk-ant-test-key-12345',
    };

    render(<ApiConfigPanel {...defaultProps} config={configNoModel} setConfig={setConfig} />);

    // Enter custom model
    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    await user.type(modelInput, 'custom-model-id');

    await user.click(screen.getByText('Save Configuration'));

    expect(setConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'custom-model-id',
      })
    );
  });
});
