import { LayerMetadata, RenameProposal, NeedsReviewProposal, CustomMapping, NamingProfileId, ScanScope } from '../../shared/types';
import { Tokenizer } from './tokenizer';
import { StandardizedToken } from './roles';
import { getProfileStrategy } from './profiles';
import { AIEngine } from './ai';

export interface ScanClassificationResult {
  autoFixable: RenameProposal[];
  needsReview: NeedsReviewProposal[];
  alreadyStandardized: LayerMetadata[];
  totalScanned: number;
}

export class NamingEngine {
  private aiEngine: AIEngine;

  constructor() {
    this.aiEngine = new AIEngine();
  }

  /**
   * Runs the 5-stage classification pipeline (1 -> 4 -> 2 -> 3 -> 5)
   */
  public async classifyLayers(
    layers: LayerMetadata[],
    profileId: NamingProfileId = 'standard-ui',
    customMappings: CustomMapping[] = [],
    useAI: boolean = true,
    scope: ScanScope = 'selection'
  ): Promise<ScanClassificationResult> {
    const profile = getProfileStrategy(profileId);

    // Build custom mapping lookup map (lowercase)
    const customMap = new Map<string, string>();
    for (const m of customMappings) {
      customMap.set(m.from.toLowerCase().trim(), m.to.trim());
    }

    const autoFixable: RenameProposal[] = [];
    const needsReview: NeedsReviewProposal[] = [];
    const alreadyStandardized: LayerMetadata[] = [];

    for (const layer of layers) {
      const rawName = layer.name.trim();

      // Tokenize and clean noise ("Copy of", "(Copy)", trailing numbers)
      const { cleanName, hasCopyNoise, tokens, trailingNumber } = Tokenizer.tokenize(rawName);

      // =========================================================================
      // Stage 1: User Custom Mappings (Highest Priority)
      // =========================================================================
      const lowerClean = cleanName.toLowerCase();
      if (customMap.has(lowerClean)) {
        const target = customMap.get(lowerClean)!;
        const finalName = trailingNumber ? `${target}-${trailingNumber}` : target;
        autoFixable.push({
          nodeId: layer.id,
          originalName: layer.name,
          suggestedName: finalName,
          finalName: finalName,
          source: 'dictionary',
          status: 'pending',
          isEdited: false,
          hasExplicitNumber: Boolean(trailingNumber),
        });
        continue;
      }

      // =========================================================================
      // Stage 4: Already Standardized Check (Rule B - Fast Pattern Matching)
      // =========================================================================
      // If the layer name has no copy noise, is not generic, and already follows the profile format
      if (!hasCopyNoise && profile.isAlreadyStandardized(rawName)) {
        alreadyStandardized.push(layer);
        continue;
      }

      // =========================================================================
      // Stage 2: Exact Profile Dictionary Lookup ($O(1) Hash Table)
      // =========================================================================
      const exactMatch = profile.getExactMatch(cleanName);
      if (exactMatch) {
        const finalName = trailingNumber ? `${exactMatch}-${trailingNumber}` : exactMatch;
        autoFixable.push({
          nodeId: layer.id,
          originalName: layer.name,
          suggestedName: finalName,
          finalName: finalName,
          source: 'dictionary',
          status: 'pending',
          isEdited: false,
          hasExplicitNumber: Boolean(trailingNumber),
        });
        continue;
      }

      // =========================================================================
      // Stage 3: Tokenization + Smart Reordering
      // =========================================================================
      if (tokens.length > 0 && !Tokenizer.isGenericName(rawName)) {
        const recognizedTokens: StandardizedToken[] = [];

        for (const token of tokens) {
          // Check custom mapping for token
          if (customMap.has(token.toLowerCase())) {
            recognizedTokens.push({
              original: token,
              text: customMap.get(token.toLowerCase())!,
              role: 'component',
            });
            continue;
          }

          // Check profile token dictionary
          const match = profile.getTokenMatch(token);
          if (match) {
            recognizedTokens.push({
              original: token,
              text: match.text,
              role: match.role,
            });
          } else {
            // Check context heuristic (e.g. if layer is a Text layer)
            if (layer.type === 'TEXT' && token.toLowerCase() === 'txt') {
              recognizedTokens.push({ original: token, text: 'Label', role: 'component' });
            } else if (token.length > 1) {
              // Capitalize unknown descriptive tokens as variants
              recognizedTokens.push({
                original: token,
                text: token.charAt(0).toUpperCase() + token.slice(1).toLowerCase(),
                role: 'unknown',
              });
            }
          }
        }

        // Check if at least one meaningful token was recognized
        const hasKnownToken = recognizedTokens.some((t) => t.role !== 'unknown');

        if (hasKnownToken && recognizedTokens.length > 0) {
          const formatted = profile.formatTokens(recognizedTokens, trailingNumber);
          autoFixable.push({
            nodeId: layer.id,
            originalName: layer.name,
            suggestedName: formatted,
            finalName: formatted,
            source: 'token',
            status: 'pending',
            isEdited: false,
            hasExplicitNumber: Boolean(trailingNumber),
          });
          continue;
        }
      }

      // =========================================================================
      // Stage 5: Fallback to Needs Review / AI Queue
      // =========================================================================
      const isGeneric = Tokenizer.isGenericName(rawName);
      const reason: 'Unknown' | 'Ambiguous' | 'Generic' = isGeneric
        ? 'Generic'
        : hasCopyNoise
        ? 'Ambiguous'
        : 'Unknown';

      // Attempt AI / structural context suggestion (e.g. password input + eye icon -> Password Input)
      let aiSuggestion: string | null = null;
      if (useAI) {
        const aiResult = await this.aiEngine.generateSuggestion(layer);
        if (aiResult) {
          aiSuggestion = aiResult.suggestedName;
        }
      }

      const fallbackName = aiSuggestion || rawName;

      needsReview.push({
        nodeId: layer.id,
        originalName: layer.name,
        suggestedName: fallbackName,
        finalName: fallbackName,
        source: aiSuggestion ? 'ai' : 'manual',
        status: 'pending',
        isEdited: false,
        reason,
        hasExplicitNumber: Boolean(trailingNumber),
        layerType: layer.type,
        parentName: layer.parentName,
        childrenSummary: layer.children,
      });
    }

    // =========================================================================
    // Duplicate Collision Prevention (Auto-numbering duplicate sibling names)
    // =========================================================================
    this.resolveDuplicateCollisions(autoFixable, layers, scope);

    return {
      autoFixable,
      needsReview,
      alreadyStandardized,
      totalScanned: layers.length,
    };
  }

