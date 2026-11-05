import React, { useState } from 'react';
import { CanvasCounts, NamingProfile, ScanScope } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { LayoutGrid, FileText, Folder, X } from 'lucide-react';

interface Step1ScopeScreenProps {
  counts: CanvasCounts;
  activeProfile: NamingProfile;
  initialScope?: ScanScope;
  excludedAreaNames?: string[];
  excludedAreaIds?: string[];
  excludedAreaLayerCount?: number;
  onBack: () => void;
  onScan: (scope: ScanScope, excludeLocked: boolean, excludeAreaIds: string[]) => void;
  onPickExcludeArea: () => void;
  onClearExcludeArea: () => void;
  onOpenSettings: () => void;
}

export const Step1ScopeScreen: React.FC<Step1ScopeScreenProps> = ({
  counts,
  activeProfile,
  initialScope = 'file',
  excludedAreaNames = [],
  excludedAreaIds = [],
  excludedAreaLayerCount = 0,
  onBack,
  onScan,
  onPickExcludeArea,
  onClearExcludeArea,
  onOpenSettings,
}) => {
  const [selectedScope, setSelectedScope] = useState<ScanScope>(
    initialScope === 'selection' && counts.selection === 0 ? 'page' : initialScope
  );
  const [excludeLocked, setExcludeLocked] = useState<boolean>(true);
  const [excludeCustomArea, setExcludeCustomArea] = useState<boolean>(excludedAreaIds.length > 0);

  const isSelectionDisabled = counts.selection === 0;

  // Dynamically calculate locked layers for the actively selected scope
  const lockedCountForScope =
    selectedScope === 'selection'
      ? counts.lockedByScope?.selection ?? counts.lockedCount
      : selectedScope === 'page'
      ? counts.lockedByScope?.page ?? counts.lockedCount
      : counts.lockedByScope?.file ?? counts.lockedCount;

  // Calculate scope total
  const scopeTotal =
    selectedScope === 'selection'
      ? counts.selection
      : selectedScope === 'page'
      ? counts.page
      : counts.file;

  // Calculate net layers to rename after applying exclusions
  let netLayers = scopeTotal;
  if (excludeLocked) {
    netLayers = Math.max(0, netLayers - lockedCountForScope);
  }
  if (excludeCustomArea && excludedAreaIds.length > 0) {
    netLayers = Math.max(0, netLayers - excludedAreaLayerCount);
  }

  // Detect conflict where user selected the exact same area as their scope and excluded it
  const isAllExcluded = scopeTotal > 0 && netLayers === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with back button & Step 1 of 5 */}
      <Header subtitleRight="Step 1 of 5" onBack={onBack} />

      {/* 2. 5-segment progress bar */}
      <ProgressBar currentStep={1} />

      {/* 3. Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Title & subtitle */}
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            What do you want to rename?
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Choose where FrameFlow should look for layers.
          </p>
        </div>

        {/* Scope Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Option 1: Selected layers */}
          <div
            onClick={() => !isSelectionDisabled && setSelectedScope('selection')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-card)',
              border: selectedScope === 'selection' ? '1.5px solid var(--border-card-active)' : '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              cursor: isSelectionDisabled ? 'not-allowed' : 'pointer',
              opacity: isSelectionDisabled ? 0.6 : 1,
              transition: 'border-color 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  border: selectedScope === 'selection' ? '5px solid var(--blue-primary)' : '1.5px solid var(--border-main)',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-squircle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                <LayoutGrid size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Selected layers</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Only what you have selected</div>
              </div>
            </div>
            <Badge variant="gray">{counts.selection} layers</Badge>
          </div>

          {/* Option 2: Current page */}
          <div
            onClick={() => setSelectedScope('page')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-card)',
              border: selectedScope === 'page' ? '1.5px solid var(--border-card-active)' : '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              cursor: 'pointer',
              transition: 'border-color 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  border: selectedScope === 'page' ? '5px solid var(--blue-primary)' : '1.5px solid var(--border-main)',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-squircle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                <FileText size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Current page</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>All layers on this page</div>
              </div>
            </div>
            <Badge variant="gray">{counts.page} layers</Badge>
          </div>

          {/* Option 3: Entire file */}
          <div
            onClick={() => setSelectedScope('file')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-card)',
              border: selectedScope === 'file' ? '1.5px solid var(--border-card-active)' : '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              cursor: 'pointer',
              transition: 'border-color 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  border: selectedScope === 'file' ? '5px solid var(--blue-primary)' : '1.5px solid var(--border-main)',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-squircle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                <Folder size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Entire file</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>All pages you can access</div>
              </div>
            </div>
            <Badge variant={selectedScope === 'file' ? 'blue' : 'gray'}>{counts.file} layers</Badge>
          </div>
        </div>

        {/* Exclude Section */}
        <div>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: '10px',
            }}
          >
            Exclude
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Locked layers */}
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  checked={excludeLocked}
                  onChange={(e) => setExcludeLocked(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: 'var(--blue-primary)', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '12px', color: 'var(--text-primary)' }}>Locked layers</span>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                {lockedCountForScope} layers
              </span>
            </label>

            {/* Areas I choose on canvas */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={excludeCustomArea}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    setExcludeCustomArea(nextVal);
                    if (nextVal && excludedAreaIds.length === 0) {
                      onPickExcludeArea();
                    }
                  }}
                  style={{ width: '15px', height: '15px', accentColor: 'var(--blue-primary)', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                  Areas I choose on the canvas
                </span>
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {excludedAreaNames.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearExcludeArea();
                      setExcludeCustomArea(false);
                    }}
                    title="Clear excluded area"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px',
                      fontSize: '10px',
                      color: 'var(--danger-color)',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <X size={12} /> Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onPickExcludeArea}
                  style={{
                    fontSize: '11px',
                    color: 'var(--blue-primary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {excludedAreaNames.length > 0
                    ? `${excludedAreaNames.length} selected`
                    : 'Choose'}
                </button>
              </div>
            </div>

            {excludedAreaNames.length > 0 && excludeCustomArea && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-main)',
                  fontSize: '11px',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>
                  Skipping: <strong style={{ color: 'var(--text-primary)' }}>{excludedAreaNames.join(', ')}</strong>{' '}
                  ({excludedAreaLayerCount} layers)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearExcludeArea();
                    setExcludeCustomArea(false);
                  }}
                  style={{ color: 'var(--danger-color)', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            )}

            {isAllExcluded && (
              <div
                style={{
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--warning-bg)',
                  border: '1px solid var(--warning-border)',
                  color: 'var(--warning-text)',
                  fontSize: '10px',
                }}
              >
                ⚠️ All layers in your chosen scope are excluded. Select another scope or clear exclusions.
              </div>
            )}
          </div>
        </div>

        {/* Naming Profile Card */}
        <div
          onClick={onOpenSettings}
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

      {/* 4. Bottom Action */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button
          fullWidth
          disabled={netLayers === 0}
          onClick={() =>
            onScan(
              selectedScope,
              excludeLocked,
              excludeCustomArea ? excludedAreaIds : []
            )
          }
        >
          {netLayers > 0
            ? `Scan & rename (${netLayers} layers)`
            : 'No layers to rename in this scope'}
        </Button>
      </div>
    </div>
  );
};
