import React, { useEffect, useState } from 'react';
import {
  CanvasCounts,
  HistoryOperation,
  NamingProfile,
  PluginSettings,
  PluginToUIMessage,
  RenameProposal,
  ScanResultsData,
  ScanScope,
  ScreenView,
  UIToPluginMessage,
} from '../src/shared/types';
import { HomeScreen } from './components/home/HomeScreen';
import { Step1ScopeScreen } from './components/step1-scope/Step1ScopeScreen';
import { Step2ScanResultsScreen } from './components/step2-results/Step2ScanResultsScreen';
import { HistoryScreen } from './components/history/HistoryScreen';
import { SettingsScreen, NAMING_PROFILES } from './components/settings/SettingsScreen';

const DEFAULT_COUNTS: CanvasCounts = {
  selection: 0,
  page: 0,
  file: 0,
  lockedCount: 0,
};

const DEFAULT_SETTINGS: PluginSettings = {
  profileId: 'standard-ui',
  customMappings: [
    { from: 'prof_pic', to: 'Image/Profile' },
    { from: 'hdr_nav', to: 'Navigation/Header' },
  ],
  askBeforeSave: true,
};

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenView>('HOME');
  const [counts, setCounts] = useState<CanvasCounts>(DEFAULT_COUNTS);
  const [settings, setSettings] = useState<PluginSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<HistoryOperation[]>([]);
  const [selectedScope, setSelectedScope] = useState<ScanScope>('file');

  const [excludedAreaNames, setExcludedAreaNames] = useState<string[]>([]);
  const [excludedAreaIds, setExcludedAreaIds] = useState<string[]>([]);
  const [excludedAreaLayerCount, setExcludedAreaLayerCount] = useState<number>(0);
  const [scanResults, setScanResults] = useState<ScanResultsData | null>(null);

  const activeProfile: NamingProfile =
    NAMING_PROFILES.find((p) => p.id === settings.profileId) || NAMING_PROFILES[0];

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const msg: PluginToUIMessage = event.data?.pluginMessage;
      if (!msg) return;

      switch (msg.type) {
        case 'INITIAL_DATA':
          setCounts(msg.counts);
          if (msg.settings) setSettings(msg.settings);
          if (Array.isArray(msg.history)) setHistory(msg.history);
          break;
        case 'CANVAS_INFO':
          setCounts(msg.counts);
          break;
        case 'EXCLUDE_AREA_CHOSEN':
          setExcludedAreaNames(msg.areaNames);
          setExcludedAreaIds(msg.areaIds);
          setExcludedAreaLayerCount(msg.layerCount);
          break;
        case 'EXCLUDE_AREA_CLEARED':
          setExcludedAreaNames([]);
          setExcludedAreaIds([]);
          setExcludedAreaLayerCount(0);
          break;
        case 'SCAN_RESULTS_READY':
          setScanResults(msg.results);
          setCurrentScreen('STEP_2_SCAN_RESULTS');
          break;
        case 'APPLY_COMPLETE':
          setHistory((prev) => [msg.operation, ...prev]);
          break;
        case 'SETTINGS_SAVED':
          setSettings(msg.settings);
          break;
        case 'UNDO_COMPLETE':
          setHistory((prev) =>
            prev.map((h) => (h.id === msg.operationId ? { ...h, isUndone: true } : h))
          );
          break;
      }
    };

    window.addEventListener('message', handleMessage);

    // Request full initial state from plugin clientStorage & canvas
    const initMsg: UIToPluginMessage = { type: 'GET_INITIAL_DATA' };
    parent.postMessage({ pluginMessage: initMsg }, '*');

    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleScan = (
    scope: ScanScope,
    excludeLocked: boolean = true,
    excludeAreaIds: string[] = []
  ) => {
    setSelectedScope(scope);
    const msg: UIToPluginMessage = {
      type: 'SCAN_AND_PROPOSE',
      options: { scope, excludeLocked, excludeAreaIds },
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleRenameAutomatically = (proposals: RenameProposal[]) => {
    const msg: UIToPluginMessage = {
      type: 'RENAME_AUTOMATICALLY',
      proposals,
      scope: scanResults?.scope || selectedScope,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
    setCurrentScreen('HOME');
  };

  const handlePickExcludeArea = () => {
    const msg: UIToPluginMessage = { type: 'PICK_EXCLUDE_AREA' };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleClearExcludeArea = () => {
    setExcludedAreaNames([]);
    setExcludedAreaIds([]);
    setExcludedAreaLayerCount(0);
    const msg: UIToPluginMessage = { type: 'CLEAR_EXCLUDE_AREA' };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleQuickUndo = (operationId: string) => {
    const msg: UIToPluginMessage = {
      type: 'UNDO_OPERATION',
      operationId,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleSaveSettings = (newSettings: PluginSettings) => {
    setSettings(newSettings);
    const msg: UIToPluginMessage = {
      type: 'SAVE_SETTINGS',
      settings: newSettings,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {currentScreen === 'HOME' && (
        <HomeScreen
          counts={counts}
          activeProfile={activeProfile}
          recentHistory={history[0]}
          historyCount={history.length}
          onNavigate={(screen) => setCurrentScreen(screen)}
          onScanDirectly={(scope) => handleScan(scope, true)}
          onQuickUndo={handleQuickUndo}
        />
      )}

      {currentScreen === 'STEP_1_SCOPE' && (
        <Step1ScopeScreen
          counts={counts}
          activeProfile={activeProfile}
          initialScope={selectedScope}
          excludedAreaNames={excludedAreaNames}
          excludedAreaIds={excludedAreaIds}
          excludedAreaLayerCount={excludedAreaLayerCount}
          onBack={() => setCurrentScreen('HOME')}
          onScan={(scope, excludeLocked, areaIds) => handleScan(scope, excludeLocked, areaIds)}
          onPickExcludeArea={handlePickExcludeArea}
          onClearExcludeArea={handleClearExcludeArea}
          onOpenSettings={() => setCurrentScreen('SETTINGS')}
        />
      )}

      {currentScreen === 'STEP_2_SCAN_RESULTS' && scanResults && (
        <Step2ScanResultsScreen
          results={scanResults}
          onBack={() => setCurrentScreen('STEP_1_SCOPE')}
          onReviewQueue={() => setCurrentScreen('STEP_3_REVIEW_QUEUE')}
          onPreviewChanges={() => setCurrentScreen('STEP_4_PREVIEW_CHANGES')}
          onDone={() => setCurrentScreen('HOME')}
          onRenameAutomatically={handleRenameAutomatically}
        />
      )}

      {currentScreen === 'HISTORY' && (
        <HistoryScreen
          history={history}
          onBack={() => setCurrentScreen('HOME')}
          onUndo={handleQuickUndo}
        />
      )}

      {currentScreen === 'SETTINGS' && (
        <SettingsScreen
          settings={settings}
          onBack={() => setCurrentScreen('HOME')}
          onSaveSettings={handleSaveSettings}
        />
      )}
    </div>
  );
};
