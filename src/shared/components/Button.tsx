import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-primary-hover)',
  },
  secondary: {
    backgroundColor: 'var(--color-secondary)',
    color: 'var(--color-text-inverse)',
    border: '1px solid var(--color-secondary-dark)',
  },
  outline: {
    backgroundColor: 'var(--color-bg-surface)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--color-accent-teal)',
    border: '1px solid transparent',
  },
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, React.CSSProperties> = {
  sm: { padding: '0.375rem 0.75rem', fontSize: 'var(--text-xs)' },
  md: { padding: '0.5rem 1rem', fontSize: 'var(--text-sm)' },
  lg: { padding: '0.75rem 1.5rem', fontSize: 'var(--text-base)' },
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  style,
  children,
  ...props
}) => {
  return (
    <button
      style={{
        borderRadius: 'var(--radius-md)',
        fontWeight: 600,
        cursor: props.disabled ? 'not-allowed' : 'pointer',
        opacity: props.disabled ? 0.6 : 1,
        transition: 'opacity 0.15s ease',
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};
