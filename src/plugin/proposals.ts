import { LayerMetadata, RenameProposal } from '../shared/types';
import { DictionaryEngine } from './naming/dictionary';
import { AIEngine } from './naming/ai';

export class ProposalManager {
  private dictionaryEngine: DictionaryEngine;
  private aiEngine: AIEngine;
  private proposals: Map<string, RenameProposal> = new Map();

  constructor() {
    this.dictionaryEngine = new DictionaryEngine();
    this.aiEngine = new AIEngine();
  }

  /**
   * Generates rename proposals for the scanned layers.
   */
  public async generateProposals(
    layers: LayerMetadata[],
    options: { useAI?: boolean; apiKey?: string } = {}
  ): Promise<RenameProposal[]> {
    const results: RenameProposal[] = [];

    for (const layer of layers) {
      // 1. Try dictionary lookup first (exact and token)
      const dictResult = this.dictionaryEngine.resolve(layer.name);

      if (dictResult) {
        const proposal: RenameProposal = {
          nodeId: layer.id,
          originalName: layer.name,
          suggestedName: dictResult.suggestedName,
          finalName: dictResult.suggestedName,
          source: dictResult.source,
          status: 'pending',
          isEdited: false,
        };
        this.proposals.set(layer.id, proposal);
        results.push(proposal);
        continue;
      }

      // 2. Try AI engine if enabled
      if (options.useAI !== false) {
        const aiResult = await this.aiEngine.generateSuggestion(layer, options.apiKey);
        if (aiResult) {
          const proposal: RenameProposal = {
            nodeId: layer.id,
            originalName: layer.name,
            suggestedName: aiResult.suggestedName,
            finalName: aiResult.suggestedName,
            source: 'ai',
            status: 'pending',
            isEdited: false,
          };
          this.proposals.set(layer.id, proposal);
          results.push(proposal);
          continue;
        }
      }

      // 3. Fallback: keep original name if unchanged
      const fallbackProposal: RenameProposal = {
        nodeId: layer.id,
        originalName: layer.name,
        suggestedName: layer.name,
        finalName: layer.name,
        source: 'manual',
        status: 'pending',
        isEdited: false,
      };
      this.proposals.set(layer.id, fallbackProposal);
      results.push(fallbackProposal);
    }

    return results;
  }

  public getProposal(nodeId: string): RenameProposal | undefined {
    return this.proposals.get(nodeId);
  }

  public updateProposal(nodeId: string, updates: Partial<RenameProposal>): void {
    const existing = this.proposals.get(nodeId);
    if (existing) {
      this.proposals.set(nodeId, { ...existing, ...updates });
    }
  }

  public clear(): void {
    this.proposals.clear();
  }
}
