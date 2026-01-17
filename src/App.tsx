import React, { useEffect, useState } from 'react';

// Components
import {
  ApiConfigPanel,
  Dashboard,
  Generator,
  GlossaryPanel,
  History,
  Navigation,
  SetupScreen,
  Workspace,
} from './components';
import { LoadingOverlay } from './components/ui/Loadingoverlay';
import { ToastContainer } from './components/ui/Toast';
import { ThemeProvider } from './contexts/ThemeProvider';
import { useTheme } from './hooks/Usetheme';
import { useToasts } from './hooks/useToasts';

// API
import { callLLM } from './api';

// Data
import { CLIENT_PERSONALITIES, getConditionalFields } from './data';
import { generateClientName, generateCompanyName, getRandomPersonality } from './data/clients';

// Utils
import { INITIAL_FORM_DATA, randomizeFormData } from './utils/Formdata';
import { decodeShareData, generateId } from './utils/helpers';

// Hooks
import { useLocalStorage } from './hooks';

// Types
import type {
  AiComparisonData,
  ApiConfig,
  BreakdownData,
  Brief,
  ChatMessage,
  FormData,
  ResearchSuggestions,
  ViewType,
} from './types';

// Loading state type for detailed status messages
interface LoadingState {
  isLoading: boolean;
  message: string;
  submessage?: string;
}

/**
 * Inner application component with theme support
 */
