import React from 'react';

export type BadgeVariant = 'blue' | 'gray' | 'green' | 'warning';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', style }) => {
  const getColors = () => {
    switch (variant) {
      case 'blue':
        return { bg: 'var(--blue-badge-bg)', text: 'var(--blue-badge-text)' };
      case 'green':
        return { bg: 'var(--badge-green-bg)', text: 'var(--badge-green-text)' };
      case 'warning':
        return { bg: 'var(--warning-bg)', text: 'var(--warning-text)' };
      case 'gray':
      default:
        return { bg: 'var(--badge-gray-bg)', text: 'var(--badge-gray-text)' };
    }
  };

  const { bg, text } = getColors();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        fontSize: '10px',
        fontWeight: 500,
        borderRadius: 'var(--radius-full)',
        backgroundColor: bg,
        color: text,
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
};
