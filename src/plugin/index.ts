import { scanLayers, getCanvasCounts, countNodesInAreas } from './scanner';
import { NamingEngine } from './naming/engine';
import { ValidationAndApplyEngine } from './validator';
import {
  UIToPluginMessage,
  PluginToUIMessage,
  HistoryOperation,
  PluginSettings,
  HistoryChange,
  ScanResultsData,
  UndoLayerStatus,
} from '../shared/types';

// Show UI with dimensions matching Figma plugin window
figma.showUI(__html__, {
  width: 360,
  height: 560,
  themeColors: false,
});

const namingEngine = new NamingEngine();
const applyEngine = new ValidationAndApplyEngine();

const DEFAULT_SETTINGS: PluginSettings = {
  profileId: 'standard-ui',
  customMappings: [
    { from: 'prof_pic', to: 'Image/Profile' },
    { from: 'hdr_nav', to: 'Navigation/Header' },
  ],
  askBeforeSave: true,
};

let currentSettings: PluginSettings = { ...DEFAULT_SETTINGS };
let historyList: HistoryOperation[] = [];

function sendToUI(message: PluginToUIMessage) {
  figma.ui.postMessage(message);
}

async function loadPersistedState() {
  try {
    const savedSettings = await figma.clientStorage.getAsync('frameflow_settings');
    if (savedSettings) {
      currentSettings = savedSettings;
    }

    const savedHistory = await figma.clientStorage.getAsync('frameflow_history');
    if (Array.isArray(savedHistory)) {
      historyList = savedHistory;
    }
  } catch (err) {
    console.error('Error loading clientStorage:', err);
  }
}

async function sendInitialData() {
  const counts = await getCanvasCounts();
  sendToUI({
    type: 'INITIAL_DATA',
    counts,
    settings: currentSettings,
    history: historyList,
  });
}

let debounceTimer: number | null = null;
function broadcastCanvasInfo() {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(async () => {
    debounceTimer = null;
    const counts = await getCanvasCounts();
    sendToUI({
      type: 'CANVAS_INFO',
      counts,
    });
  }, 100) as unknown as number;
}

// 1. Listen for selection changes on canvas
figma.on('selectionchange', () => {
  broadcastCanvasInfo();
});

// 2. Listen for page switching
figma.on('currentpagechange', () => {
  broadcastCanvasInfo();
});

// Initialize plugin and register documentchange safely after loadAllPagesAsync
async function initializePlugin() {
  await loadPersistedState();

  try {
    // Required by Figma in dynamic-page mode before loading multi-page counts or registering documentchange
    if (typeof figma.loadAllPagesAsync === 'function') {
      await figma.loadAllPagesAsync();
    }

    await sendInitialData();

    figma.on('documentchange', (event) => {
      const isRelevant = event.documentChanges.some(
        (change) =>
          change.type === 'CREATE' ||
          change.type === 'DELETE' ||
          (change.type === 'PROPERTY_CHANGE' &&
            (change.properties.includes('locked') || change.properties.includes('name')))
      );

      if (isRelevant) {
        broadcastCanvasInfo();
      }
    });
  } catch (err) {
    console.warn('Could not register documentchange handler:', err);
    await sendInitialData();
  }
}

initializePlugin();

