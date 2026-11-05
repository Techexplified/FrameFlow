import React from 'react';
import { HistoryOperation } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { AlertTriangle } from 'lucide-react';

interface HistoryScreenProps {
  history: HistoryOperation[];
  onBack: () => void;
  onUndo: (operationId: string) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ history, onBack, onUndo }) => {
  const latestOp = history[0];

  const handleExportReport = () => {
    const report = history.map((h) => ({
      timestamp: h.timestamp,
      scope: h.scopeLabel,
      renamed: h.renamedCount,
      changes: h.changes,
    }));
    navigator.clipboard?.writeText(JSON.stringify(report, null, 2));
    alert('History report copied to clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header */}
      <Header subtitleRight="History" onBack={onBack} />

      {/* 2. Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            History
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Rename operations in this file.
          </p>
        </div>

        {history.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-subtle)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)', marginBottom: '4px' }}>
              No operations recorded yet
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Completed rename operations will appear here with full 1-click undo support.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.map((op, idx) => {
              const isFirst = idx === 0 && !op.isUndone;

              return (
                <div
                  key={op.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-card)',
                    border: isFirst ? '1.5px solid var(--border-card-active)' : '1px solid var(--border-main)',
                    backgroundColor: 'var(--bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {/* Top row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {op.scopeLabel} &bull; {op.renamedCount} renamed
                    </span>
                    {op.isUndone ? (
                      <Badge variant="green">Undone</Badge>
                    ) : (
                      <button
                        onClick={() => onUndo(op.id)}
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--blue-primary)',
                        }}
                      >
                        Undo
                      </button>
                    )}
                  </div>

                  {/* Subtitle row */}
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {op.timestamp}
                    {op.reviewedCount > 0 && ` \u2022 ${op.reviewedCount} reviewed`}
                    {op.aiCount > 0 && ` \u2022 ${op.aiCount} from AI`}
                  </div>

                  {/* Changes preview (shown on the latest operation) */}
                  {isFirst && op.changes.length > 0 && (
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '5px',
                        fontFamily: 'var(--font-family-mono)',
                        fontSize: '11px',
                      }}
                    >
                      {op.changes.slice(0, 3).map((change, cIdx) => (
                        <div key={cIdx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>{change.oldName}</span>
                          <span style={{ color: 'var(--text-muted)' }}>&rarr;</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{change.newName}</span>
                        </div>
                      ))}
                      {op.changes.length > 3 && (
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', paddingTop: '2px' }}>
                          +{op.changes.length - 3} more layers
                        </div>
                      )}
                    </div>
                  )}

                  {/* Warning banner on latest card if applicable */}
                  {isFirst && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--warning-bg)',
                        border: '1px solid var(--warning-border)',
                        color: 'var(--warning-text)',
                        fontSize: '11px',
                        lineHeight: 1.4,
                      }}
                    >
                      <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                      <span>Layers modified since this run will be safely preserved.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Bottom Actions */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button variant="secondary" style={{ width: '110px' }} onClick={handleExportReport}>
          Export report
        </Button>
        <Button
          style={{ flex: 1 }}
          disabled={!latestOp || latestOp.isUndone}
          onClick={() => latestOp && onUndo(latestOp.id)}
        >
          Undo last operation
        </Button>
      </div>
    </div>
  );
};
