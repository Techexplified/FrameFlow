import { StandardizedToken, TokenRole } from '../roles';
import { Tokenizer } from '../tokenizer';

/**
 * Minimal Profile: Clean Title Case with spaces
 * Examples: Primary Button, Profile Image, Search Input
 */
export class MinimalProfile {
  public readonly id = 'minimal';
  public readonly name = 'Minimal';

  private exactMap: Map<string, string> = new Map([
    // Buttons & Actions
    ['btn_primary', 'Primary Button'],
    ['btn_secondary', 'Secondary Button'],
    ['btn_tertiary', 'Tertiary Button'],
    ['btn_danger', 'Danger Button'],
    ['btn_ghost', 'Ghost Button'],
    ['btn_outline', 'Outline Button'],
    ['btn_icon', 'Icon Button'],
    ['btn_fab', 'FAB Button'],

    // Images
    ['img_profile', 'Profile Image'],
    ['img_avatar', 'Avatar Image'],
    ['img_hero', 'Hero Image'],
    ['img_thumb', 'Thumbnail Image'],

    // Icons
    ['icn_search', 'Search Icon'],
    ['icn_close', 'Close Icon'],
    ['icn_menu', 'Menu Icon'],
    ['icn_check', 'Check Icon'],
    ['icn_arrow', 'Arrow Icon'],

    // Navigation & Layout
    ['nav_bar', 'Navigation Bar'],
    ['nav_header', 'Navigation Header'],
    ['nav_footer', 'Navigation Footer'],
    ['hdr_main', 'Main Header'],
    ['ftr_main', 'Main Footer'],

    // Inputs
    ['inp_text', 'Text Input'],
    ['inp_search', 'Search Input'],
    ['inp_password', 'Password Input'],
    ['inp_email', 'Email Input'],
    ['txt_field', 'Text Input'],

    // Containers & Overlays
    ['card_product', 'Product Card'],
    ['modal_dialog', 'Dialog Modal'],
    ['badge_status', 'Status Badge'],
  ]);

