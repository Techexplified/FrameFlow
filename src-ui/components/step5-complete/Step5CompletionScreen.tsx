import React from 'react';
import { HistoryOperation, NamingProfile } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Check } from 'lucide-react';

interface Step5CompletionScreenProps {
  operation: HistoryOperation;
  activeProfile: NamingProfile;
  onDone: () => void;
  onViewInHistory: (operationId: string) => void;
}

export const Step5CompletionScreen: React.FC<Step5CompletionScreenProps> = ({
  operation,
  activeProfile,
  onDone,
  onViewInHistory,
}) => {
  const alreadyStandardized = operation.alreadyStandardizedCount ?? 0;
  const remainingIssues =
    operation.remainingIssuesCount ??
    Math.max(0, operation.totalScanned - alreadyStandardized - operation.renamedCount);

  const metricsRows = [
    { label: 'Layers scanned', value: operation.totalScanned },
    { label: 'Names standardized', value: operation.renamedCount },
    { label: 'Reviewed manually', value: operation.reviewedCount },
    { label: 'AI suggestions accepted', value: operation.aiCount },
    { label: 'Already standardized', value: alreadyStandardized },
  ];

  const previewChanges = operation.changes.slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header (No back button after commit) */}
      <Header subtitleRight="Step 5 of 5" />

      {/* 2. All 5 segments filled */}
      <ProgressBar currentStep={5} />

      {/* 3. Scrollable Summary Body */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px 16px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        {/* Success Hero */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '6px',
            paddingTop: '4px',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: 'var(--blue-badge-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '2px',
            }}
          >
            <Check size={20} strokeWidth={2.5} color="var(--blue-primary)" />
          </div>
          <h1
            style={{
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '-0.3px',
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            Rename complete
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
            {remainingIssues === 0
              ? `All names match ${activeProfile.format}.`
              : `${operation.renamedCount} layer${operation.renamedCount === 1 ? '' : 's'} renamed with ${activeProfile.name}.`}
          </p>
        </div>

        {/* Metrics Summary Card */}
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-main)',
            backgroundColor: 'var(--bg-card)',
            overflow: 'hidden',
          }}
        >
          {metricsRows.map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '9px 12px',
                borderBottom: '1px solid #F3F4F6',
                fontSize: '12px',
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.value}</span>
            </div>
          ))}

          {/* Remaining issues row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 12px',
              fontSize: '12px',
            }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>Remaining issues</span>
            <Badge variant={remainingIssues === 0 ? 'green' : 'warning'}>{remainingIssues}</Badge>
          </div>
        </div>

        {/* Recent Changes Snippet */}
        {previewChanges.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
              }}
            >
              Recent changes
            </span>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontFamily: 'var(--font-family-mono)',
                fontSize: '11px',
              }}
            >
              {previewChanges.map((change, idx) => (
                <div
                  key={`${change.nodeId}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      color: 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '42%',
                    }}
                  >
                    {change.oldName}
                  </span>
                  <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>&rarr;</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flex: 1,
                    }}
                  >
                    {change.newName}
                  </span>
                </div>
              ))}
              {operation.changes.length > previewChanges.length && (
                <div
                  style={{
                    fontFamily: 'var(--font-family-sans)',
                    fontSize: '10px',
                    color: 'var(--text-muted)',
                    paddingTop: '2px',
                  }}
                >
                  +{operation.changes.length - previewChanges.length} more changes recorded in History
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Clean Action Footer */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '12px 16px',
          borderTop: '1px solid var(--border-main)',
          backgroundColor: 'var(--bg-app)',
        }}
      >
        <Button
          variant="secondary"
          style={{ flex: 1 }}
          onClick={() => onViewInHistory(operation.id)}
        >
          View in History
        </Button>
        <Button style={{ flex: 1.4 }} onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
};
