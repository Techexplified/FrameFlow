import React, { useEffect, useState } from 'react';
import {
  CanvasCounts,
  HistoryOperation,
  NamingProfile,
  NeedsReviewProposal,
  PluginSettings,
  PluginToUIMessage,
  RenameProposal,
  ScanResultsData,
  ScanScope,
  ScanStatsSnapshot,
  ScreenView,
  UIToPluginMessage,
  UndoConflictCheckResult,
} from '../src/shared/types';
import { HomeScreen } from './components/home/HomeScreen';
import { Step1ScopeScreen } from './components/step1-scope/Step1ScopeScreen';
import { Step2ScanResultsScreen } from './components/step2-results/Step2ScanResultsScreen';
import { Step3ReviewQueueScreen } from './components/step3-review/Step3ReviewQueueScreen';
import { Step4PreviewChangesScreen } from './components/step4-preview/Step4PreviewChangesScreen';
import { Step5CompletionScreen } from './components/step5-complete/Step5CompletionScreen';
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
  const [reviewedItems, setReviewedItems] = useState<NeedsReviewProposal[]>([]);
  const [lastOperation, setLastOperation] = useState<HistoryOperation | null>(null);
  const [historyInitialOpId, setHistoryInitialOpId] = useState<string | null>(null);
  const [conflictResult, setConflictResult] = useState<UndoConflictCheckResult | null>(null);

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
          setReviewedItems([]);
          setCurrentScreen('STEP_2_SCAN_RESULTS');
          break;
        case 'APPLY_COMPLETE':
          setHistory((prev) => [msg.operation, ...prev].slice(0, 20));
          setLastOperation(msg.operation);
          setCurrentScreen('STEP_5_COMPLETE');
          break;
        case 'SETTINGS_SAVED':
          setSettings(msg.settings);
          break;
        case 'UNDO_CONFLICTS_READY':
          setConflictResult(msg.result);
          break;
        case 'UNDO_COMPLETE':
          setHistory((prev) =>
            prev.map((h) => (h.id === msg.operationId ? { ...h, isUndone: true } : h))
          );
          setLastOperation((prev) =>
            prev && prev.id === msg.operationId ? { ...prev, isUndone: true } : prev
          );
          setConflictResult(null);
          break;
        case 'HISTORY_OPERATION_DELETED':
          setHistory((prev) => prev.filter((h) => h.id !== msg.operationId));
          break;
        case 'HISTORY_CLEARED':
          setHistory([]);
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

  const buildScanStats = (): ScanStatsSnapshot | undefined =>
    scanResults
      ? {
          totalScanned: scanResults.totalScanned,
          alreadyStandardizedCount: scanResults.alreadyStandardizedCount,
          needsReviewTotal: scanResults.needsReview.length,
        }
      : undefined;

  const handleRenameAutomatically = (proposals: RenameProposal[]) => {
    const msg: UIToPluginMessage = {
      type: 'RENAME_AUTOMATICALLY',
      proposals,
      scope: scanResults?.scope || selectedScope,
      scanStats: buildScanStats(),
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleApplyChanges = (proposals: RenameProposal[]) => {
    const msg: UIToPluginMessage = {
      type: 'APPLY_PROPOSALS',
      proposals,
      scope: scanResults?.scope || selectedScope,
      scanStats: buildScanStats(),
    };
    parent.postMessage({ pluginMessage: msg }, '*');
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

  // Routes user from Home Recent Activity directly to that timeline's History Detail view
  const handleInspectOperationInHistory = (operationId: string) => {
    setConflictResult(null);
    setHistoryInitialOpId(operationId);
    setCurrentScreen('HISTORY');
  };

  const handleCheckUndoConflicts = (operationId: string) => {
    const msg: UIToPluginMessage = {
      type: 'CHECK_UNDO_CONFLICTS',
      operationId,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleConfirmUndo = (operationId: string) => {
    const msg: UIToPluginMessage = {
      type: 'UNDO_OPERATION',
      operationId,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleDeleteHistoryOperation = (operationId: string) => {
    const msg: UIToPluginMessage = {
      type: 'DELETE_HISTORY_OPERATION',
      operationId,
    };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  const handleClearAllHistory = () => {
    const msg: UIToPluginMessage = { type: 'CLEAR_HISTORY' };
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

  const handleUpdateNeedsReview = (updatedItems: NeedsReviewProposal[]) => {
    setScanResults((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        needsReview: updatedItems,
      };
    });
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {currentScreen === 'HOME' && (
        <HomeScreen
          counts={counts}
          activeProfile={activeProfile}
          recentHistory={history[0]}
          historyCount={history.length}
          onNavigate={(screen) => {
            if (screen === 'HISTORY') {
              setHistoryInitialOpId(null);
              setConflictResult(null);
            }
            setCurrentScreen(screen);
          }}
          onScanDirectly={(scope) => handleScan(scope, true)}
          onQuickUndo={handleInspectOperationInHistory}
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

      {currentScreen === 'STEP_3_REVIEW_QUEUE' && scanResults && (
        <Step3ReviewQueueScreen
          needsReview={scanResults.needsReview}
          activeProfile={activeProfile}
          onBack={() => setCurrentScreen('STEP_2_SCAN_RESULTS')}
          onUpdateItems={handleUpdateNeedsReview}
          onCompleteReview={(updated) => {
            handleUpdateNeedsReview(updated);
            setReviewedItems(updated);
            setCurrentScreen('STEP_4_PREVIEW_CHANGES');
          }}
          onSkipReview={() => {
            setReviewedItems([]);
            setCurrentScreen('STEP_4_PREVIEW_CHANGES');
          }}
        />
      )}

      {currentScreen === 'STEP_4_PREVIEW_CHANGES' && scanResults && (
        <Step4PreviewChangesScreen
          autoFixable={scanResults.autoFixable}
          reviewedItems={reviewedItems}
          onBack={() =>
            setCurrentScreen(
              scanResults.needsReview.length > 0
                ? 'STEP_3_REVIEW_QUEUE'
                : 'STEP_2_SCAN_RESULTS'
            )
          }
          onApply={handleApplyChanges}
        />
      )}

      {currentScreen === 'STEP_5_COMPLETE' && lastOperation && (
        <Step5CompletionScreen
          operation={lastOperation}
          activeProfile={activeProfile}
          onDone={() => {
            setScanResults(null);
            setReviewedItems([]);
            setLastOperation(null);
            setCurrentScreen('HOME');
          }}
          onViewInHistory={(opId) => {
            setScanResults(null);
            setReviewedItems([]);
            handleInspectOperationInHistory(opId);
          }}
        />
      )}

      {currentScreen === 'HISTORY' && (
        <HistoryScreen
          history={history}
          initialSelectedOperationId={historyInitialOpId}
          conflictResult={conflictResult}
          onBack={() => {
            setHistoryInitialOpId(null);
            setConflictResult(null);
            setCurrentScreen('HOME');
          }}
          onCheckUndoConflicts={handleCheckUndoConflicts}
          onConfirmUndo={handleConfirmUndo}
          onDeleteOperation={handleDeleteHistoryOperation}
          onClearAllHistory={handleClearAllHistory}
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
