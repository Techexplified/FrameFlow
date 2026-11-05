import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = false,
  style,
  disabled,
  ...props
}) => {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';

  return (
    <button
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        width: fullWidth ? '100%' : 'auto',
        height: '42px',
        padding: '0 16px',
        fontSize: '12px',
        fontWeight: 600,
        borderRadius: 'var(--radius-md)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s ease',
        backgroundColor: isPrimary
          ? disabled
            ? 'var(--border-main)'
            : 'var(--blue-primary)'
          : isSecondary
          ? 'var(--bg-card)'
          : 'transparent',
        color: isPrimary
          ? '#ffffff'
          : isSecondary
          ? 'var(--text-primary)'
          : 'var(--danger-color)',
        border: isSecondary ? '1px solid var(--border-main)' : 'none',
        opacity: disabled && isSecondary ? 0.6 : 1,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};
