import React from 'react';
import { NeedsReviewProposal } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Button } from '../common/Button';
import { Check, ChevronRight, Layers, Sparkles, Loader2 } from 'lucide-react';

interface ReviewQueueListViewProps {
  items: NeedsReviewProposal[];
  checkedIds: Set<string>;
  onToggleCheck: (nodeId: string) => void;
  onToggleCheckAll: () => void;
  onSelectForDetail: (index: number) => void;
  onBack: () => void;
  onAcceptSelected: () => void;
  onSkipAll: () => void;
  resolvedCount?: number;
  isLoadingAI?: boolean;
}

export const ReviewQueueListView: React.FC<ReviewQueueListViewProps> = ({
  items,
  checkedIds,
  onToggleCheck,
  onToggleCheckAll,
  onSelectForDetail,
  onBack,
  onAcceptSelected,
  onSkipAll,
  isLoadingAI = false,
}) => {
  const allChecked = items.length > 0 && checkedIds.size === items.length;
  const selectedCount = checkedIds.size;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with back button & Step 3 of 5 */}
      <Header subtitleRight="Step 3 of 5" onBack={onBack} />

      {/* 2. 5-bar progress bar (Steps 1, 2, 3 filled) */}
      <ProgressBar currentStep={3} />

      {/* 3. Title row (Clean, no resolved badge) */}
      <div style={{ padding: '14px 16px 8px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', margin: 0 }}>
          Needs review
        </h1>
        {isLoadingAI ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
            <Loader2 size={12} color="var(--blue-primary)" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '12px', color: 'var(--blue-primary)', fontWeight: 500 }}>
              Analyzing layers with AI...
            </span>
          </div>
        ) : (
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
            Inspect or bulk-accept AI suggested names
          </p>
        )}
      </div>

      {/* 4. Batch Selection Toolbar with Sleek Checkbox (Skip review step link removed) */}
      <div
        style={{
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <div
          onClick={onToggleCheckAll}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              width: '16px',
              height: '16px',
              borderRadius: '4px',
              border: allChecked ? '1.5px solid var(--blue-primary)' : '1.5px solid #D1D5DB',
              backgroundColor: allChecked ? 'var(--blue-primary)' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'all 0.15s ease',
            }}
          >
            {allChecked && <Check size={11} strokeWidth={3} color="#FFFFFF" />}
          </div>
          <span>Select all ({items.length})</span>
        </div>
      </div>

      {/* 5. Scrollable Queue List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map((item, idx) => {
          const isChecked = checkedIds.has(item.nodeId);

          return (
            <div
              key={item.nodeId}
              style={{
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-card)',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.15s ease',
              }}
            >
              {/* Sleek Custom Checkbox */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCheck(item.nodeId);
                }}
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '4px',
                  border: isChecked ? '1.5px solid var(--blue-primary)' : '1.5px solid #D1D5DB',
                  backgroundColor: isChecked ? 'var(--blue-primary)' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease',
                }}
              >
                {isChecked && <Check size={11} strokeWidth={3} color="#FFFFFF" />}
              </div>

              {/* Main row click to inspect */}
              <div
                onClick={() => onSelectForDetail(idx)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  cursor: 'pointer',
                  minWidth: 0,
                }}
              >
                {/* One line: "old name -> new name" */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    minWidth: 0,
                    flex: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Layers size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 500,
                      color: 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '45%',
                    }}
                  >
                    {item.originalName}
                  </span>

                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}>
                    &rarr;
                  </span>

                  <span
                    style={{
                      fontFamily: 'var(--font-family-mono)',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.finalName || item.suggestedName}
                  </span>
                </div>

                {/* Right end of the row: AI label + chevron */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  {item.source === 'ai' ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                        border: '1px solid #DBEAFE',
                        fontSize: '10px',
                        fontWeight: 600,
                      }}
                    >
                      <Sparkles size={10} />
                      AI
                    </span>
                  ) : item.isEdited ? (
                    <span
                      style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                        fontSize: '10px',
                        fontWeight: 500,
                      }}
                    >
                      Manual
                    </span>
                  ) : (
                    <span
                      style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-muted)',
                        fontSize: '10px',
                        fontWeight: 500,
                      }}
                    >
                      {item.reason}
                    </span>
                  )}
                  <ChevronRight size={15} color="var(--text-muted)" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 6. Sticky Bottom Action Footer */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button
          variant="secondary"
          style={{ flex: 1 }}
          onClick={onSkipAll}
        >
          Skip review
        </Button>
        <Button
          style={{ flex: 1.5 }}
          onClick={onAcceptSelected}
          disabled={selectedCount === 0}
        >
          Accept selected ({selectedCount}) &rarr;
        </Button>
      </div>
    </div>
  );
};