  private tokenMap: Map<string, { text: string; role: TokenRole }> = new Map([
    // Components
    ['btn', { text: 'Button', role: 'component' }],
    ['button', { text: 'Button', role: 'component' }],
    ['fab', { text: 'FAB', role: 'component' }],
    ['icn', { text: 'Icon', role: 'component' }],
    ['ico', { text: 'Icon', role: 'component' }],
    ['icon', { text: 'Icon', role: 'component' }],
    ['img', { text: 'Image', role: 'component' }],
    ['pic', { text: 'Image', role: 'component' }],
    ['image', { text: 'Image', role: 'component' }],
    ['avatar', { text: 'Avatar', role: 'component' }],
    ['avt', { text: 'Avatar', role: 'component' }],
    ['logo', { text: 'Logo', role: 'component' }],
    ['thumb', { text: 'Thumbnail', role: 'component' }],
    ['hero', { text: 'Hero', role: 'component' }],
    ['card', { text: 'Card', role: 'component' }],
    ['nav', { text: 'Navigation', role: 'component' }],
    ['navbar', { text: 'Navigation', role: 'component' }],
    ['hdr', { text: 'Header', role: 'component' }],
    ['header', { text: 'Header', role: 'component' }],
    ['ftr', { text: 'Footer', role: 'component' }],
    ['footer', { text: 'Footer', role: 'component' }],
    ['sidebar', { text: 'Sidebar', role: 'component' }],
    ['sb', { text: 'Sidebar', role: 'component' }],
    ['inp', { text: 'Input', role: 'component' }],
    ['input', { text: 'Input', role: 'component' }],
    ['field', { text: 'Input', role: 'component' }],
    ['txt', { text: 'Text', role: 'component' }],
    ['text', { text: 'Text', role: 'component' }],
    ['lbl', { text: 'Label', role: 'component' }],
    ['label', { text: 'Label', role: 'component' }],
    ['badge', { text: 'Badge', role: 'component' }],
    ['chip', { text: 'Chip', role: 'component' }],
    ['tag', { text: 'Tag', role: 'component' }],
    ['modal', { text: 'Modal', role: 'component' }],
    ['dialog', { text: 'Dialog', role: 'component' }],
    ['dropdown', { text: 'Dropdown', role: 'component' }],
    ['select', { text: 'Select', role: 'component' }],
    ['chk', { text: 'Checkbox', role: 'component' }],
    ['checkbox', { text: 'Checkbox', role: 'component' }],
    ['rad', { text: 'Radio', role: 'component' }],
    ['radio', { text: 'Radio', role: 'component' }],
    ['sw', { text: 'Switch', role: 'component' }],
    ['switch', { text: 'Switch', role: 'component' }],
    ['toggle', { text: 'Toggle', role: 'component' }],
    ['toast', { text: 'Toast', role: 'component' }],
    ['alert', { text: 'Alert', role: 'component' }],
    ['tab', { text: 'Tabs', role: 'component' }],
    ['tabs', { text: 'Tabs', role: 'component' }],
    ['list', { text: 'List', role: 'component' }],
    ['item', { text: 'Item', role: 'component' }],
    ['menu', { text: 'Menu', role: 'component' }],
    ['table', { text: 'Table', role: 'component' }],
    ['cell', { text: 'Cell', role: 'component' }],

    // Variants
    ['primary', { text: 'Primary', role: 'variant' }],
    ['prim', { text: 'Primary', role: 'variant' }],
    ['secondary', { text: 'Secondary', role: 'variant' }],
    ['sec', { text: 'Secondary', role: 'variant' }],
    ['tertiary', { text: 'Tertiary', role: 'variant' }],
    ['danger', { text: 'Danger', role: 'variant' }],
    ['error', { text: 'Error', role: 'variant' }],
    ['success', { text: 'Success', role: 'variant' }],
    ['warning', { text: 'Warning', role: 'variant' }],
    ['info', { text: 'Info', role: 'variant' }],
    ['outline', { text: 'Outline', role: 'variant' }],
    ['ghost', { text: 'Ghost', role: 'variant' }],
    ['tonal', { text: 'Tonal', role: 'variant' }],
    ['elevated', { text: 'Elevated', role: 'variant' }],

    // Sizes
    ['xs', { text: 'XS', role: 'size' }],
    ['sm', { text: 'Small', role: 'size' }],
    ['md', { text: 'Medium', role: 'size' }],
    ['lg', { text: 'Large', role: 'size' }],
    ['xl', { text: 'XL', role: 'size' }],
  ]);

  public isAlreadyStandardized(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || Tokenizer.isGenericName(trimmed)) return false;

    // Pattern: Words in Title Case separated by spaces, no slashes or underscores
    const minimalRegex = /^[A-Z][a-zA-Z0-9]*(?:\s+[A-Z][a-zA-Z0-9]*)+(?:[-\s]\d+)?$/;
    return minimalRegex.test(trimmed);
  }

  public getExactMatch(name: string): string | null {
    const key = name.toLowerCase().trim();
    return this.exactMap.get(key) || null;
  }

  public getTokenMatch(token: string): { text: string; role: TokenRole } | null {
    const key = token.toLowerCase().trim();
    return this.tokenMap.get(key) || null;
  }

  /**
   * Minimal format: Variant + Component (e.g. Primary Button, Search Icon)
   */
  public formatTokens(tokens: StandardizedToken[], trailingNumber?: string): string {
    const components = tokens.filter((t) => t.role === 'component');
    const others = tokens.filter((t) => t.role !== 'component');

    const ordered = [...others, ...components];
    const parts = ordered.map((t) => t.text);
    const base = parts.join(' ');

    return trailingNumber ? `${base}-${trailingNumber}` : base;
  }
}