// Handle incoming UI messages
figma.ui.onmessage = async (msg: UIToPluginMessage) => {
  try {
    switch (msg.type) {
      case 'GET_INITIAL_DATA': {
        await sendInitialData();
        break;
      }

      case 'SAVE_SETTINGS': {
        currentSettings = msg.settings;
        await figma.clientStorage.setAsync('frameflow_settings', currentSettings);
        sendToUI({
          type: 'SETTINGS_SAVED',
          settings: currentSettings,
        });
        figma.notify('Settings saved');
        break;
      }

      case 'CLEAR_HISTORY': {
        historyList = [];
        await figma.clientStorage.setAsync('frameflow_history', []);
        sendToUI({ type: 'HISTORY_CLEARED' });
        figma.notify('History cleared');
        break;
      }

      case 'DELETE_HISTORY_OPERATION': {
        historyList = historyList.filter((h) => h.id !== msg.operationId);
        await figma.clientStorage.setAsync('frameflow_history', historyList);
        sendToUI({
          type: 'HISTORY_OPERATION_DELETED',
          operationId: msg.operationId,
        });
        figma.notify('History entry deleted');
        break;
      }

      case 'PICK_EXCLUDE_AREA': {
        const selection = figma.currentPage.selection;
        if (selection.length > 0) {
          const areaNames = selection.map((n) => n.name);
          const areaIds = selection.map((n) => n.id);
          const layerCount = await countNodesInAreas(areaIds);
          figma.notify(`Excluded ${selection.length} area(s): ${areaNames.slice(0, 2).join(', ')} (${layerCount} layers)`);
          sendToUI({
            type: 'EXCLUDE_AREA_CHOSEN',
            areaNames,
            areaIds,
            layerCount,
          });
        } else {
          figma.notify('Select one or more frames on the canvas first, then click Choose.');
        }
        break;
      }

      case 'CLEAR_EXCLUDE_AREA': {
        sendToUI({
          type: 'EXCLUDE_AREA_CLEARED',
        });
        figma.notify('Excluded areas cleared');
        break;
      }

      case 'SCAN_AND_PROPOSE': {
        const scope = msg.options?.scope || 'selection';
        const excludeLocked = msg.options?.excludeLocked ?? true;
        const excludeAreaIds = msg.options?.excludeAreaIds ?? [];
        const layers = await scanLayers(scope, excludeLocked, excludeAreaIds);

        if (layers.length === 0) {
          figma.notify('No layers found in the chosen scope.');
          return;
        }

        const classification = await namingEngine.classifyLayers(
          layers,
          currentSettings.profileId,
          currentSettings.customMappings,
          msg.options?.useAI ?? true,
          scope
        );

        const scopeLabel =
          scope === 'file' ? 'Entire file' : scope === 'page' ? 'Current page' : 'Selected layers';

        const results: ScanResultsData = {
          scope,
          scopeLabel,
          totalScanned: classification.totalScanned,
          autoFixable: classification.autoFixable,
          needsReview: classification.needsReview,
          alreadyStandardizedCount: classification.alreadyStandardized.length,
          alreadyStandardizedNames: classification.alreadyStandardized.map((l) => l.name),
        };

        sendToUI({
          type: 'SCAN_RESULTS_READY',
          results,
        });
        break;
      }

      case 'RENAME_AUTOMATICALLY':
      case 'APPLY_PROPOSALS': {
        const result = await applyEngine.applyProposals(msg.proposals);

        const changes: HistoryChange[] = [];
        for (const p of msg.proposals) {
          if (p.status === 'applied') {
            changes.push({
              nodeId: p.nodeId,
              oldName: p.originalName,
              newName: p.finalName,
              source: p.source,
              isEdited: p.isEdited,
            });
          }
        }

        const appliedProposals = msg.proposals.filter((p) => p.status === 'applied');
        const reviewedCount = appliedProposals.filter((p) => p.isEdited || p.source === 'manual').length;
        const aiCount = appliedProposals.filter((p) => !p.isEdited && p.source === 'ai').length;
        const autoFixedCount = appliedProposals.filter(
          (p) => !p.isEdited && (p.source === 'dictionary' || p.source === 'token')
        ).length;

        const totalScanned = msg.scanStats?.totalScanned ?? msg.proposals.length;
        const alreadyStandardizedCount = msg.scanStats?.alreadyStandardizedCount ?? 0;
        const remainingIssuesCount = Math.max(0, totalScanned - alreadyStandardizedCount - result.appliedCount);

        const now = new Date();
        const timeStr = `Today, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const operation: HistoryOperation = {
          id: `op-${Date.now()}`,
          timestamp: timeStr,
          scope: msg.scope || 'selection',
          scopeLabel: msg.scope === 'file' ? 'Entire file' : msg.scope === 'page' ? 'Current page' : 'Selected layers',
          totalScanned,
          renamedCount: result.appliedCount,
          reviewedCount,
          aiCount,
          autoFixedCount,
          alreadyStandardizedCount,
          skippedCount: remainingIssuesCount,
          remainingIssuesCount,
          changes,
        };

        historyList = [operation, ...historyList].slice(0, 20);
        await figma.clientStorage.setAsync('frameflow_history', historyList);

        sendToUI({
          type: 'APPLY_COMPLETE',
          operation,
          errors: result.errors,
        });

        if (result.appliedCount > 0) {
          figma.notify(`FrameFlow: Renamed ${result.appliedCount} layer(s).`);
        }
        broadcastCanvasInfo();
        break;
      }

      case 'CHECK_UNDO_CONFLICTS': {
        const targetOp = historyList.find((h) => h.id === msg.operationId);
        if (!targetOp) {
          sendToUI({
            type: 'UNDO_CONFLICTS_READY',
            result: {
              operationId: msg.operationId,
              readyCount: 0,
              changedCount: 0,
              deletedCount: 0,
              layerStatuses: [],
            },
          });
          return;
        }

        let readyCount = 0;
        let changedCount = 0;
        let deletedCount = 0;
        const layerStatuses: UndoLayerStatus[] = [];

        for (const change of targetOp.changes) {
          const node = await figma.getNodeByIdAsync(change.nodeId);
          if (!node || node.removed) {
            deletedCount++;
            layerStatuses.push({ nodeId: change.nodeId, status: 'deleted' });
          } else if (node.name !== change.newName) {
            changedCount++;
            layerStatuses.push({
              nodeId: change.nodeId,
              status: 'changed',
              currentName: node.name,
            });
          } else {
            readyCount++;
            layerStatuses.push({ nodeId: change.nodeId, status: 'ready' });
          }
        }

        sendToUI({
          type: 'UNDO_CONFLICTS_READY',
          result: {
            operationId: msg.operationId,
            readyCount,
            changedCount,
            deletedCount,
            layerStatuses,
          },
        });
        break;
      }

      case 'UNDO_OPERATION': {
        const opIndex = historyList.findIndex((h) => h.id === msg.operationId);
        if (opIndex === -1) {
          figma.notify('Operation not found.', { error: true });
          return;
        }

        const targetOp = historyList[opIndex];
        if (targetOp.isUndone) {
          figma.notify('This operation was already undone.');
          return;
        }

        let undoneCount = 0;
        let skippedCount = 0;

        for (const change of targetOp.changes) {
          const node = await figma.getNodeByIdAsync(change.nodeId);
          if (node && !node.removed && node.name === change.newName) {
            node.name = change.oldName;
            undoneCount++;
          } else {
            skippedCount++;
          }
        }

        targetOp.isUndone = true;
        await figma.clientStorage.setAsync('frameflow_history', historyList);

        const skipText = skippedCount > 0 ? ` (${skippedCount} changed/deleted skipped)` : '';
        figma.notify(`Undone ${undoneCount} layer name(s)${skipText}.`);

        sendToUI({
          type: 'UNDO_COMPLETE',
          operationId: msg.operationId,
          undoneCount,
          skippedCount,
        });
        broadcastCanvasInfo();
        break;
      }

      case 'HIGHLIGHT_NODE': {
        const node = (await figma.getNodeByIdAsync(msg.nodeId)) as SceneNode | null;
        if (node && !node.removed) {
          let curr: BaseNode | null = node;
          while (curr && curr.type !== 'PAGE') {
            curr = curr.parent;
          }
          if (curr && curr.type === 'PAGE' && curr.id !== figma.currentPage.id) {
            await figma.setCurrentPageAsync(curr);
          }
          figma.currentPage.selection = [node];
          figma.viewport.scrollAndZoomIntoView([node]);
        }
        break;
      }

      case 'GET_LAYER_THUMBNAIL': {
        const node = (await figma.getNodeByIdAsync(msg.nodeId)) as SceneNode | null;
        if (node && !node.removed && 'exportAsync' in node) {
          try {
            const bytes = await node.exportAsync({
              format: 'PNG',
              constraint: { type: 'SCALE', value: 0.5 },
            });
            const base64 = figma.base64Encode(bytes);
            sendToUI({
              type: 'LAYER_THUMBNAIL_READY',
              nodeId: msg.nodeId,
              dataUrl: `data:image/png;base64,${base64}`,
            });
          } catch (e) {
            console.warn('Could not export thumbnail for node', msg.nodeId, e);
          }
        }
        break;
      }

      case 'RESIZE_WINDOW': {
        figma.ui.resize(msg.width, msg.height);
        break;
      }

      case 'CLOSE_PLUGIN': {
        figma.closePlugin();
        break;
      }
    }
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown plugin error';
    sendToUI({
      type: 'ERROR',
      message: errorMsg,
    });
  }
};
