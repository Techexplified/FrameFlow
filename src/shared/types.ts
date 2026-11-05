/**
 * Shared data structures and message types for FrameFlow
 */

export type ProposalSource = 'dictionary' | 'token' | 'ai' | 'manual';
export type ProposalStatus = 'pending' | 'approved' | 'rejected' | 'applied' | 'error';

export interface ChildLayerSummary {
  id: string;
  name: string;
  type: string;
}

export interface LayerMetadata {
  id: string;
  name: string;
  type: string;
  parentId?: string;
  parentName?: string;
  children?: ChildLayerSummary[];
  width?: number;
  height?: number;
}

export interface RenameProposal {
  nodeId: string;
  originalName: string;
  suggestedName: string;
  finalName: string;
  source: ProposalSource;
  status: ProposalStatus;
  isEdited: boolean;
  errorMessage?: string;
}

// Messages sent from UI -> Plugin
export type UIToPluginMessage =
  | { type: 'GET_SELECTION' }
  | { type: 'SCAN_AND_PROPOSE'; options?: { useAI?: boolean; apiKey?: string } }
  | { type: 'APPLY_PROPOSALS'; proposals: RenameProposal[] }
  | { type: 'HIGHLIGHT_NODE'; nodeId: string }
  | { type: 'CLOSE_PLUGIN' }
  | { type: 'RESIZE_WINDOW'; width: number; height: number };

// Messages sent from Plugin -> UI
export type PluginToUIMessage =
  | { type: 'SELECTION_CHANGED'; selection: LayerMetadata[] }
  | { type: 'PROPOSALS_READY'; proposals: RenameProposal[] }
  | { type: 'APPLY_COMPLETE'; appliedCount: number; errors?: { nodeId: string; error: string }[] }
  | { type: 'ERROR'; message: string };
