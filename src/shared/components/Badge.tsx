import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'success' | 'warning' | 'danger';
}

const toneStyles: Record<NonNullable<BadgeProps['tone']>, React.CSSProperties> = {
  default: {
    backgroundColor: 'var(--color-bg-muted)',
    color: 'var(--color-text-secondary)',
  },
  success: {
    backgroundColor: '#e6f4f1',
    color: 'var(--color-success)',
  },
  warning: {
    backgroundColor: 'var(--color-primary-light)',
    color: 'var(--color-warning)',
  },
  danger: {
    backgroundColor: '#fde8ed',
    color: 'var(--color-danger)',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'default',
  style,
  children,
  ...props
}) => {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.125rem 0.5rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: 'var(--text-xs)',
        fontWeight: 600,
        ...toneStyles[tone],
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
};
