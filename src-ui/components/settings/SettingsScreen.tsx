import React, { useState } from 'react';
import { CustomMapping, NamingProfile, NamingProfileId, PluginSettings } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Toggle } from '../common/Toggle';
import { Plus } from 'lucide-react';

interface SettingsScreenProps {
  settings: PluginSettings;
  onBack: () => void;
  onSaveSettings: (settings: PluginSettings) => void;
}

export const NAMING_PROFILES: NamingProfile[] = [
  {
    id: 'standard-ui',
    name: 'Standard UI',
    format: 'Category/Name/Variant',
    example: 'Button/Primary',
    isDefault: true,
  },
  {
    id: 'dev-friendly',
    name: 'Developer-friendly',
    format: 'kebab-case',
    example: 'button-primary',
  },
  {
    id: 'design-system',
    name: 'Design system',
    format: 'Category/Name/Variant/Default',
    example: 'Button/Primary/Default',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    format: 'Clean Title Case',
    example: 'Primary Button',
  },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onBack,
  onSaveSettings,
}) => {
  const [selectedId, setSelectedId] = useState<NamingProfileId>(settings.profileId);
  const [customMappings, setCustomMappings] = useState<CustomMapping[]>(settings.customMappings);
  const [askBeforeSave, setAskBeforeSave] = useState<boolean>(settings.askBeforeSave);
  const [newAbbr, setNewAbbr] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [isAddingMapping, setIsAddingMapping] = useState(false);

  const handleSave = () => {
    onSaveSettings({
      profileId: selectedId,
      customMappings,
      askBeforeSave,
    });
    onBack();
  };

  const handleReset = () => {
    setSelectedId('standard-ui');
    setCustomMappings([
      { from: 'prof_pic', to: 'Image/Profile' },
      { from: 'hdr_nav', to: 'Navigation/Header' },
    ]);
    setAskBeforeSave(true);
  };

  const handleRemoveMapping = (index: number) => {
    setCustomMappings((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddMapping = () => {
    if (newAbbr.trim() && newTarget.trim()) {
      setCustomMappings((prev) => [
        { from: newAbbr.trim().toLowerCase(), to: newTarget.trim() },
        ...prev,
      ]);
      setNewAbbr('');
      setNewTarget('');
      setIsAddingMapping(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header */}
      <Header subtitleRight="Settings" onBack={onBack} />

      {/* 2. Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Naming profiles
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Choose how recognized names are formatted.
          </p>
        </div>

        {/* 4 Profile Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {NAMING_PROFILES.map((p) => {
            const isSelected = selectedId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-card)',
                  border: isSelected ? '1.5px solid var(--border-card-active)' : '1px solid var(--border-main)',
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
                      border: isSelected ? '5px solid var(--blue-primary)' : '1.5px solid var(--border-main)',
                      backgroundColor: '#ffffff',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-family-mono)', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {p.example}
                    </div>
                  </div>
                </div>
                {p.isDefault && <Badge variant="blue">Default</Badge>}
              </div>
            );
          })}
        </div>

        {/* Custom Mappings Section */}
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
              Custom Mappings
            </span>
            {!isAddingMapping && (
              <button
                onClick={() => setIsAddingMapping(true)}
                style={{ fontSize: '10px', color: 'var(--blue-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}
              >
                <Plus size={12} /> Add
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {/* Add Mapping Form (Positioned at the Top) */}
            {isAddingMapping && (
              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-card)',
                  border: '1.5px solid var(--border-card-active)',
                  backgroundColor: 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '2px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
                  <input
                    autoFocus
                    placeholder="Abbr (e.g. hero_img)"
                    value={newAbbr}
                    onChange={(e) => setNewAbbr(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddMapping()}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      padding: '7px 9px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-main)',
                      fontSize: '11px',
                      fontFamily: 'var(--font-family-mono)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                  />
                  <input
                    placeholder="Standard (e.g. Image/Hero)"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddMapping()}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      padding: '7px 9px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-main)',
                      fontSize: '11px',
                      fontFamily: 'var(--font-family-mono)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingMapping(false);
                      setNewAbbr('');
                      setNewTarget('');
                    }}
                    style={{ fontSize: '11px', color: 'var(--text-secondary)', padding: '4px 8px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <Button
                    style={{ height: '32px', padding: '0 14px', fontSize: '11px' }}
                    onClick={handleAddMapping}
                    disabled={!newAbbr.trim() || !newTarget.trim()}
                  >
                    Save Mapping
                  </Button>
                </div>
              </div>
            )}

            {customMappings.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--border-main)',
                  backgroundColor: 'var(--bg-card)',
                  fontFamily: 'var(--font-family-mono)',
                  fontSize: '11px',
                }}
              >
                <span style={{ color: 'var(--text-primary)' }}>
                  {m.from} &rarr; {m.to}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveMapping(idx)}
                  style={{
                    color: '#92400e',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Toggle Option */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
            Ask before saving corrections
          </span>
          <Toggle checked={askBeforeSave} onChange={setAskBeforeSave} />
        </div>
      </div>

      {/* 3. Bottom Actions */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button variant="secondary" style={{ width: '90px' }} onClick={handleReset}>
          Reset
        </Button>
        <Button style={{ flex: 1 }} onClick={handleSave}>
          Save settings
        </Button>
      </div>
    </div>
  );
};
