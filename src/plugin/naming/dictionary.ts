import { EXACT_MAPPINGS, TOKEN_MAPPINGS } from './defaultDictionary';

export interface DictionaryLookupResult {
  match: boolean;
  suggestedName: string;
  source: 'dictionary' | 'token';
}

export class DictionaryEngine {
  private exactMap: Map<string, string>;
  private tokenMap: Map<string, string>;

  constructor(
    customExact: Record<string, string> = {},
    customTokens: Record<string, string> = {}
  ) {
    this.exactMap = new Map();
    this.tokenMap = new Map();

    // Load defaults
    for (const [key, val] of Object.entries(EXACT_MAPPINGS)) {
      this.exactMap.set(key.toLowerCase(), val);
    }
    for (const [key, val] of Object.entries(TOKEN_MAPPINGS)) {
      this.tokenMap.set(key.toLowerCase(), val);
    }

    // Merge custom overrides
    for (const [key, val] of Object.entries(customExact)) {
      this.exactMap.set(key.toLowerCase(), val);
    }
    for (const [key, val] of Object.entries(customTokens)) {
      this.tokenMap.set(key.toLowerCase(), val);
    }
  }

  /**
   * Resolves a layer name using exact lookup first, followed by token transformation.
   */
  public resolve(originalName: string): DictionaryLookupResult | null {
    const trimmed = originalName.trim();
    if (!trimmed) return null;

    const lower = trimmed.toLowerCase();

    // 1. Exact match (highest priority)
    if (this.exactMap.has(lower)) {
      return {
        match: true,
        suggestedName: this.exactMap.get(lower)!,
        source: 'dictionary',
      };
    }

    // 2. Token-based transformation (split by _, -, /, space, or camelCase)
    const tokens = this.tokenize(trimmed);
    if (tokens.length > 0) {
      let anyTokenMatched = false;
      const transformedTokens = tokens.map((t) => {
        const lowerToken = t.toLowerCase();
        if (this.tokenMap.has(lowerToken)) {
          anyTokenMatched = true;
          return this.tokenMap.get(lowerToken)!;
        }
        return this.capitalize(t);
      });

      if (anyTokenMatched) {
        // Format with slash or spacing depending on structure
        const separator = trimmed.includes('_') || trimmed.includes('/') ? '/' : ' ';
        return {
          match: true,
          suggestedName: transformedTokens.join(separator),
          source: 'token',
        };
      }
    }

    return null;
  }

  private tokenize(str: string): string[] {
    return str
      .replace(/([a-z])([A-Z])/g, '$1 $2') // split camelCase
      .split(/[\s_\-/.]+/)
      .filter((t) => t.length > 0);
  }

  private capitalize(str: string): string {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}
