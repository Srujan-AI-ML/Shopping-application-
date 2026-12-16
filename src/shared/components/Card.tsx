import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: string;
}

export const Card: React.FC<CardProps> = ({
  padding = 'var(--space-4)',
  style,
  children,
  ...props
}) => {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-light)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        padding,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};
