import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeContext } from '../contexts/ThemeContext';
import { ThemeProvider } from '../contexts/ThemeProvider';
import { INITIAL_FORM_DATA, randomizeFormData } from '../utils/Formdata';
import { Generator } from './Generator';

// Wrapper component for tests that need ThemeProvider (dark mode - default)
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};

// Wrapper for light mode tests
const renderWithLightTheme = (ui: React.ReactElement) => {
  return render(
    <ThemeContext.Provider value={{ isDark: false, theme: 'light', toggleTheme: vi.fn() }}>
      {ui}
    </ThemeContext.Provider>
  );
};

describe('Generator', () => {
  const defaultProps = {
    formData: INITIAL_FORM_DATA,
    onFormChange: vi.fn(),
    onRandomize: vi.fn(),
    onGenerate: vi.fn(),
    isLoading: false,
    error: null,
  };

  it('should render the form title', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByText('Generate New Brief')).toBeInTheDocument();
  });

  it('should render design type field', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByText('Design Type')).toBeInTheDocument();
  });

  it('should render difficulty selector', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument();
  });

  it('should call onRandomize when randomize button clicked', () => {
    const onRandomize = vi.fn();
    renderWithTheme(<Generator {...defaultProps} onRandomize={onRandomize} />);

    fireEvent.click(screen.getByText('🎲 Randomize'));
    expect(onRandomize).toHaveBeenCalledTimes(1);
  });

  it('should call onGenerate when generate button clicked', () => {
    const onGenerate = vi.fn();
    renderWithTheme(<Generator {...defaultProps} onGenerate={onGenerate} />);

    fireEvent.click(screen.getByText('✨ Generate Client Brief'));
    expect(onGenerate).toHaveBeenCalledTimes(1);
  });

  it('should show loading state', () => {
    renderWithTheme(<Generator {...defaultProps} isLoading={true} />);
    expect(screen.getByText('Generating...')).toBeInTheDocument();
  });

  it('should disable button when loading', () => {
    renderWithTheme(<Generator {...defaultProps} isLoading={true} />);
    expect(screen.getByRole('button', { name: /generating/i })).toBeDisabled();
  });

  it('should show error message', () => {
    renderWithTheme(<Generator {...defaultProps} error="Test error message" />);
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('should show conditional fields for Character type', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByText('Character Specifics')).toBeInTheDocument();
    expect(screen.getByText('Character Role')).toBeInTheDocument();
    expect(screen.getByText('Body Type')).toBeInTheDocument();
    expect(screen.getByText('Age Range')).toBeInTheDocument();
  });

  it('should call onFormChange when difficulty changes', () => {
    const onFormChange = vi.fn();
    renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

    fireEvent.change(screen.getByLabelText('Difficulty'), {
      target: { value: 'Hard' },
    });

    expect(onFormChange).toHaveBeenCalled();
  });

  it('should render special twist input', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByPlaceholderText(/bioluminescent/i)).toBeInTheDocument();
  });

  it('should render all style fields', () => {
    renderWithTheme(<Generator {...defaultProps} />);
    expect(screen.getByText('Tone/Mood')).toBeInTheDocument();
    expect(screen.getByText('Art Style')).toBeInTheDocument();
    expect(screen.getByText('Target Audience')).toBeInTheDocument();
    expect(screen.getByText('Asset Priority')).toBeInTheDocument();
  });

  // NEW TESTS FOR COVERAGE - Lines 44-57 (handleChange for designType)

  describe('handleChange for designType', () => {
    it('should reset conditional fields when design type changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      // Change design type from Character to Environment
      fireEvent.change(screen.getByLabelText('Design Type'), {
        target: { value: 'Environment' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          designType: 'Environment',
          conditionalField1: expect.any(String),
          conditionalField2: expect.any(String),
          conditionalField3: expect.any(String),
        })
      );
    });

    it('should update conditional fields with new options for Prop design type', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      fireEvent.change(screen.getByLabelText('Design Type'), {
        target: { value: 'Prop' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          designType: 'Prop',
        })
      );
    });

    it('should update conditional fields with new options for Vehicle design type', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      fireEvent.change(screen.getByLabelText('Design Type'), {
        target: { value: 'Vehicle' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          designType: 'Vehicle',
        })
      );
    });

    it('should update conditional fields with new options for Creature design type', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      fireEvent.change(screen.getByLabelText('Design Type'), {
        target: { value: 'Creature' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          designType: 'Creature',
        })
      );
    });
  });

  // NEW TESTS FOR COVERAGE - Line 136 (conditional field onChange)

  describe('Conditional field interactions', () => {
    it('should call onFormChange when first conditional field changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      // For Character type, first conditional field uses id="conditional-field-1"
      const conditionalField1 = document.getElementById('conditional-field-1') as HTMLSelectElement;
      expect(conditionalField1).not.toBeNull();

      // Get a valid option from the select
      const options = Array.from(conditionalField1.options).map(o => o.value);
      const newValue = options.find(o => o !== conditionalField1.value) ?? options[1];

      fireEvent.change(conditionalField1, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          conditionalField1: newValue,
        })
      );
    });

    it('should call onFormChange when second conditional field changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      // For Character type, second conditional field uses id="conditional-field-2"
      const conditionalField2 = document.getElementById('conditional-field-2') as HTMLSelectElement;
      expect(conditionalField2).not.toBeNull();

      const options = Array.from(conditionalField2.options).map(o => o.value);
      const newValue = options.find(o => o !== conditionalField2.value) ?? options[1];

      fireEvent.change(conditionalField2, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          conditionalField2: newValue,
        })
      );
    });

    it('should call onFormChange when third conditional field changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      // For Character type, third conditional field uses id="conditional-field-3"
      const conditionalField3 = document.getElementById('conditional-field-3') as HTMLSelectElement;
      expect(conditionalField3).not.toBeNull();

      const options = Array.from(conditionalField3.options).map(o => o.value);
      const newValue = options.find(o => o !== conditionalField3.value) ?? options[1];

      fireEvent.change(conditionalField3, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          conditionalField3: newValue,
        })
      );
    });
  });

  // Additional tests for other form fields

  describe('Project context field interactions', () => {
    it('should call onFormChange when project type changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const projectTypeSelect = document.getElementById('project-type') as HTMLSelectElement;
      expect(projectTypeSelect).not.toBeNull();

      const options = Array.from(projectTypeSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== projectTypeSelect.value) ?? options[1];

      fireEvent.change(projectTypeSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          projectType: newValue,
        })
      );
    });

    it('should call onFormChange when genre changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const genreSelect = document.getElementById('genre') as HTMLSelectElement;
      expect(genreSelect).not.toBeNull();

      const options = Array.from(genreSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== genreSelect.value) ?? options[1];

      fireEvent.change(genreSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          genre: newValue,
        })
      );
    });
  });

  describe('Style field interactions', () => {
    it('should call onFormChange when tone changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const toneSelect = document.getElementById('tone') as HTMLSelectElement;
      expect(toneSelect).not.toBeNull();

      const options = Array.from(toneSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== toneSelect.value) ?? options[1];

      fireEvent.change(toneSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          tone: newValue,
        })
      );
    });

    it('should call onFormChange when art style changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const artStyleSelect = document.getElementById('art-style') as HTMLSelectElement;
      expect(artStyleSelect).not.toBeNull();

      const options = Array.from(artStyleSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== artStyleSelect.value) ?? options[1];

      fireEvent.change(artStyleSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          artStyle: newValue,
        })
      );
    });

    it('should call onFormChange when target audience changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const audienceSelect = document.getElementById('target-audience') as HTMLSelectElement;
      expect(audienceSelect).not.toBeNull();

      const options = Array.from(audienceSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== audienceSelect.value) ?? options[1];

      fireEvent.change(audienceSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          targetAudience: newValue,
        })
      );
    });

    it('should call onFormChange when asset priority changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const prioritySelect = document.getElementById('asset-priority') as HTMLSelectElement;
      expect(prioritySelect).not.toBeNull();

      const options = Array.from(prioritySelect.options).map(o => o.value);
      const newValue = options.find(o => o !== prioritySelect.value) ?? options[1];

      fireEvent.change(prioritySelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          assetPriority: newValue,
        })
      );
    });
  });

  describe('Technical field interactions', () => {
    it('should call onFormChange when deliverable type changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const deliverableSelect = document.getElementById('deliverable-type') as HTMLSelectElement;
      expect(deliverableSelect).not.toBeNull();

      const options = Array.from(deliverableSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== deliverableSelect.value) ?? options[1];

      fireEvent.change(deliverableSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          deliverableType: newValue,
        })
      );
    });

    it('should call onFormChange when technical context changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const technicalSelect = document.getElementById('technical-context') as HTMLSelectElement;
      expect(technicalSelect).not.toBeNull();

      const options = Array.from(technicalSelect.options).map(o => o.value);
      const newValue = options.find(o => o !== technicalSelect.value) ?? options[1];

      fireEvent.change(technicalSelect, {
        target: { value: newValue },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          technicalContext: newValue,
        })
      );
    });
  });

  describe('Optional field interactions', () => {
    it('should call onFormChange when era input changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const eraInput = document.getElementById('era') as HTMLInputElement;
      expect(eraInput).not.toBeNull();

      fireEvent.change(eraInput, {
        target: { value: 'Victorian' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          era: 'Victorian',
        })
      );
    });

    it('should call onFormChange when culture input changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const cultureInput = document.getElementById('culture') as HTMLInputElement;
      expect(cultureInput).not.toBeNull();

      fireEvent.change(cultureInput, {
        target: { value: 'Japanese' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          culture: 'Japanese',
        })
      );
    });

    it('should call onFormChange when twist input changes', () => {
      const onFormChange = vi.fn();
      renderWithTheme(<Generator {...defaultProps} onFormChange={onFormChange} />);

      const twistInput = document.getElementById('twist') as HTMLInputElement;
      expect(twistInput).not.toBeNull();

      fireEvent.change(twistInput, {
        target: { value: 'steampunk' },
      });

      expect(onFormChange).toHaveBeenCalledWith(
        expect.objectContaining({
          twist: 'steampunk',
        })
      );
    });
  });

  describe('Conditional fields rendering for different design types', () => {
    it('should render Environment-specific conditional fields', () => {
      const environmentFormData = {
        ...INITIAL_FORM_DATA,
        designType: 'Environment' as const,
      };
      renderWithTheme(<Generator {...defaultProps} formData={environmentFormData} />);

      expect(screen.getByText('Environment Specifics')).toBeInTheDocument();
    });

    it('should render Prop-specific conditional fields', () => {
      const propFormData = {
        ...INITIAL_FORM_DATA,
        designType: 'Prop' as const,
      };
      renderWithTheme(<Generator {...defaultProps} formData={propFormData} />);

      expect(screen.getByText('Prop Specifics')).toBeInTheDocument();
    });

    it('should render Vehicle-specific conditional fields', () => {
      const vehicleFormData = {
        ...INITIAL_FORM_DATA,
        designType: 'Vehicle' as const,
      };
      renderWithTheme(<Generator {...defaultProps} formData={vehicleFormData} />);

      expect(screen.getByText('Vehicle Specifics')).toBeInTheDocument();
    });

    it('should render Creature-specific conditional fields', () => {
      const creatureFormData = {
        ...INITIAL_FORM_DATA,
        designType: 'Creature' as const,
      };
      renderWithTheme(<Generator {...defaultProps} formData={creatureFormData} />);

      expect(screen.getByText('Creature Specifics')).toBeInTheDocument();
    });

    it('should render Weapon-specific conditional fields', () => {
      const weaponFormData = {
        ...INITIAL_FORM_DATA,
        designType: 'Weapon' as const,
      };
      renderWithTheme(<Generator {...defaultProps} formData={weaponFormData} />);

      expect(screen.getByText('Weapon Specifics')).toBeInTheDocument();
    });
  });

  describe('Error state handling', () => {
    it('should display error with correct styling', () => {
      renderWithTheme(<Generator {...defaultProps} error="API connection failed" />);

      const errorElement = screen.getByText('API connection failed');
      expect(errorElement).toBeInTheDocument();
      // The error text is inside the styled div directly
      expect(errorElement).toHaveClass('text-red-200');
    });

    it('should not display error section when error is null', () => {
      renderWithTheme(<Generator {...defaultProps} error={null} />);

      expect(screen.queryByText(/error/i)).not.toBeInTheDocument();
    });
  });

  describe('Light mode rendering', () => {
    it('should render with light mode styles', () => {
      renderWithLightTheme(<Generator {...defaultProps} />);

      // Title should have dark text in light mode
      expect(screen.getByText('Generate New Brief')).toHaveClass('text-gray-900');
    });

    it('should render form container with light mode styles', () => {
      const { container } = renderWithLightTheme(<Generator {...defaultProps} />);

      // Check for light mode container class
      const formContainer = container.querySelector('.bg-white');
      expect(formContainer).toBeInTheDocument();
    });

    it('should render select fields with light mode styles', () => {
      renderWithLightTheme(<Generator {...defaultProps} />);

      const designTypeSelect = screen.getByLabelText('Design Type');
      expect(designTypeSelect).toHaveClass('bg-white');
      expect(designTypeSelect).toHaveClass('text-gray-900');
    });

    it('should render labels with light mode styles', () => {
      renderWithLightTheme(<Generator {...defaultProps} />);

      const label = screen.getByText('Design Type');
      expect(label).toHaveClass('text-gray-700');
    });

    it('should render section headers with light mode styles', () => {
      renderWithLightTheme(<Generator {...defaultProps} />);

      const sectionHeader = screen.getByText('Project Context');
      expect(sectionHeader).toHaveClass('text-gray-500');
    });

    it('should render optional inputs with light mode styles', () => {
      renderWithLightTheme(<Generator {...defaultProps} />);

      const eraInput = screen.getByLabelText('Era/Time Period');
      expect(eraInput).toHaveClass('bg-white');
      expect(eraInput).toHaveClass('text-gray-900');
    });
  });
});

