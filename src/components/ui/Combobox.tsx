import React, { useEffect, useId, useRef } from 'react';

interface ComboboxProps {
  id?: string;
  label?: string;
  value: string;
  suggestions: readonly string[] | string[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Combobox component - Select with custom input support
 * Uses native datalist for accessibility compliance
 */
export function Combobox({
  id,
  label,
  value,
  suggestions,
  onChange,
  placeholder = '',
  className = '',
  disabled = false,
}: ComboboxProps): React.JSX.Element {
  const [inputValue, setInputValue] = React.useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const datalistId = `${inputId}-datalist`;

  // Sync with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  const handleToggleClick = (): void => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  };

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-gray-600 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          list={datalistId}
          autoComplete="off"
          className="w-full px-2.5 py-1.5 pr-7 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm disabled:bg-gray-50 disabled:text-gray-400"
        />
        <datalist id={datalistId}>
          {suggestions.map((suggestion, index) => (
            <option key={index} value={suggestion} />
          ))}
        </datalist>
        <button
          type="button"
          onClick={handleToggleClick}
          disabled={disabled}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:hover:text-gray-400"
          aria-label="Toggle suggestions"
          tabIndex={-1}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Combobox;
