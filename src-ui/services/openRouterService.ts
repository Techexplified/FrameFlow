import { AI_CONFIG } from '../../src/config/aiConfig';
import { AISuggestionOption, NeedsReviewProposal, NamingProfile } from '../../src/shared/types';

interface OpenRouterResponse {
  model?: string;
  choices?: {
    message?: {
      content?: string;
    };
  }[];
  error?: {
    message?: string;
  };
}

interface SingleSuggestionJson {
  bestMatch?: string;
  alternative1?: string;
  alternative2?: string;
}

interface BatchSuggestionEntry extends SingleSuggestionJson {
  id?: string;
}

interface BatchSuggestionsJson {
  suggestions?: BatchSuggestionEntry[];
}

/**
 * Intelligent AI Layer Naming Service powered by OpenRouter API
 */
export class OpenRouterService {
  private static extractJson<T>(content: string): T {
    const cleaned = content
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/, '')
      .trim();

    try {
      return JSON.parse(cleaned) as T;
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        return JSON.parse(match[0]) as T;
      }
      throw new Error('Could not extract valid JSON from AI response');
    }
  }

  /**
   * Batch generates suggestions for multiple proposals in a single OpenRouter request.
   */
  public static async batchGetSuggestions(
    proposals: NeedsReviewProposal[],
    profile: NamingProfile
  ): Promise<Map<string, AISuggestionOption[]>> {
    const resultMap = new Map<string, AISuggestionOption[]>();
    if (!proposals || proposals.length === 0) return resultMap;

    const apiKey = AI_CONFIG.openRouterApiKey?.trim();
    const hasApiKey = apiKey && apiKey !== 'PASTE_YOUR_OPENROUTER_KEY_HERE';

    if (!hasApiKey) {
      for (const p of proposals) {
        resultMap.set(p.nodeId, this.generateHeuristicSuggestions(p, profile));
      }
      return resultMap;
    }

    try {
      const itemsPayload = proposals.map((p) => ({
        id: p.nodeId,
        layerType: p.layerType || 'FRAME',
        currentName: p.originalName,
        parentContext: p.parentName || 'Canvas Root',
        children: (p.childrenSummary || []).slice(0, 8).map((c) => ({
          type: c.type,
          name: c.name,
          text: c.characters?.trim() || undefined,
        })),
      }));

      const payload = {
        models: AI_CONFIG.models,
        messages: [
          {
            role: 'system',
            content: `You are an expert design systems engineer naming Figma components and layers.
Follow naming convention profile: "${profile.name}" (Format: ${profile.format}, e.g. "${profile.example}").

For each layer in the input array, generate exactly 3 standardized names:
- "bestMatch": The most accurate component/layer name.
- "alternative1": A valid descriptive alternative.
- "alternative2": A second valid alternative.

Rules:
1. Adhere strictly to "${profile.name}" format (${profile.format}).
2. Do not use generic names like "Frame" or "Group".
3. Return ONLY a valid raw JSON object with key "suggestions", containing an array of objects:
{
  "suggestions": [
    { "id": "<layer-id>", "bestMatch": "...", "alternative1": "...", "alternative2": "..." }
  ]
}
No markdown, no backticks, no explanations.`,
          },
          {
            role: 'user',
            content: JSON.stringify({ layers: itemsPayload }),
          },
        ],
        temperature: 0.2,
        max_tokens: 1200,
      };

      const response = await fetch(AI_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://frameflow.figma.plugin',
          'X-Title': 'FrameFlow Figma Plugin',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.warn(`[OpenRouter] Batch HTTP ${response.status}: ${errBody}. Falling back to heuristics.`);
      } else {
        const data = (await response.json()) as OpenRouterResponse;
        if (data.model) {
          console.info(`[OpenRouter] Batch served by: ${data.model}`);
        }
        const content = data.choices?.[0]?.message?.content?.trim() || '';
        const parsed = this.extractJson<BatchSuggestionsJson>(content);

        if (Array.isArray(parsed.suggestions)) {
          for (const s of parsed.suggestions) {
            if (s.id && s.bestMatch && s.alternative1) {
              resultMap.set(s.id, [
                { name: s.bestMatch, type: 'best' },
                { name: s.alternative1, type: 'alternative' },
                { name: s.alternative2 || `${s.bestMatch}/Variant`, type: 'alternative' },
              ]);
            }
          }
        }
      }
    } catch (err) {
      console.warn('[OpenRouter] Batch suggestion failed, falling back to heuristics:', err);
    }

    // Fill in any missing proposals with heuristics
    for (const p of proposals) {
      if (!resultMap.has(p.nodeId)) {
        resultMap.set(p.nodeId, this.generateHeuristicSuggestions(p, profile));
      }
    }

    return resultMap;
  }

  /**
   * Generates 3 standardized naming suggestions (1 Best Match + 2 Alternatives)
   */
  public static async getSuggestions(
    proposal: NeedsReviewProposal,
    profile: NamingProfile
  ): Promise<AISuggestionOption[]> {
    const apiKey = AI_CONFIG.openRouterApiKey?.trim();

    // 1. If no API key configured, use intelligent local heuristic fallback
    if (!apiKey || apiKey === 'PASTE_YOUR_OPENROUTER_KEY_HERE') {
      return this.generateHeuristicSuggestions(proposal, profile);
    }

    try {
      const childrenInfo = (proposal.childrenSummary || []).slice(0, 10).map((c) => ({
        type: c.type,
        name: c.name,
        text: c.characters?.trim() || undefined,
      }));

      const payload = {
        models: AI_CONFIG.models,
        messages: [
          {
            role: 'system',
            content: `You are an expert design systems engineer naming Figma components and layers.
Follow naming convention profile: "${profile.name}" (Format: ${profile.format}, e.g. "${profile.example}").

Given the layer context, generate exactly 3 standardized names:
- "bestMatch": The most accurate component/layer name.
- "alternative1": A valid descriptive alternative.
- "alternative2": A second valid alternative.

Rules:
1. Adhere strictly to "${profile.name}" format (${profile.format}).
2. Do not use generic names like "Frame" or "Group".
3. Return ONLY a valid raw JSON object with keys "bestMatch", "alternative1", "alternative2". No markdown, no backticks, no explanations.`,
          },
          {
            role: 'user',
            content: JSON.stringify({
              layerType: proposal.layerType || 'FRAME',
              currentName: proposal.originalName,
              parentContext: proposal.parentName || 'Canvas Root',
              children: childrenInfo,
            }),
          },
        ],
        temperature: 0.2,
        max_tokens: 150,
      };

      const response = await fetch(AI_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://frameflow.figma.plugin',
          'X-Title': 'FrameFlow Figma Plugin',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.warn(`[OpenRouter] HTTP ${response.status}: ${errBody}. Falling back to heuristics.`);
        return this.generateHeuristicSuggestions(proposal, profile);
      }

      const data = (await response.json()) as OpenRouterResponse;
      if (data.model) {
        console.info(`[OpenRouter] Single served by: ${data.model}`);
      }
      const content = data.choices?.[0]?.message?.content?.trim() || '';
      const parsed = this.extractJson<SingleSuggestionJson>(content);

      if (parsed.bestMatch && parsed.alternative1) {
        return [
          { name: parsed.bestMatch, type: 'best' },
          { name: parsed.alternative1, type: 'alternative' },
          { name: parsed.alternative2 || `${parsed.bestMatch}/Variant`, type: 'alternative' },
        ];
      }

      return this.generateHeuristicSuggestions(proposal, profile);
    } catch (err) {
      console.warn('[OpenRouter] Failed to fetch suggestions, using heuristic fallback:', err);
      return this.generateHeuristicSuggestions(proposal, profile);
    }
  }

  /**
   * Fast structural heuristics based on children, text characters, and layer type
   */
  public static generateHeuristicSuggestions(
    proposal: NeedsReviewProposal,
    profile: NamingProfile
  ): AISuggestionOption[] {
    const children = proposal.childrenSummary || [];
    const childNames = children.map((c) => c.name.toLowerCase());
    const childTexts = children
      .map((c) => (c.characters || '').toLowerCase())
      .filter(Boolean);

    const allWords = [...childNames, ...childTexts].join(' ');

    const isKebab = profile.id === 'dev-friendly';
    const isMinimal = profile.id === 'minimal';
    const isDS = profile.id === 'design-system';

    const fmt = (cat: string, name: string, variant?: string) => {
      if (isKebab) {
        const parts = [cat.toLowerCase(), name.toLowerCase()];
        if (variant) parts.push(variant.toLowerCase());
        return parts.join('-');
      }
      if (isMinimal) {
        return variant ? `${variant} ${name}` : `${name} ${cat}`;
      }
      if (isDS) {
        return variant ? `${cat}/${name}/${variant}` : `${cat}/${name}/Default`;
      }
      return variant ? `${cat}/${name}/${variant}` : `${cat}/${name}`;
    };

    // Heuristic 1: Password / Auth Input
    if (allWords.includes('password') || allWords.includes('pass') || (allWords.includes('eye') && allWords.includes('input'))) {
      return [
        { name: fmt('Input', 'Password'), type: 'best' },
        { name: fmt('Form', 'PasswordField'), type: 'alternative' },
        { name: fmt('Input', 'Password', 'WithIcon'), type: 'alternative' },
      ];
    }

    // Heuristic 2: Search Input
    if (allWords.includes('search') || allWords.includes('find')) {
      return [
        { name: fmt('Input', 'Search'), type: 'best' },
        { name: fmt('Navigation', 'SearchBar'), type: 'alternative' },
        { name: fmt('Input', 'Search', 'Header'), type: 'alternative' },
      ];
    }

    // Heuristic 3: Profile / Avatar Card
    if (allWords.includes('avatar') || allWords.includes('profile') || allWords.includes('user') || allWords.includes('photo')) {
      return [
        { name: fmt('Card', 'Profile'), type: 'best' },
        { name: fmt('User', 'Avatar'), type: 'alternative' },
        { name: fmt('Card', 'User', 'Header'), type: 'alternative' },
      ];
    }

    // Heuristic 4: Header / Navigation Bar
    if (allWords.includes('menu') || allWords.includes('nav') || allWords.includes('logo') || allWords.includes('home')) {
      return [
        { name: fmt('Navigation', 'Header'), type: 'best' },
        { name: fmt('Header', 'Main'), type: 'alternative' },
        { name: fmt('Navigation', 'Bar', 'Top'), type: 'alternative' },
      ];
    }

    // Heuristic 5: Card / Product
    if (allWords.includes('price') || allWords.includes('cart') || allWords.includes('buy') || allWords.includes('$')) {
      return [
        { name: fmt('Card', 'Product'), type: 'best' },
        { name: fmt('Commerce', 'ItemCard'), type: 'alternative' },
        { name: fmt('Card', 'Product', 'Featured'), type: 'alternative' },
      ];
    }

    // Heuristic 6: Button / Action Container
    if (allWords.includes('submit') || allWords.includes('confirm') || allWords.includes('continue') || allWords.includes('save')) {
      return [
        { name: fmt('Button', 'Submit'), type: 'best' },
        { name: fmt('Action', 'Primary'), type: 'alternative' },
        { name: fmt('Button', 'Confirm', 'Default'), type: 'alternative' },
      ];
    }

    // Fallback: Descriptive clean defaults
    const baseType = proposal.layerType === 'GROUP' ? 'Group' : 'Container';
    return [
      { name: fmt(baseType, 'Section'), type: 'best' },
      { name: fmt(baseType, 'Card'), type: 'alternative' },
      { name: fmt(baseType, 'Wrapper'), type: 'alternative' },
    ];
  }
}
