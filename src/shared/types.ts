/**
 * Shared data structures and message types for FrameFlow
 */

export type ScanScope = 'selection' | 'page' | 'file';
export type ProposalSource = 'dictionary' | 'token' | 'ai' | 'manual';
export type ProposalStatus = 'pending' | 'approved' | 'rejected' | 'applied' | 'error';

export interface ChildLayerSummary {
  id: string;
  name: string;
  type: string;
  characters?: string;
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
  isLocked?: boolean;
}

export interface RenameProposal {
  nodeId: string;
  originalName: string;
  suggestedName: string;
  finalName: string;
  source: ProposalSource;
  status: ProposalStatus;
  isEdited: boolean;
  hasExplicitNumber?: boolean;
  errorMessage?: string;
}

export interface CanvasCounts {
  selection: number;
  page: number;
  file: number;
  lockedCount: number;
  lockedByScope?: {
    selection: number;
    page: number;
    file: number;
  };
}

export interface HistoryChange {
  nodeId: string;
  oldName: string;
  newName: string;
  source?: ProposalSource;
  isEdited?: boolean;
}

export interface ScanStatsSnapshot {
  totalScanned: number;
  alreadyStandardizedCount: number;
  needsReviewTotal: number;
}

export interface UndoLayerStatus {
  nodeId: string;
  status: 'ready' | 'changed' | 'deleted';
  currentName?: string;
}

export interface UndoConflictCheckResult {
  operationId: string;
  readyCount: number;
  changedCount: number;
  deletedCount: number;
  layerStatuses: UndoLayerStatus[];
}

export interface HistoryOperation {
  id: string;
  timestamp: string;
  scope: ScanScope;
  scopeLabel: string;
  totalScanned: number;
  renamedCount: number;
  reviewedCount: number;
  aiCount: number;
  autoFixedCount?: number;
  alreadyStandardizedCount?: number;
  skippedCount: number;
  remainingIssuesCount?: number;
  isUndone?: boolean;
  changes: HistoryChange[];
}

export type NamingProfileId = 'standard-ui' | 'dev-friendly' | 'design-system' | 'minimal';

export interface NamingProfile {
  id: NamingProfileId;
  name: string;
  format: string;
  example: string;
  isDefault?: boolean;
}

export type ReviewReason = 'Unknown' | 'Ambiguous' | 'Generic';

export interface AISuggestionOption {
  name: string;
  type: 'best' | 'alternative';
}

export interface NeedsReviewProposal extends RenameProposal {
  reason: ReviewReason;
  layerType?: string;
  parentName?: string;
  contextPath?: string;
  childrenSummary?: ChildLayerSummary[];
  aiSuggestions?: AISuggestionOption[];
  selectedSuggestion?: string;
  thumbnailDataUrl?: string;
  isResolved?: boolean;
}

export interface ScanResultsData {
  scope: ScanScope;
  scopeLabel: string;
  totalScanned: number;
  autoFixable: RenameProposal[];
  needsReview: NeedsReviewProposal[];
  alreadyStandardizedCount: number;
  alreadyStandardizedNames: string[];
}

export interface CustomMapping {
  from: string;
  to: string;
}

export interface PluginSettings {
  profileId: NamingProfileId;
  customMappings: CustomMapping[];
  askBeforeSave: boolean;
}

// UI Navigation screens
export type ScreenView =
  | 'HOME'
  | 'STEP_1_SCOPE'
  | 'STEP_2_SCAN_RESULTS'
  | 'STEP_3_REVIEW_QUEUE'
  | 'STEP_4_PREVIEW_CHANGES'
  | 'STEP_5_COMPLETE'
  | 'HISTORY'
  | 'SETTINGS';

// Messages sent from UI -> Plugin
export type UIToPluginMessage =
  | { type: 'GET_INITIAL_DATA' }
  | { type: 'SCAN_AND_PROPOSE'; options?: { scope?: ScanScope; excludeLocked?: boolean; useAI?: boolean; excludeAreaIds?: string[] } }
  | { type: 'RENAME_AUTOMATICALLY'; proposals: RenameProposal[]; scope?: ScanScope; scanStats?: ScanStatsSnapshot }
  | { type: 'APPLY_PROPOSALS'; proposals: RenameProposal[]; scope?: ScanScope; scanStats?: ScanStatsSnapshot }
  | { type: 'CHECK_UNDO_CONFLICTS'; operationId: string }
  | { type: 'UNDO_OPERATION'; operationId: string }
  | { type: 'DELETE_HISTORY_OPERATION'; operationId: string }
  | { type: 'SAVE_SETTINGS'; settings: PluginSettings }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'PICK_EXCLUDE_AREA' }
  | { type: 'CLEAR_EXCLUDE_AREA' }
  | { type: 'HIGHLIGHT_NODE'; nodeId: string }
  | { type: 'GET_LAYER_THUMBNAIL'; nodeId: string }
  | { type: 'CLOSE_PLUGIN' }
  | { type: 'RESIZE_WINDOW'; width: number; height: number };

// Messages sent from Plugin -> UI
export type PluginToUIMessage =
  | { type: 'INITIAL_DATA'; counts: CanvasCounts; settings: PluginSettings; history: HistoryOperation[] }
  | { type: 'CANVAS_INFO'; counts: CanvasCounts }
  | { type: 'EXCLUDE_AREA_CHOSEN'; areaNames: string[]; areaIds: string[]; layerCount: number }
  | { type: 'EXCLUDE_AREA_CLEARED' }
  | { type: 'SCAN_RESULTS_READY'; results: ScanResultsData }
  | { type: 'LAYER_THUMBNAIL_READY'; nodeId: string; dataUrl: string }
  | { type: 'PROPOSALS_READY'; proposals: RenameProposal[] }
  | { type: 'APPLY_COMPLETE'; operation: HistoryOperation; errors?: { nodeId: string; error: string }[] }
  | { type: 'SETTINGS_SAVED'; settings: PluginSettings }
  | { type: 'UNDO_CONFLICTS_READY'; result: UndoConflictCheckResult }
  | { type: 'UNDO_COMPLETE'; operationId: string; undoneCount: number; skippedCount: number }
  | { type: 'HISTORY_OPERATION_DELETED'; operationId: string }
  | { type: 'HISTORY_CLEARED' }
  | { type: 'ERROR'; message: string };
