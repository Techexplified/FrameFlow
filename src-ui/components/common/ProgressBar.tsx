import React from 'react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, totalSteps = 5 }) => {
  return (
    <div style={{ display: 'flex', gap: '5px', padding: '0 16px', marginBottom: '14px' }}>
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const stepNum = idx + 1;
        const isActive = stepNum <= currentStep;
        return (
          <div
            key={idx}
            style={{
              flex: 1,
              height: '3px',
              borderRadius: '2px',
              backgroundColor: isActive ? 'var(--blue-primary)' : 'var(--border-main)',
              transition: 'background-color 0.2s ease',
            }}
          />
        );
      })}
    </div>
  );
};
