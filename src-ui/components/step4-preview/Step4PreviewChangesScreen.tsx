import React, { useState } from 'react';
import { RenameProposal, NeedsReviewProposal } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Button } from '../common/Button';
import { Check, AlertTriangle } from 'lucide-react';

interface Step4PreviewChangesScreenProps {
  autoFixable: RenameProposal[];
  reviewedItems: NeedsReviewProposal[];
  onBack: () => void;
  onApply: (proposals: RenameProposal[]) => void;
}

export const Step4PreviewChangesScreen: React.FC<Step4PreviewChangesScreenProps> = ({
  autoFixable,
  reviewedItems,
  onBack,
  onApply,
}) => {
  const [filter, setFilter] = useState<'all' | 'dictionary' | 'ai' | 'manual'>('all');

  // Combine auto-fixable + approved reviewed items
  const allProposals: RenameProposal[] = [
    ...autoFixable,
    ...reviewedItems.filter((r) => r.status === 'approved'),
  ];

  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(allProposals.map((p) => p.nodeId))
  );

  const filteredProposals = allProposals.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'dictionary') return (p.source === 'dictionary' || p.source === 'token') && !p.isEdited;
    if (filter === 'ai') return p.source === 'ai' && !p.isEdited;
    if (filter === 'manual') return p.source === 'manual' || p.isEdited;
    return true;
  });

  const handleToggle = (nodeId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const selectedCount = selectedIds.size;

  const handleApplyClick = () => {
    const toApply = allProposals.filter((p) => selectedIds.has(p.nodeId));
    onApply(toApply);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with back button & Step 4 of 5 */}
      <Header subtitleRight="Step 4 of 5" onBack={onBack} />

      {/* 2. 5-bar progress bar (Steps 1, 2, 3, 4 filled) */}
      <ProgressBar currentStep={4} />

      {/* 3. Title & Selected count */}
      <div style={{ padding: '14px 16px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', margin: 0 }}>
          Preview changes
        </h1>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          {selectedCount} of {allProposals.length} selected
        </span>
      </div>

      {/* 4. Segmented Control Filter Tabs */}
      <div style={{ padding: '0 16px 12px' }}>
        <div
          style={{
            display: 'flex',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-subtle)',
            padding: '3px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {[
            { id: 'all', label: 'All' },
            { id: 'dictionary', label: 'Dictionary' },
            { id: 'ai', label: 'AI' },
            { id: 'manual', label: 'Manual' },
          ].map((f) => {
            const isSelected = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as typeof filter)}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: isSelected ? 600 : 500,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
                  color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: isSelected
                    ? '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)'
                    : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Scrollable Proposals List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredProposals.map((p) => {
          const isChecked = selectedIds.has(p.nodeId);

          return (
            <div
              key={p.nodeId}
              style={{
                borderRadius: 'var(--radius-card)',
                border: isChecked ? '1px solid var(--border-main)' : '1px solid var(--border-subtle)',
                backgroundColor: isChecked ? 'var(--bg-card)' : 'var(--bg-subtle)',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                <div
                  onClick={() => handleToggle(p.nodeId)}
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    border: isChecked ? '1.5px solid var(--blue-primary)' : '1.5px solid #D1D5DB',
                    backgroundColor: isChecked ? 'var(--blue-primary)' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isChecked && <Check size={11} strokeWidth={3} color="#FFFFFF" />}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.originalName}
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
                    {p.finalName}
                  </span>
                </div>
              </div>

              {/* Source Tag Badge */}
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 500,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: !p.isEdited && p.source === 'ai' ? '#EFF6FF' : 'var(--bg-subtle)',
                  color: !p.isEdited && p.source === 'ai' ? '#1D4ED8' : 'var(--text-muted)',
                  border: '1px solid var(--border-main)',
                  flexShrink: 0,
                }}
              >
                {p.isEdited || p.source === 'manual' ? 'Manual' : p.source === 'ai' ? 'AI' : 'Dictionary'}
              </span>
            </div>
          );
        })}

        {filteredProposals.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No proposals match the selected filter.
          </div>
        )}
      </div>

      {/* 6. Action Footer */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button
          variant="secondary"
          style={{ flex: 1 }}
          onClick={onBack}
        >
          Back
        </Button>
        <Button
          style={{ flex: 1.5 }}
          onClick={handleApplyClick}
          disabled={selectedCount === 0}
        >
          Apply {selectedCount} changes
        </Button>
      </div>
    </div>
  );
};