  /**
   * Automatically resolves duplicate finalName collisions:
   * 1. Any proposals in the batch targeting the same base name are auto-indexed (-1, -2, etc.).
   * 2. If a proposal targets a name already present on the canvas, it increments to avoid collision.
   * 3. Layers with explicit user numbers (e.g. "btn_primary 3") retain their number.
   */
  private resolveDuplicateCollisions(
    proposals: RenameProposal[],
    layers: LayerMetadata[],
    scope: ScanScope = 'selection'
  ): void {
    // Pre-collect existing standardized layer names across the document/canvas
    const existingNamesGlobal = new Set<string>();
    for (const l of layers) {
      existingNamesGlobal.add(l.name);
    }

    // Count occurrences of base target names among proposals without explicit trailing numbers
    const targetCounts = new Map<string, number>();
    for (const p of proposals) {
      if (!p.hasExplicitNumber) {
        targetCounts.set(p.finalName, (targetCounts.get(p.finalName) || 0) + 1);
      }
    }

    // Keep track of assigned indices per base name
    const assignedIndices = new Map<string, number>();

    for (const p of proposals) {
      if (p.hasExplicitNumber) continue;

      const baseName = p.finalName;
      const countInBatch = targetCounts.get(baseName) || 0;
      const baseExistsInCanvas = existingNamesGlobal.has(baseName);

      // Disambiguate if:
      // 1) 2+ proposals target the same base name in this scan batch, OR
      // 2) An existing layer on the canvas already has this exact baseName
      if (countInBatch > 1 || baseExistsInCanvas) {
        let counter = (assignedIndices.get(baseName) || 0) + 1;

        // Skip any indices that already exist on canvas (e.g. Button/Primary-1)
        while (existingNamesGlobal.has(`${baseName}-${counter}`)) {
          counter++;
        }

        assignedIndices.set(baseName, counter);
        p.suggestedName = `${baseName}-${counter}`;
        p.finalName = p.suggestedName;
      }
    }
  }
}
