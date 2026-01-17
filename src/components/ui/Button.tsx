import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'nav' | 'navActive';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white',
  secondary:
    'bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 text-slate-700 disabled:text-slate-400',
  danger: 'bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white',
  success: 'bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white',
  ghost: 'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-800',
  nav: 'text-slate-300 hover:bg-slate-700',
  navActive: 'bg-indigo-600 text-white',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
  xl: 'px-6 py-3 text-lg',
};

/**
 * Reusable Button component
 */
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps): React.JSX.Element {
  const baseStyles =
    'font-medium rounded-lg transition-colors flex items-center justify-center gap-2';
  const variantStyles = variants[variant];
  const sizeStyles = sizes[size];
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyles} ${className}`}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}

export default Button;
