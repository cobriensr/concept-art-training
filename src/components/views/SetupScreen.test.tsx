import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SetupScreen } from './SetupScreen';

// Mock the API module
vi.mock('../../api', () => ({
  API_PROVIDERS: {
    anthropic: {
      name: 'Anthropic',
      docsUrl: 'https://console.anthropic.com/',
      keyPlaceholder: 'sk-ant-...',
    },
    openai: {
      name: 'OpenAI',
      docsUrl: 'https://platform.openai.com/',
      keyPlaceholder: 'sk-...',
    },
  },
  fetchModels: vi.fn(),
  callLLM: vi.fn(),
}));

import { callLLM, fetchModels } from '../../api';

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

describe('SetupScreen', () => {
  const mockOnConfigured = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    localStorageMock.clear();
  });

  it('should render the setup screen with title', () => {
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    expect(screen.getByText('🎨 Concept Art Trainer')).toBeInTheDocument();
    expect(screen.getByText(/Bring Your Own API Key/)).toBeInTheDocument();
  });

  it('should render provider selection buttons', () => {
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    expect(screen.getByText('Anthropic')).toBeInTheDocument();
    expect(screen.getByText('OpenAI')).toBeInTheDocument();
  });

  it('should allow changing provider', async () => {
    const user = userEvent.setup();
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const openaiButton = screen.getByText('OpenAI');
    await user.click(openaiButton);

    // OpenAI button should now be selected (has indigo border)
    expect(openaiButton.closest('button')).toHaveClass('border-indigo-500');
  });

  it('should show/hide API key when toggle clicked', async () => {
    const user = userEvent.setup();
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    expect(apiKeyInput).toHaveAttribute('type', 'password');

    const showButton = screen.getByText('Show');
    await user.click(showButton);

    expect(apiKeyInput).toHaveAttribute('type', 'text');
    expect(screen.getByText('Hide')).toBeInTheDocument();
  });

  it('should disable model input when no API key', () => {
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const modelInput = screen.getByPlaceholderText(/Enter API key first/);
    expect(modelInput).toBeDisabled();
  });

  it('should enable model input when API key entered', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([]);

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      const modelInput = screen.getByPlaceholderText(/Enter model ID/);
      expect(modelInput).not.toBeDisabled();
    });
  });

  it('should fetch and display models when API key entered', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ]);

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });
  });

  it('should allow manual model entry', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([{ id: 'claude-3-opus', name: 'Claude 3 Opus' }]);

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    // Click to enter manually
    const manualButton = screen.getByText(/Enter model ID manually/);
    await user.click(manualButton);

    // Should now show text input
    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    expect(modelInput).toBeInTheDocument();
  });

  it('should disable connect button without API key and model', () => {
    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const connectButton = screen.getByText('Connect & Start');
    expect(connectButton).toBeDisabled();
  });

  it('should test connection and save on success', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([]);
    vi.mocked(callLLM).mockResolvedValue('OK');

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    // Enter API key
    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    // Wait for model input to be enabled
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Enter model ID/)).not.toBeDisabled();
    });

    // Enter model
    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    await user.type(modelInput, 'claude-3-sonnet');

    // Click connect
    const connectButton = screen.getByText('Connect & Start');
    await user.click(connectButton);

    await waitFor(() => {
      expect(callLLM).toHaveBeenCalled();
      expect(mockOnConfigured).toHaveBeenCalled();
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'concept-trainer-api-config',
        expect.any(String)
      );
    });
  });

  it('should show error message on connection failure', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([]);
    vi.mocked(callLLM).mockRejectedValue(new Error('Invalid API key'));

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    // Enter API key
    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Enter model ID/)).not.toBeDisabled();
    });

    // Enter model
    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    await user.type(modelInput, 'claude-3-sonnet');

    // Click connect
    const connectButton = screen.getByText('Connect & Start');
    await user.click(connectButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid API key/)).toBeInTheDocument();
    });

    expect(mockOnConfigured).not.toHaveBeenCalled();
  });

  it('should show loading state while connecting', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([]);
    vi.mocked(callLLM).mockImplementation(() => new Promise(() => {})); // Never resolves

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Enter model ID/)).not.toBeDisabled();
    });

    const modelInput = screen.getByPlaceholderText(/Enter model ID/);
    await user.type(modelInput, 'claude-3-sonnet');

    const connectButton = screen.getByText('Connect & Start');
    await user.click(connectButton);

    expect(screen.getByText('Connecting...')).toBeInTheDocument();
  });

  it('should select model from dropdown', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchModels).mockResolvedValue([
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
    ]);

    render(<SetupScreen onConfigured={mockOnConfigured} />);

    const apiKeyInput = screen.getByPlaceholderText(/sk-ant/);
    await user.type(apiKeyInput, 'sk-ant-test-key-12345');

    await waitFor(() => {
      expect(screen.getByText('Claude 3 Opus')).toBeInTheDocument();
    });

    // Select a model from dropdown
    const select = screen.getByRole('combobox');
    await user.selectOptions(select, 'claude-3-sonnet');

    expect(select).toHaveValue('claude-3-sonnet');
  });
});
