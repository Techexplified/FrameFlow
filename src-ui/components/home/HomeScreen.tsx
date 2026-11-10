import React from 'react';
import { CanvasCounts, HistoryOperation, NamingProfile, ScanScope, ScreenView } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { History, Settings, Sparkles, Layers, FileText, Folder, Lock, ChevronRight, Undo2 } from 'lucide-react';

interface HomeScreenProps {
  counts: CanvasCounts;
  activeProfile: NamingProfile;
  recentHistory?: HistoryOperation;
  historyCount: number;
  onNavigate: (screen: ScreenView) => void;
  onScanDirectly: (scope: ScanScope) => void;
  onQuickUndo: (operationId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  counts,
  activeProfile,
  recentHistory,
  historyCount,
  onNavigate,
  onScanDirectly,
  onQuickUndo,
}) => {
  const hasSelection = counts.selection > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with direct access to History & Settings */}
      <Header
        subtitleRight={
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={() => onNavigate('HISTORY')}
              title="View History & Undo"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 6px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <History size={14} />
              <span>History</span>
              {historyCount > 0 && <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--blue-primary)' }} />}
            </button>
            <button
              onClick={() => onNavigate('SETTINGS')}
              title="Naming Profiles & Settings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 6px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <Settings size={14} />
              <span>Settings</span>
            </button>
          </div>
        }
      />

      {/* 2. Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Hero Action Card */}
        {hasSelection ? (
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-card)',
              border: '1.5px solid var(--border-card-active)',
              backgroundColor: 'var(--bg-card)',
              boxShadow: '0 2px 8px rgba(0, 102, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {counts.selection} layers selected
                </span>
                <Badge variant="blue">Ready</Badge>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Directly standardize selected layers using the {activeProfile.name} profile.
              </p>
            </div>

            <Button fullWidth onClick={() => onScanDirectly('selection')}>
              <Sparkles size={15} style={{ marginRight: '4px' }} />
              Rename selection ({counts.selection})
            </Button>

            <button
              onClick={() => onNavigate('STEP_1_SCOPE')}
              style={{
                fontSize: '11px',
                color: 'var(--text-secondary)',
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              or choose page/file scope in 5-step wizard &rarr;
            </button>
          </div>
        ) : (
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                Standardize your layers
              </h2>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Select layers on canvas, or run a guided scan across your current page or entire file.
              </p>
            </div>

            <Button fullWidth onClick={() => onNavigate('STEP_1_SCOPE')}>
              Start 5-step workflow &rarr;
            </Button>
          </div>
        )}

        {/* Live Document Overview (Informational stat strip without duplicate radio cards) */}
        <div>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            Document Overview
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                <FileText size={12} />
                <span style={{ fontSize: '10px' }}>Current Page</span>
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {counts.page}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                <Folder size={12} />
                <span style={{ fontSize: '10px' }}>Entire File</span>
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {counts.file}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                <Lock size={12} />
                <span style={{ fontSize: '10px' }}>Locked</span>
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {counts.lockedCount}
              </span>
            </div>
          </div>
        </div>

        {/* Recent Activity & Instant Undo */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
              }}
            >
              Recent Activity
            </span>
            {historyCount > 0 && (
              <button
                onClick={() => onNavigate('HISTORY')}
                style={{ fontSize: '10px', color: 'var(--blue-primary)', fontWeight: 600 }}
              >
                View all &rarr;
              </button>
            )}
          </div>

          {recentHistory ? (
            <div
              onClick={() => onQuickUndo(recentHistory.id)}
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {recentHistory.scopeLabel} &bull; {recentHistory.renamedCount} renamed
                </span>
                {recentHistory.isUndone ? (
                  <Badge variant="green">Undone</Badge>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickUndo(recentHistory.id);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--blue-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    <Undo2 size={12} />
                    Undo
                  </button>
                )}
              </div>

              <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                {recentHistory.timestamp}
                {recentHistory.aiCount > 0 && ` \u2022 ${recentHistory.aiCount} from AI`}
              </div>

              {recentHistory.changes.length > 0 && (
                <div
                  style={{
                    padding: '6px 8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-subtle)',
                    fontFamily: 'var(--font-family-mono)',
                    fontSize: '10px',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                  }}
                >
                  {recentHistory.changes.slice(0, 2).map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '42%' }}>{c.oldName}</span>
                      <span style={{ flexShrink: 0 }}>&rarr;</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '48%' }}>{c.newName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                textAlign: 'center',
              }}
            >
              No rename operations yet. Batch runs will appear here with 1-click undo.
            </div>
          )}
        </div>

        {/* Naming Profile Preview Card (matching wireframe 01 exactly) */}
        <div
          onClick={() => onNavigate('SETTINGS')}
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-main)',
            backgroundColor: 'var(--bg-subtle)',
            cursor: 'pointer',
            transition: 'border-color 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              Naming Profile
            </span>
            <Badge variant="blue">{activeProfile.name}</Badge>
          </div>
          <div style={{ fontSize: '12px', fontWeight: 600, fontFamily: 'var(--font-family-mono)', color: 'var(--text-primary)', marginBottom: '3px' }}>
            {activeProfile.format}
          </div>
          <div style={{ fontSize: '11px', fontFamily: 'var(--font-family-mono)', color: 'var(--text-secondary)' }}>
            {activeProfile.example}
          </div>
        </div>
      </div>
    </div>
  );
};
