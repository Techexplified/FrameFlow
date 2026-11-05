import { LayerMetadata } from '../../shared/types';

export interface AISuggestionResult {
  suggestedName: string;
  confidence: number;
}

export class AIEngine {
  /**
   * Generates a contextual name based on layer metadata, children, and type.
   */
  public async generateSuggestion(
    layer: LayerMetadata,
    _apiKey?: string
  ): Promise<AISuggestionResult | null> {
    // 1. Analyze children if available (Section 3.B example: password input + icon -> Password Input)
    if (layer.children && layer.children.length > 0) {
      const childNames = layer.children.map((c) => c.name.toLowerCase());
      const childTypes = layer.children.map((c) => c.type);

      const hasPassword = childNames.some((n) => n.includes('password') || n.includes('pass'));
      const hasEyeIcon = childNames.some((n) => n.includes('eye') || n.includes('visibility') || n.includes('icn'));
      if (hasPassword && hasEyeIcon) {
        return { suggestedName: 'Input/Password', confidence: 0.95 };
      }

      const hasSearch = childNames.some((n) => n.includes('search') || n.includes('find'));
      if (hasSearch && (layer.type === 'FRAME' || layer.type === 'GROUP')) {
        return { suggestedName: 'Input/Search', confidence: 0.9 };
      }

      const hasAvatar = childNames.some((n) => n.includes('avatar') || n.includes('profile') || n.includes('user'));
      const hasText = childTypes.includes('TEXT');
      if (hasAvatar && hasText) {
        return { suggestedName: 'Profile Card', confidence: 0.85 };
      }
    }

    // 2. Generic default patterns if name is Frame X, Group X, etc.
    const genericFrameRegex = /^(Frame|Group|Rectangle|Vector)\s*\d+$/i;
    if (genericFrameRegex.test(layer.name)) {
      if (layer.type === 'FRAME' && layer.width && layer.height) {
        if (layer.width > 300 && layer.height > 600) {
          return { suggestedName: 'Screen/View', confidence: 0.6 };
        }
        if (layer.width > 200 && layer.height < 60) {
          return { suggestedName: 'Container/Bar', confidence: 0.6 };
        }
      }
      return { suggestedName: `${layer.type.charAt(0) + layer.type.slice(1).toLowerCase()}/Item`, confidence: 0.5 };
    }

    return null;
  }
}
