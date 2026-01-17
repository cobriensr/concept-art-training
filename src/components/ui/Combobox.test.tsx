import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Combobox } from './Combobox';

describe('Combobox', () => {
  const suggestions = ['Apple', 'Banana', 'Cherry', 'Date'];

  it('should render with label', () => {
    render(<Combobox label="Fruit" value="" suggestions={suggestions} onChange={() => {}} />);
    expect(screen.getByText('Fruit')).toBeInTheDocument();
  });

  it('should render input with value', () => {
    render(<Combobox value="Apple" suggestions={suggestions} onChange={() => {}} />);
    // Input with datalist has implicit combobox role
    expect(screen.getByRole('combobox')).toHaveValue('Apple');
  });

  it('should have datalist with suggestions', () => {
    const { container } = render(
      <Combobox value="" suggestions={suggestions} onChange={() => {}} />
    );

    const datalist = container.querySelector('datalist');
    expect(datalist).toBeInTheDocument();

    const options = datalist?.querySelectorAll('option');
    expect(options).toHaveLength(suggestions.length);

    suggestions.forEach((suggestion, index) => {
      expect(options?.[index]).toHaveAttribute('value', suggestion);
    });
  });

  it('should call onChange on input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Combobox value="" suggestions={suggestions} onChange={onChange} />);

    await user.type(screen.getByRole('combobox'), 'test');

    expect(onChange).toHaveBeenCalled();
  });

  it('should update input value on change', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Combobox value="" suggestions={suggestions} onChange={onChange} />);

    const input = screen.getByRole('combobox');
    await user.type(input, 'Ban');

    expect(input).toHaveValue('Ban');
  });

  it('should sync with external value changes', () => {
    const { rerender } = render(
      <Combobox value="Apple" suggestions={suggestions} onChange={() => {}} />
    );

    expect(screen.getByRole('combobox')).toHaveValue('Apple');

    rerender(<Combobox value="Banana" suggestions={suggestions} onChange={() => {}} />);

    expect(screen.getByRole('combobox')).toHaveValue('Banana');
  });

  it('should blur input on escape', async () => {
    const user = userEvent.setup();

    render(<Combobox value="" suggestions={suggestions} onChange={() => {}} />);

    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(input).not.toHaveFocus();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Combobox value="" suggestions={suggestions} onChange={() => {}} disabled />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should show placeholder', () => {
    render(
      <Combobox
        value=""
        suggestions={suggestions}
        onChange={() => {}}
        placeholder="Select a fruit..."
      />
    );

    expect(screen.getByPlaceholderText('Select a fruit...')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(
      <Combobox value="" suggestions={suggestions} onChange={() => {}} className="custom-class" />
    );

    expect(screen.getByRole('combobox').closest('.custom-class')).toBeInTheDocument();
  });

  it('should have toggle button', () => {
    render(<Combobox value="" suggestions={suggestions} onChange={() => {}} />);

    expect(screen.getByLabelText('Toggle suggestions')).toBeInTheDocument();
  });

  it('should focus input when toggle button clicked', async () => {
    const user = userEvent.setup();

    render(<Combobox value="" suggestions={suggestions} onChange={() => {}} />);

    const toggleButton = screen.getByLabelText('Toggle suggestions');
    const input = screen.getByRole('combobox');

    // Ensure input doesn't have focus initially
    expect(input).not.toHaveFocus();

    await user.click(toggleButton);
    expect(input).toHaveFocus();
  });

  it('should not focus input when disabled and toggle clicked', async () => {
    const user = userEvent.setup();

    render(<Combobox value="" suggestions={suggestions} onChange={() => {}} disabled />);

    const toggleButton = screen.getByLabelText('Toggle suggestions');
    await user.click(toggleButton);

    expect(screen.getByRole('combobox')).not.toHaveFocus();
  });

  it('should link input to datalist via list attribute', () => {
    const { container } = render(
      <Combobox value="" suggestions={suggestions} onChange={() => {}} />
    );

    const input = screen.getByRole('combobox');
    const listId = input.getAttribute('list');
    expect(listId).toBeTruthy();

    const datalist = container.querySelector('datalist');
    expect(datalist).toHaveAttribute('id', listId);
  });

  it('should use provided id prop', () => {
    render(<Combobox id="custom-id" value="" suggestions={suggestions} onChange={() => {}} />);

    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('id', 'custom-id');
    expect(input).toHaveAttribute('list', 'custom-id-datalist');
  });

  it('should associate label with input via htmlFor', () => {
    render(
      <>
        <label htmlFor="fruit-select">Select Fruit</label>
        <Combobox id="fruit-select" value="" suggestions={suggestions} onChange={() => {}} />
      </>
    );

    const input = screen.getByLabelText('Select Fruit');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('id', 'fruit-select');
  });
});
