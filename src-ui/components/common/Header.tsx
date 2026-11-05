import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitleRight?: React.ReactNode;
  onBack?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'FrameFlow',
  subtitleRight,
  onBack,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px 10px',
        backgroundColor: 'var(--bg-app)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {onBack && (
          <button
            onClick={onBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              marginLeft: '-4px',
            }}
            title="Go back"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <span style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '-0.2px', color: 'var(--text-primary)' }}>
          {title}
        </span>
      </div>

      {subtitleRight && (
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {subtitleRight}
        </div>
      )}
    </div>
  );
};
