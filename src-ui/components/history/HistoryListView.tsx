import React from 'react';
import { HistoryOperation } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ChevronRight, Download, Trash2, History as HistoryIcon } from 'lucide-react';

interface HistoryListViewProps {
  history: HistoryOperation[];
  onBack: () => void;
  onSelectOperation: (operationId: string) => void;
  onRequestDeleteOperation: (operationId: string) => void;
  onRequestClearAll: () => void;
  onExportAll: () => void;
}

export const HistoryListView: React.FC<HistoryListViewProps> = ({
  history,
  onBack,
  onSelectOperation,
  onRequestDeleteOperation,
  onRequestClearAll,
  onExportAll,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header */}
      <Header subtitleRight="History" onBack={onBack} />

      {/* 2. Title */}
      <div style={{ padding: '4px 16px 10px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', margin: 0 }}>
          History
        </h1>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
          Select a timeline to inspect changes or undo
        </p>
      </div>

      {/* 3. Master Queue List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0 16px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {history.length === 0 ? (
          <div
            style={{
              padding: '32px 16px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-subtle)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              marginTop: '8px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <HistoryIcon size={16} />
            </div>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
              No operations recorded yet
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '240px' }}>
              Completed rename runs will appear here so you can inspect diffs, export reports, or safely undo changes.
            </div>
          </div>
        ) : (
          history.map((op, idx) => {
            const isMostRecentActive = idx === 0 && !op.isUndone;

            return (
              <div
                key={op.id}
                onClick={() => onSelectOperation(op.id)}
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-card)',
                  border: isMostRecentActive
                    ? '1.5px solid var(--border-card-active)'
                    : '1px solid var(--border-main)',
                  backgroundColor: op.isUndone ? 'var(--bg-subtle)' : 'var(--bg-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* Left Meta Column */}
                <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {op.scopeLabel} &bull; {op.renamedCount} renamed
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {op.timestamp}
                    {op.reviewedCount > 0 && ` \u2022 ${op.reviewedCount} manual`}
                    {op.aiCount > 0 && ` \u2022 ${op.aiCount} AI`}
                  </div>
                </div>

                {/* Right Status + Delete + Chevron */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  {op.isUndone && <Badge variant="green">Undone</Badge>}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestDeleteOperation(op.id);
                    }}
                    title="Delete timeline"
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: 'var(--radius-sm)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'color 0.15s ease, background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--danger-color)';
                      e.currentTarget.style.backgroundColor = '#FEF2F2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--text-muted)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Trash2 size={14} />
                  </button>

                  <ChevronRight size={15} color="var(--text-muted)" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Sticky Bottom Footer: Global Clear & Global Export */}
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
          style={{ width: '96px' }}
          disabled={history.length === 0}
          onClick={onRequestClearAll}
        >
          Clear all
        </Button>
        <Button
          style={{ flex: 1 }}
          disabled={history.length === 0}
          onClick={onExportAll}
        >
          <Download size={14} />
          Export all report
        </Button>
      </div>
    </div>
  );
};
