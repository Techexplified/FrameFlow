import React, { useState, useEffect } from 'react';
import { HistoryOperation, UndoConflictCheckResult } from '../../../src/shared/types';
import { HistoryListView } from './HistoryListView';
import { HistoryDetailView } from './HistoryDetailView';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { exportHistoryReport, ExportFormat } from './exportUtils';
import { AlertTriangle, Trash2, CheckCircle2, Download, FileSpreadsheet, FileText, Code } from 'lucide-react';

interface HistoryScreenProps {
  history: HistoryOperation[];
  initialSelectedOperationId?: string | null;
  conflictResult: UndoConflictCheckResult | null;
  onBack: () => void;
  onCheckUndoConflicts: (operationId: string) => void;
  onConfirmUndo: (operationId: string) => void;
  onDeleteOperation: (operationId: string) => void;
  onClearAllHistory: () => void;
}

type DeleteTarget =
  | { type: 'single'; operationId: string }
  | { type: 'all' }
  | null;

type ExportTarget =
  | { type: 'all' }
  | { type: 'single'; operation: HistoryOperation }
  | null;

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  initialSelectedOperationId = null,
  conflictResult,
  onBack,
  onCheckUndoConflicts,
  onConfirmUndo,
  onDeleteOperation,
  onClearAllHistory,
}) => {
  const [selectedOperationId, setSelectedOperationId] = useState<string | null>(
    initialSelectedOperationId
  );
  const [undoModalOpId, setUndoModalOpId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [exportTarget, setExportTarget] = useState<ExportTarget>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOperationId(initialSelectedOperationId);
  }, [initialSelectedOperationId]);

  const selectedOperation = history.find((op) => op.id === selectedOperationId) || null;

  // Whenever user enters Detail View for an active timeline, run a live canvas conflict check
  useEffect(() => {
    if (selectedOperation && !selectedOperation.isUndone) {
      onCheckUndoConflicts(selectedOperation.id);
    }
  }, [selectedOperation?.id, selectedOperation?.isUndone]);

  // Auto-hide toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleConfirmExportFormat = (format: ExportFormat) => {
    if (!exportTarget) return;

    const isGlobal = exportTarget.type === 'all';
    const ops = isGlobal ? history : [exportTarget.operation];
    const { filename } = exportHistoryReport(ops, format, isGlobal);

    setExportTarget(null);
    showToast(`Exported ${filename} & copied`);
  };

  const handleExportAll = () => {
    setExportTarget({ type: 'all' });
  };

  const handleExportOperation = (op: HistoryOperation) => {
    setExportTarget({ type: 'single', operation: op });
  };

  const handleOpenUndoModal = (operationId: string) => {
    onCheckUndoConflicts(operationId);
    setUndoModalOpId(operationId);
  };

  const handleExecuteUndo = () => {
    if (!undoModalOpId) return;
    const opId = undoModalOpId;
    const activeCheck = conflictResult?.operationId === opId ? conflictResult : null;

    onConfirmUndo(opId);
    setUndoModalOpId(null);

    if (activeCheck) {
      const skipped = activeCheck.changedCount + activeCheck.deletedCount;
      if (skipped > 0) {
        showToast(`Undone ${activeCheck.readyCount} layers (${skipped} skipped)`);
      } else {
        showToast(`Undone ${activeCheck.readyCount} layer names`);
      }
    } else {
      showToast('Undo completed');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'single') {
      onDeleteOperation(deleteTarget.operationId);
      if (selectedOperationId === deleteTarget.operationId) {
        setSelectedOperationId(null);
      }
      showToast('History timeline deleted');
    } else {
      onClearAllHistory();
      setSelectedOperationId(null);
      showToast('All history cleared');
    }
    setDeleteTarget(null);
  };

  const undoTargetOp = history.find((op) => op.id === undoModalOpId) || null;
  const activeUndoConflict =
    undoTargetOp && conflictResult?.operationId === undoTargetOp.id ? conflictResult : null;
  const undoSkippedTotal = activeUndoConflict
    ? activeUndoConflict.changedCount + activeUndoConflict.deletedCount
    : 0;

  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Main View: Master Queue List OR Step 4-style Detail View */}
      {selectedOperation ? (
        <HistoryDetailView
          operation={selectedOperation}
          conflictResult={conflictResult}
          onBackToList={() => setSelectedOperationId(null)}
          onRequestUndo={handleOpenUndoModal}
          onRequestDelete={(opId) => setDeleteTarget({ type: 'single', operationId: opId })}
          onExportOperation={handleExportOperation}
        />
      ) : (
        <HistoryListView
          history={history}
          onBack={onBack}
          onSelectOperation={(opId) => setSelectedOperationId(opId)}
          onRequestDeleteOperation={(opId) => setDeleteTarget({ type: 'single', operationId: opId })}
          onRequestClearAll={() => setDeleteTarget({ type: 'all' })}
          onExportAll={handleExportAll}
        />
      )}

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div
          style={{
            position: 'absolute',
            bottom: '74px',
            left: '16px',
            right: '16px',
            backgroundColor: '#111827',
            color: '#FFFFFF',
            padding: '9px 12px',
            borderRadius: 'var(--radius-md)',
            fontSize: '11px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
            zIndex: 40,
          }}
        >
          <CheckCircle2 size={14} color="#34D399" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{toastMessage}</span>
        </div>
      )}

      {/* Modal 1: Undo Warning Modal with Pre-flight Skipped Layers Summary */}
      {undoTargetOp && (
        <div
          onClick={() => setUndoModalOpId(null)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(17, 24, 39, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '320px',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              padding: '16px',
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--warning-bg)',
                  color: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={16} />
              </div>
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Undo rename changes?
                </h2>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {undoTargetOp.scopeLabel} &bull; {undoTargetOp.timestamp}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Once undone, this action <strong style={{ color: 'var(--text-primary)' }}>cannot be reverted</strong> from FrameFlow History, and the timeline will remain marked as already undone.
            </p>

            {/* Live Pre-flight Canvas Summary */}
            <div
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-subtle)',
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Layers to revert</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {activeUndoConflict ? activeUndoConflict.readyCount : '...'}
                </span>
              </div>

              {activeUndoConflict && undoSkippedTotal > 0 && (
                <div
                  style={{
                    marginTop: '2px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--warning-bg)',
                    border: '1px solid var(--warning-border)',
                    color: 'var(--warning-text)',
                    fontSize: '11px',
                    lineHeight: 1.4,
                  }}
                >
                  <strong>
                    Skipping {undoSkippedTotal} layer{undoSkippedTotal === 1 ? '' : 's'}
                  </strong>{' '}
                  ({activeUndoConflict.changedCount} changed since, {activeUndoConflict.deletedCount} deleted).
                </div>
              )}

              {activeUndoConflict && activeUndoConflict.readyCount === 0 && (
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  No untouched layers left to revert. Confirming will mark this timeline as undone.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
              <Button
                variant="secondary"
                style={{ flex: 1, height: '38px' }}
                onClick={() => setUndoModalOpId(null)}
              >
                Cancel
              </Button>
              <button
                onClick={handleExecuteUndo}
                style={{
                  flex: 1.2,
                  height: '38px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Confirm undo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Timeline / Clear All Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(17, 24, 39, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '320px',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              padding: '16px',
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Trash2 size={15} />
              </div>
              <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {deleteTarget.type === 'all' ? 'Clear all history?' : 'Delete history timeline?'}
              </h2>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
              {deleteTarget.type === 'all'
                ? 'This will remove all saved history logs. Layer names currently on your Figma canvas will not be modified.'
                : 'This will remove this timeline entry from History. Layer names currently on your Figma canvas will not be modified.'}
            </p>

            <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
              <Button
                variant="secondary"
                style={{ flex: 1, height: '38px' }}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <button
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  height: '38px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {deleteTarget.type === 'all' ? 'Clear all' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Export Format Picker Modal (CSV / Markdown / JSON) */}
      {exportTarget && (
        <div
          onClick={() => setExportTarget(null)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(17, 24, 39, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '320px',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              padding: '16px',
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--blue-badge-bg)',
                  color: 'var(--blue-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Download size={15} />
              </div>
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  {exportTarget.type === 'all' ? 'Export full history' : 'Export timeline report'}
                </h2>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Downloads file &amp; copies to clipboard
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                {
                  format: 'csv' as ExportFormat,
                  title: 'CSV (.csv)',
                  desc: 'Best for Excel, Google Sheets & Notion',
                  badge: 'Recommended',
                  icon: FileSpreadsheet,
                },
                {
                  format: 'md' as ExportFormat,
                  title: 'Markdown (.md)',
                  desc: 'Best for Notion docs, Slack & GitHub PRs',
                  icon: FileText,
                },
                {
                  format: 'json' as ExportFormat,
                  title: 'JSON (.json)',
                  desc: 'Best for developer scripts & automation',
                  icon: Code,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.format}
                    onClick={() => handleConfirmExportFormat(opt.format)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-main)',
                      backgroundColor: 'var(--bg-card)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'border-color 0.15s ease, background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--blue-primary)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-subtle)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-main)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-card)';
                    }}
                  >
                    <div
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--blue-primary)',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={15} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {opt.title}
                        </span>
                        {opt.badge && <Badge variant="blue">{opt.badge}</Badge>}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '1px' }}>
                        {opt.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button
              variant="secondary"
              fullWidth
              style={{ height: '38px' }}
              onClick={() => setExportTarget(null)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
