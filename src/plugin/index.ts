import { scanSelection } from './scanner';
import { ProposalManager } from './proposals';
import { ValidationAndApplyEngine } from './validator';
import { UIToPluginMessage, PluginToUIMessage } from '../shared/types';

// Show UI with default dimensions (responsive for Figma side panel / modal)
figma.showUI(__html__, {
  width: 360,
  height: 520,
  themeColors: true,
});

const proposalManager = new ProposalManager();
const applyEngine = new ValidationAndApplyEngine();

function sendToUI(message: PluginToUIMessage) {
  figma.ui.postMessage(message);
}

// Notify UI when selection changes on canvas
figma.on('selectionchange', () => {
  const selection = scanSelection();
  sendToUI({
    type: 'SELECTION_CHANGED',
    selection,
  });
});

// Handle incoming messages from React UI
figma.ui.onmessage = async (msg: UIToPluginMessage) => {
  try {
    switch (msg.type) {
      case 'GET_SELECTION': {
        const selection = scanSelection();
        sendToUI({
          type: 'SELECTION_CHANGED',
          selection,
        });
        break;
      }

      case 'SCAN_AND_PROPOSE': {
        const layers = scanSelection();
        if (layers.length === 0) {
          figma.notify('Please select at least one layer to analyze.');
          return;
        }

        const proposals = await proposalManager.generateProposals(layers, msg.options);
        sendToUI({
          type: 'PROPOSALS_READY',
          proposals,
        });
        break;
      }

      case 'APPLY_PROPOSALS': {
        const result = await applyEngine.applyProposals(msg.proposals);
        sendToUI({
          type: 'APPLY_COMPLETE',
          appliedCount: result.appliedCount,
          errors: result.errors,
        });

        if (result.appliedCount > 0) {
          figma.notify(`FrameFlow: Renamed ${result.appliedCount} layer(s).`);
        }
        if (result.errors.length > 0) {
          figma.notify(`Warning: ${result.errors.length} layer(s) could not be renamed.`, { error: true });
        }
        break;
      }

      case 'HIGHLIGHT_NODE': {
        const node = figma.getNodeById(msg.nodeId) as SceneNode | null;
        if (node) {
          figma.currentPage.selection = [node];
          figma.viewport.scrollAndZoomIntoView([node]);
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
