import React, { useState } from 'react';
import {
  HistoryOperation,
  UndoConflictCheckResult,
  UIToPluginMessage,
} from '../../../src/shared/types';
import { Header } from '../common/Header';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { AlertTriangle, CheckCircle2, Download, Trash2 } from 'lucide-react';

interface HistoryDetailViewProps {
  operation: HistoryOperation;
  conflictResult: UndoConflictCheckResult | null;
  onBackToList: () => void;
  onRequestUndo: (operationId: string) => void;
  onRequestDelete: (operationId: string) => void;
  onExportOperation: (operation: HistoryOperation) => void;
}

export const HistoryDetailView: React.FC<HistoryDetailViewProps> = ({
  operation,
  conflictResult,
  onBackToList,
  onRequestUndo,
  onRequestDelete,
  onExportOperation,
}) => {
  const [filter, setFilter] = useState<'all' | 'dictionary' | 'ai' | 'manual'>('all');

  const statusMap = new Map(
    (conflictResult?.operationId === operation.id ? conflictResult.layerStatuses : []).map(
      (s) => [s.nodeId, s]
    )
  );

  const skippedCount =
    conflictResult && conflictResult.operationId === operation.id
      ? conflictResult.changedCount + conflictResult.deletedCount
      : 0;

  const filteredChanges = operation.changes.filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'dictionary') {
      return (c.source === 'dictionary' || c.source === 'token') && !c.isEdited;
    }
    if (filter === 'ai') return c.source === 'ai' && !c.isEdited;
    if (filter === 'manual') return c.source === 'manual' || Boolean(c.isEdited);
    return true;
  });

  const handleHighlight = (nodeId: string, isDeleted: boolean) => {
    if (isDeleted) return;
    const msg: UIToPluginMessage = { type: 'HIGHLIGHT_NODE', nodeId };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header */}
      <Header subtitleRight="History detail" onBack={onBackToList} />

      {/* 2. Title & Meta */}
      <div
        style={{
          padding: '4px 16px 10px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1
              style={{
                fontSize: '16px',
                fontWeight: 700,
                letterSpacing: '-0.3px',
                color: 'var(--text-primary)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {operation.scopeLabel} &bull; {operation.renamedCount} renamed
            </h1>
            {operation.isUndone && <Badge variant="green">Undone</Badge>}
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
            {operation.timestamp}
            {operation.reviewedCount > 0 && ` \u2022 ${operation.reviewedCount} manual`}
            {operation.aiCount > 0 && ` \u2022 ${operation.aiCount} AI`}
          </p>
        </div>

        <button
          onClick={() => onRequestDelete(operation.id)}
          title="Delete this timeline"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-main)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* 3. Live Conflict Warning Banner (only if not yet undone and layers changed/deleted since) */}
      {!operation.isUndone && skippedCount > 0 && (
        <div style={{ padding: '0 16px 10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 10px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--warning-bg)',
              border: '1px solid var(--warning-border)',
              color: 'var(--warning-text)',
              fontSize: '11px',
              lineHeight: 1.4,
            }}
          >
            <AlertTriangle size={14} style={{ flexShrink: 0 }} />
            <span>
              {skippedCount} layer{skippedCount === 1 ? '' : 's'} changed or deleted since. They will be skipped on undo.
            </span>
          </div>
        </div>
      )}

      {/* 4. Segmented Control Filter Tabs (Matching Step 4) */}
      <div style={{ padding: '0 16px 10px' }}>
        <div
          style={{
            display: 'flex',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-subtle)',
            padding: '3px',
            border: '1px solid var(--border-main)',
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

      {/* 5. Detailed Changes List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0 16px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {filteredChanges.map((change, idx) => {
          const liveStatus = !operation.isUndone ? statusMap.get(change.nodeId) : undefined;
          const isDeleted = liveStatus?.status === 'deleted';
          const isChanged = liveStatus?.status === 'changed';

          const sourceLabel = change.isEdited || change.source === 'manual'
            ? 'Manual'
            : change.source === 'ai'
            ? 'AI'
            : change.source === 'dictionary' || change.source === 'token'
            ? 'Dictionary'
            : 'Renamed';

          return (
            <div
              key={`${change.nodeId}-${idx}`}
              onClick={() => handleHighlight(change.nodeId, isDeleted)}
              title={isDeleted ? 'Layer was deleted from canvas' : 'Click to locate layer on canvas'}
              style={{
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-main)',
                backgroundColor: isDeleted || isChanged ? 'var(--bg-subtle)' : 'var(--bg-card)',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                cursor: isDeleted ? 'default' : 'pointer',
                opacity: isDeleted ? 0.72 : 1,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
                <span
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {change.oldName}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-family-mono)',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    textDecoration: isDeleted ? 'line-through' : 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {change.newName}
                </span>
                {isChanged && liveStatus?.currentName && (
                  <span style={{ fontSize: '10px', color: 'var(--warning-text)' }}>
                    Now: {liveStatus.currentName}
                  </span>
                )}
              </div>

              {/* Right Pill Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                {isDeleted ? (
                  <Badge variant="warning">Deleted</Badge>
                ) : isChanged ? (
                  <Badge variant="warning">Changed</Badge>
                ) : (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 500,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: sourceLabel === 'AI' ? '#EFF6FF' : 'var(--bg-subtle)',
                      color: sourceLabel === 'AI' ? '#1D4ED8' : 'var(--text-muted)',
                      border: '1px solid var(--border-main)',
                    }}
                  >
                    {sourceLabel}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filteredChanges.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No changes match the selected filter.
          </div>
        )}
      </div>

      {/* 6. Sticky Footer: Specific Export + Undo / Already Undone */}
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
          style={{ width: '98px' }}
          onClick={() => onExportOperation(operation)}
        >
          <Download size={13} />
          Export
        </Button>

        {operation.isUndone ? (
          <button
            disabled
            style={{
              flex: 1,
              height: '42px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--badge-green-bg)',
              color: 'var(--badge-green-text)',
              border: '1px solid #A7F3D0',
              fontSize: '12px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'default',
            }}
          >
            <CheckCircle2 size={14} />
            Already undone
          </button>
        ) : (
          <Button
            style={{ flex: 1 }}
            onClick={() => onRequestUndo(operation.id)}
          >
            Undo changes
          </Button>
        )}
      </div>
    </div>
  );
};
