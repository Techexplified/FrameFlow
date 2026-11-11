import { RenameProposal } from '../shared/types';

export interface ApplyResult {
  appliedCount: number;
  errors: { nodeId: string; error: string }[];
}

export class ValidationAndApplyEngine {
  /**
   * Validates and applies approved proposals to Figma nodes.
   */
  public async applyProposals(proposals: RenameProposal[]): Promise<ApplyResult> {
    const errors: { nodeId: string; error: string }[] = [];
    let appliedCount = 0;

    for (const proposal of proposals) {
      // Only apply if user approved or pending approval
      if (proposal.status === 'rejected') continue;

      // 1. Validate finalName
      const targetName = proposal.finalName.trim();
      if (!targetName) {
        errors.push({ nodeId: proposal.nodeId, error: 'Name cannot be empty.' });
        continue;
      }

      // 2. Validate node exists in Figma document
      const node = await figma.getNodeByIdAsync(proposal.nodeId);
      if (!node) {
        errors.push({ nodeId: proposal.nodeId, error: 'Layer no longer exists in canvas.' });
        continue;
      }

      // 3. Check if layer is locked or removed
      if (node.removed) {
        errors.push({ nodeId: proposal.nodeId, error: 'Layer has been removed.' });
        continue;
      }

      // 4. Apply name
      try {
        node.name = targetName;
        // Verify applied name
        if (node.name === targetName) {
          proposal.status = 'applied';
          appliedCount++;
        } else {
          errors.push({ nodeId: proposal.nodeId, error: 'Layer name verification failed.' });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error during rename';
        errors.push({ nodeId: proposal.nodeId, error: message });
      }
    }

    return { appliedCount, errors };
  }
}
