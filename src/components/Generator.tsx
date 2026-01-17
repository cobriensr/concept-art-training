import React from 'react';
import {
  ART_STYLES,
  ASSET_PRIORITIES,
  DELIVERABLE_TYPES,
  DESIGN_TYPES,
  GENRES,
  PROJECT_TYPES,
  TARGET_AUDIENCES,
  TECHNICAL_CONTEXTS,
  TONES,
  getConditionalFields,
} from '../data';
import { useTheme } from '../hooks/Usetheme';
import type { DesignType, FormData } from '../types';
import { DIFFICULTIES } from '../utils/Formdata';
import { Button } from './ui';

interface GeneratorProps {
  formData: FormData;
  onFormChange: (data: FormData) => void;
  onRandomize: () => void;
  onGenerate: () => void;
  isLoading: boolean;
  error: string | null;
}

export function Generator({
  formData,
  onFormChange,
  onRandomize,
  onGenerate,
  isLoading,
  error,
}: GeneratorProps): React.JSX.Element {
  const { isDark } = useTheme();
  const conditionalFields = getConditionalFields(formData.designType);

  // Dynamic class names based on theme
  const selectClassName = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
    isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'
  }`;

  const inputClassName = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 ${
    isDark
      ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
  }`;

  const labelClassName = `block text-sm font-medium mb-1 ${
    isDark ? 'text-slate-300' : 'text-gray-700'
  }`;

  const sectionHeaderClassName = `text-sm font-medium mb-3 ${
    isDark ? 'text-slate-400' : 'text-gray-500'
  }`;

  const handleChange = (key: keyof FormData, value: string): void => {
    if (key === 'designType') {
      // Reset conditional fields when design type changes
      const newConditionalFields = getConditionalFields(value as DesignType);
      onFormChange({
        ...formData,
        designType: value as DesignType,
        conditionalField1: newConditionalFields[0]
          ? (newConditionalFields[0].options[0] ?? '')
          : '',
        conditionalField2: newConditionalFields[1]
          ? (newConditionalFields[1].options[0] ?? '')
          : '',
        conditionalField3: newConditionalFields[2]
          ? (newConditionalFields[2].options[0] ?? '')
          : '',
      });
    } else {
      onFormChange({ ...formData, [key]: value });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Generate New Brief
        </h2>
        <Button variant="secondary" onClick={onRandomize}>
          🎲 Randomize
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
          {error}
        </div>
      )}

      <div
        className={`rounded-xl p-6 space-y-6 border ${
          isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        {/* Core Settings */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="design-type" className={labelClassName}>
              Design Type
            </label>
            <select
              id="design-type"
              value={formData.designType}
              onChange={e => handleChange('designType', e.target.value)}
              className={selectClassName}
            >
              {DESIGN_TYPES.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="difficulty" className={labelClassName}>
              Difficulty
            </label>
            <select
              id="difficulty"
              value={formData.difficulty}
              onChange={e => handleChange('difficulty', e.target.value)}
              className={selectClassName}
            >
              {DIFFICULTIES.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Conditional Fields */}
        {conditionalFields.length > 0 && (
          <div>
            <h3 className={sectionHeaderClassName}>{formData.designType} Specifics</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {conditionalFields.map((field, index) => (
                <div key={field.key}>
                  <label htmlFor={`conditional-field-${index + 1}`} className={labelClassName}>
                    {field.label}
                  </label>
                  <select
                    id={`conditional-field-${index + 1}`}
                    value={formData[`conditionalField${index + 1}` as keyof FormData] as string}
                    onChange={e =>
                      handleChange(`conditionalField${index + 1}` as keyof FormData, e.target.value)
                    }
                    className={selectClassName}
                  >
                    {field.options.map(option => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Project Context */}
        <div>
          <h3 className={sectionHeaderClassName}>Project Context</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-type" className={labelClassName}>
                Project Type
              </label>
              <select
                id="project-type"
                value={formData.projectType}
                onChange={e => handleChange('projectType', e.target.value)}
                className={selectClassName}
              >
                {PROJECT_TYPES.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="genre" className={labelClassName}>
                Genre
              </label>
              <select
                id="genre"
                value={formData.genre}
                onChange={e => handleChange('genre', e.target.value)}
                className={selectClassName}
              >
                {GENRES.map(genre => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Style */}
        <div>
          <h3 className={sectionHeaderClassName}>Style & Tone</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="tone" className={labelClassName}>
                Tone/Mood
              </label>
              <select
                id="tone"
                value={formData.tone}
                onChange={e => handleChange('tone', e.target.value)}
                className={selectClassName}
              >
                {TONES.map(tone => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="art-style" className={labelClassName}>
                Art Style
              </label>
              <select
                id="art-style"
                value={formData.artStyle}
                onChange={e => handleChange('artStyle', e.target.value)}
                className={selectClassName}
              >
                {ART_STYLES.map(style => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="target-audience" className={labelClassName}>
                Target Audience
              </label>
              <select
                id="target-audience"
                value={formData.targetAudience}
                onChange={e => handleChange('targetAudience', e.target.value)}
                className={selectClassName}
              >
                {TARGET_AUDIENCES.map(audience => (
                  <option key={audience} value={audience}>
                    {audience}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="asset-priority" className={labelClassName}>
                Asset Priority
              </label>
              <select
                id="asset-priority"
                value={formData.assetPriority}
                onChange={e => handleChange('assetPriority', e.target.value)}
                className={selectClassName}
              >
                {ASSET_PRIORITIES.map(priority => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Technical */}
        <div>
          <h3 className={sectionHeaderClassName}>Technical Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="deliverable-type" className={labelClassName}>
                Deliverable Type
              </label>
              <select
                id="deliverable-type"
                value={formData.deliverableType}
                onChange={e => handleChange('deliverableType', e.target.value)}
                className={selectClassName}
              >
                {DELIVERABLE_TYPES.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="technical-context" className={labelClassName}>
                Technical Context
              </label>
              <select
                id="technical-context"
                value={formData.technicalContext}
                onChange={e => handleChange('technicalContext', e.target.value)}
                className={selectClassName}
              >
                {TECHNICAL_CONTEXTS.map(context => (
                  <option key={context} value={context}>
                    {context}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Optional */}
        <div>
          <h3 className={sectionHeaderClassName}>Optional Details</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="era" className={labelClassName}>
                Era/Time Period
              </label>
              <input
                id="era"
                type="text"
                value={formData.era}
                onChange={e => handleChange('era', e.target.value)}
                placeholder="e.g., Victorian, Futuristic..."
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="culture" className={labelClassName}>
                Cultural Inspiration
              </label>
              <input
                id="culture"
                type="text"
                value={formData.culture}
                onChange={e => handleChange('culture', e.target.value)}
                placeholder="e.g., Japanese, Nordic..."
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="twist" className={labelClassName}>
                Special Twist
              </label>
              <input
                id="twist"
                type="text"
                value={formData.twist}
                onChange={e => handleChange('twist', e.target.value)}
                placeholder="e.g., bioluminescent, steampunk..."
                className={inputClassName}
              />
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div className="pt-4">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={onGenerate}
            disabled={isLoading}
          >
            {isLoading ? 'Generating...' : '✨ Generate Client Brief'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Generator;