function AppContent(): React.JSX.Element {
  const { isDark } = useTheme();

  // API Configuration
  const [apiConfig, setApiConfig] = useLocalStorage<ApiConfig | null>(
    'concept-trainer-api-config',
    null
  );
  const [showApiConfig, setShowApiConfig] = useState(false);

  // Navigation
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [showGlossary, setShowGlossary] = useState(false);

  // Briefs
  const [savedBriefs, setSavedBriefs] = useLocalStorage<Brief[]>('concept-trainer-briefs', []);
  const [activeBrief, setActiveBrief] = useState<Brief | null>(null);

  // Generator state
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [error, setError] = useState<string | null>(null);

  // Loading state with detailed messages
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    message: '',
    submessage: '',
  });

  // Toast notifications
  const { toasts, addToast, removeToast } = useToasts();

  // Workspace state
  const [breakdown, setBreakdown] = useState<BreakdownData>({});
  const [qaMessages, setQaMessages] = useState<ChatMessage[]>([]);
  const [qaInput, setQaInput] = useState('');
  const [isQaLoading, setIsQaLoading] = useState(false);
  const [researchSuggestions, setResearchSuggestions] = useState<ResearchSuggestions | null>(null);
  const [aiComparison, setAiComparison] = useState<AiComparisonData | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Helper to set loading state
  const startLoading = (message: string, submessage?: string): void => {
    setLoadingState({ isLoading: true, message, submessage });
  };

  const stopLoading = (): void => {
    setLoadingState({ isLoading: false, message: '', submessage: '' });
  };

  // Check for shared brief in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(globalThis.location.search);
    const sharedBrief = params.get('brief');
    if (sharedBrief && apiConfig) {
      const data = decodeShareData<Partial<Brief>>(sharedBrief);
      if (data) {
        const newBrief: Brief = {
          id: generateId(),
          content: data.content ?? '',
          clientName: data.clientName ?? '',
          companyName: data.companyName ?? '',
          parameters: data.parameters ?? INITIAL_FORM_DATA,
          personality: data.personality ?? CLIENT_PERSONALITIES[0]!,
          createdAt: new Date().toISOString(),
          breakdown: {},
          qaHistory: [],
          submitted: false,
        };
        setActiveBrief(newBrief);
        setCurrentView('workspace');
        globalThis.history.replaceState({}, '', globalThis.location.pathname);
        addToast('info', 'Shared brief loaded successfully');
      }
    }
  }, [apiConfig, addToast]);

  // Show setup screen if no API config
  if (!apiConfig) {
    return <SetupScreen onConfigured={setApiConfig} />;
  }

  // ============================================
  // BRIEF GENERATION
  // ============================================

  const generateBrief = async (): Promise<void> => {
    startLoading('Generating Brief', 'Creating your unique client scenario...');
    setError(null);

    const clientName = generateClientName();
    const companyName = generateCompanyName();
    const personality = getRandomPersonality();

    const conditionalFields = getConditionalFields(formData.designType);
    const conditionalContext = conditionalFields
      .map((field, index) => {
        const key = `conditionalField${index + 1}` as keyof FormData;
        const value = formData[key];
        return value ? `${field.label}: ${value}` : null;
      })
      .filter(Boolean)
      .join('\n');

    const systemPrompt = `You are a simulation engine for generating realistic concept art client briefs. Create briefs that feel authentic to real industry work.

Write from the perspective of "${clientName}" at "${companyName}".
Client personality: ${personality.name} - ${personality.desc}

DIFFICULTY RULES:
- EASY: 250-350 words. Specific visual references, clear mood direction, design elements, color palette hints, IP/inspiration references, world context.
- MEDIUM: 120-180 words. Some specifics but room for interpretation. General feel and key requirements.
- HARD: 50-100 words. Minimal detail, broad strokes. Sometimes contradictory or unclear.

Make it feel REAL with casual professional tone, timeline/budget mentions, occasional typos at harder difficulties, team references.

DO NOT include meta-commentary. Output only the email/message.

PARAMETERS (weave in naturally):
Design Type: ${formData.designType}
${conditionalContext}
Genre: ${formData.genre}
Project Type: ${formData.projectType}
Tone/Mood: ${formData.tone}
Art Style: ${formData.artStyle}
Target Audience: ${formData.targetAudience}
Asset Priority: ${formData.assetPriority}
Deliverable Type: ${formData.deliverableType}
Technical Context: ${formData.technicalContext}
${formData.era ? `Era/Time Period: ${formData.era}` : ''}
${formData.culture ? `Cultural Inspiration: ${formData.culture}` : ''}
${formData.twist ? `Special Element/Twist: ${formData.twist}` : ''}

Difficulty: ${formData.difficulty}`;

    try {
      setLoadingState(prev => ({ ...prev, submessage: 'Contacting AI provider...' }));

      const content = await callLLM(
        apiConfig,
        systemPrompt,
        'Generate the concept art brief now. Output only the brief itself.'
      );

      const newBrief: Brief = {
        id: generateId(),
        content,
        clientName,
        companyName,
        personality,
        parameters: { ...formData },
        createdAt: new Date().toISOString(),
        breakdown: {},
        qaHistory: [],
        submitted: false,
      };

      // Reset workspace state
      setActiveBrief(newBrief);
      setBreakdown({});
      setQaMessages([]);
      setResearchSuggestions(null);
      setAiComparison(null);
      setHasSubmitted(false);
      setCurrentView('workspace');

      // Save to history
      const updatedBriefs = [newBrief, ...savedBriefs].slice(0, 50);
      setSavedBriefs(updatedBriefs);

      addToast('success', `Brief created! Client: ${clientName} (${personality.name})`);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to generate brief. Please try again.';
      setError(errorMessage);
      addToast('error', errorMessage);
    }

    stopLoading();
  };

  // ============================================
  // CLIENT Q&A
  // ============================================

  const handleQaSubmit = async (): Promise<void> => {
    if (!qaInput.trim() || !activeBrief) return;

    const userMessage = qaInput.trim();
    setQaMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setQaInput('');
    setIsQaLoading(true);

    const systemPrompt = `You are "${activeBrief.clientName}" from "${activeBrief.companyName}", responding to a concept artist's clarifying questions.

Your personality: ${activeBrief.personality.name} - ${activeBrief.personality.desc}

The original brief:
${activeBrief.content}

Hidden parameters (reveal appropriate details based on questions, stay in character):
${JSON.stringify(activeBrief.parameters, null, 2)}

PERSONALITY GUIDELINES:
- "The Collaborator": Helpful, specific details, share references
- "The Visionary": Abstract, metaphors, "it should feel like..."
- "The Busy Executive": Short responses, "Yes" or "Sure", miss the point sometimes
- "The Committee": Contradict yourself, mention what different people want
- "The Reference Hoarder": Answer with game/movie references

Stay in character. Be realistic. Keep responses concise (1-3 paragraphs).`;

    try {
      const response = await callLLM(apiConfig, systemPrompt, userMessage, qaMessages);
      setQaMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      console.error('QA error:', err);
      setQaMessages(prev => [
        ...prev,
        { role: 'assistant', content: '[Error getting response. Please try again.]' },
      ]);
      addToast('error', 'Failed to get client response');
    }

    setIsQaLoading(false);
  };

  // ============================================
  // RESEARCH & COMPARISON
  // ============================================

  const generateResearchSuggestions = async (): Promise<void> => {
    if (!activeBrief || researchSuggestions) return;

    startLoading('Generating Research Ideas', 'Analyzing your brief for research opportunities...');

    const systemPrompt = `Based on a concept art brief, generate research suggestions. Return a JSON object:
- historical: Array of historical/cultural research topics
- visual: Array of visual reference suggestions
- technical: Array of technical/functional research needs
- inspiration: Array of existing media to study

Be specific and actionable. Return ONLY valid JSON, no markdown.`;

    try {
      const response = await callLLM(
        apiConfig,
        systemPrompt,
        `Brief:\n${activeBrief.content}\n\nParameters:\n${JSON.stringify(activeBrief.parameters)}`
      );
      const parsed = JSON.parse(
        response.replaceAll(/```json|```/g, '').trim()
      ) as ResearchSuggestions;
      setResearchSuggestions(parsed);
      addToast('success', 'Research suggestions generated!');
    } catch (err) {
      console.error('Research suggestions error:', err);
      addToast('error', 'Failed to generate research suggestions');
    }

    stopLoading();
  };

  const generateAiComparison = async (): Promise<void> => {
    if (!activeBrief || aiComparison) return;

    startLoading('Analyzing Breakdown', 'Comparing your work with AI suggestions...');

    const systemPrompt = `You are an expert concept art mentor. Given a client brief, generate an ideal breakdown.

Return a JSON object where keys are category IDs and values are arrays of questions/notes:
- silhouette, color, materials, function, context, emotion, technical, research, questions

Each array should have 3-6 specific, actionable items.
Return ONLY valid JSON.`;

    try {
      const response = await callLLM(apiConfig, systemPrompt, `Brief:\n${activeBrief.content}`);
      const parsed = JSON.parse(response.replaceAll(/```json|```/g, '').trim()) as AiComparisonData;
      setAiComparison(parsed);
      addToast('success', 'AI comparison ready!');
    } catch (err) {
      console.error('AI comparison error:', err);
      addToast('error', 'Failed to generate AI comparison');
    }

    stopLoading();
  };

  // ============================================
  // BRIEF MANAGEMENT
  // ============================================

  const submitBreakdown = async (): Promise<void> => {
    setHasSubmitted(true);
    await generateAiComparison();

    if (activeBrief) {
      const updated: Brief = { ...activeBrief, breakdown, qaHistory: qaMessages, submitted: true };
      setActiveBrief(updated);
      const updatedBriefs = savedBriefs.map(b => (b.id === updated.id ? updated : b));
      setSavedBriefs(updatedBriefs);
      addToast('success', 'Breakdown submitted! Review the AI comparison.');
    }
  };

  const loadBrief = (brief: Brief): void => {
    setActiveBrief(brief);
    setBreakdown(brief.breakdown ?? {});
    setQaMessages(brief.qaHistory ?? []);
    setHasSubmitted(brief.submitted ?? false);
    setResearchSuggestions(null);
    setAiComparison(null);
    setCurrentView('workspace');
    addToast('info', `Loaded brief from ${new Date(brief.createdAt).toLocaleDateString()}`);
  };

  const deleteBrief = (id: string): void => {
    const updatedBriefs = savedBriefs.filter(b => b.id !== id);
    setSavedBriefs(updatedBriefs);
    if (activeBrief?.id === id) {
      setActiveBrief(null);
      setCurrentView('dashboard');
    }
    addToast('info', 'Brief deleted');
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
      className={`
      min-h-screen transition-colors duration-300
      ${
        isDark
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
          : 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
      }
    `}
    >
      <Navigation
        currentView={currentView}
        setCurrentView={setCurrentView}
        onGlossaryOpen={() => setShowGlossary(true)}
        onSettingsOpen={() => setShowApiConfig(true)}
        apiConfig={apiConfig}
      />

      {currentView === 'dashboard' && (
        <Dashboard
          savedBriefs={savedBriefs}
          onNewBrief={() => setCurrentView('generator')}
          onLoadBrief={loadBrief}
        />
      )}

      {currentView === 'generator' && (
        <Generator
          formData={formData}
          onFormChange={setFormData}
          onRandomize={() => {
            setFormData(randomizeFormData());
            addToast('info', 'Parameters randomized!');
          }}
          onGenerate={() => void generateBrief()}
          isLoading={loadingState.isLoading}
          error={error}
        />
      )}

      {currentView === 'workspace' && (
        <Workspace
          brief={activeBrief}
          breakdown={breakdown}
          onBreakdownChange={setBreakdown}
          qaMessages={qaMessages}
          qaInput={qaInput}
          onQaInputChange={setQaInput}
          onQaSubmit={() => void handleQaSubmit()}
          isQaLoading={isQaLoading}
          researchSuggestions={researchSuggestions}
          onGenerateResearch={() => void generateResearchSuggestions()}
          aiComparison={aiComparison}
          hasSubmitted={hasSubmitted}
          onSubmit={() => void submitBreakdown()}
          onNewBrief={() => setCurrentView('generator')}
          isLoading={loadingState.isLoading}
        />
      )}

      {currentView === 'history' && (
        <History
          savedBriefs={savedBriefs}
          onLoadBrief={loadBrief}
          onDeleteBrief={deleteBrief}
          onNewBrief={() => setCurrentView('generator')}
        />
      )}

      <GlossaryPanel isOpen={showGlossary} onClose={() => setShowGlossary(false)} />

      <ApiConfigPanel
        config={apiConfig}
        setConfig={setApiConfig}
        isOpen={showApiConfig}
        onClose={() => setShowApiConfig(false)}
      />

      {/* Loading Overlay */}
      <LoadingOverlay
        isLoading={loadingState.isLoading}
        message={loadingState.message}
        submessage={loadingState.submessage}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

/**
 * Main application component wrapped with ThemeProvider
 */
export default function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