describe('randomizeFormData', () => {
  it('should return valid form data', () => {
    const data = randomizeFormData();
    expect(data).toHaveProperty('designType');
    expect(data).toHaveProperty('difficulty');
    expect(data).toHaveProperty('genre');
    expect(data).toHaveProperty('projectType');
  });

  it('should generate different values on multiple calls', () => {
    const results = new Set<string>();
    for (let i = 0; i < 20; i++) {
      results.add(JSON.stringify(randomizeFormData()));
    }
    expect(results.size).toBeGreaterThan(1);
  });

  it('should include conditional fields', () => {
    const data = randomizeFormData();
    expect(data).toHaveProperty('conditionalField1');
    expect(data).toHaveProperty('conditionalField2');
    expect(data).toHaveProperty('conditionalField3');
  });
});

describe('INITIAL_FORM_DATA', () => {
  it('should have default design type as Character', () => {
    expect(INITIAL_FORM_DATA.designType).toBe('Character');
  });

  it('should have default difficulty as Medium', () => {
    expect(INITIAL_FORM_DATA.difficulty).toBe('Medium');
  });

  it('should have empty optional fields', () => {
    expect(INITIAL_FORM_DATA.era).toBe('');
    expect(INITIAL_FORM_DATA.culture).toBe('');
    expect(INITIAL_FORM_DATA.twist).toBe('');
  });

  it('should have all required fields', () => {
    const requiredFields = [
      'designType',
      'difficulty',
      'projectType',
      'genre',
      'tone',
      'artStyle',
      'targetAudience',
      'assetPriority',
      'deliverableType',
      'technicalContext',
    ];
    requiredFields.forEach(field => {
      expect(INITIAL_FORM_DATA).toHaveProperty(field);
      expect(INITIAL_FORM_DATA[field as keyof typeof INITIAL_FORM_DATA]).not.toBe('');
    });
  });
});
