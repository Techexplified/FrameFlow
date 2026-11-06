import { StandardizedToken, TokenRole, ROLE_PRIORITY } from '../roles';
import { Tokenizer } from '../tokenizer';

/**
 * Design System Profile: Category/Name/Variant/Default
 * Examples: Button/Primary/Default, Image/Profile/Default
 */
export class DesignSystemProfile {
  public readonly id = 'design-system';
  public readonly name = 'Design system';

  private exactMap: Map<string, string> = new Map([
    // Buttons & Actions
    ['btn_primary', 'Button/Primary/Default'],
    ['btn_secondary', 'Button/Secondary/Default'],
    ['btn_tertiary', 'Button/Tertiary/Default'],
    ['btn_danger', 'Button/Danger/Default'],
    ['btn_ghost', 'Button/Ghost/Default'],
    ['btn_outline', 'Button/Outline/Default'],
    ['btn_icon', 'Button/Icon/Default'],

    // Images
    ['img_profile', 'Image/Profile/Default'],
    ['img_avatar', 'Image/Avatar/Default'],
    ['img_hero', 'Image/Hero/Default'],
    ['img_thumb', 'Image/Thumbnail/Default'],

    // Icons
    ['icn_search', 'Icon/Search/Default'],
    ['icn_close', 'Icon/Close/Default'],
    ['icn_menu', 'Icon/Menu/Default'],
    ['icn_check', 'Icon/Check/Default'],
    ['icn_arrow', 'Icon/Arrow/Default'],

    // Navigation & Layout
    ['nav_bar', 'Navigation/Bar/Default'],
    ['nav_header', 'Navigation/Header/Default'],
    ['nav_footer', 'Navigation/Footer/Default'],
    ['hdr_main', 'Header/Main/Default'],
    ['ftr_main', 'Footer/Main/Default'],

    // Inputs
    ['inp_text', 'Input/Text/Default'],
    ['inp_search', 'Input/Search/Default'],
    ['inp_password', 'Input/Password/Default'],
    ['inp_email', 'Input/Email/Default'],
    ['txt_field', 'Input/Text/Default'],

    // Containers & Overlays
    ['card_product', 'Card/Product/Default'],
    ['modal_dialog', 'Modal/Dialog/Default'],
    ['badge_status', 'Badge/Status/Default'],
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
    ['dlg', { text: 'Dialog', role: 'component' }],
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

    // States
    ['default', { text: 'Default', role: 'state' }],
    ['def', { text: 'Default', role: 'state' }],
    ['hover', { text: 'Hover', role: 'state' }],
    ['hov', { text: 'Hover', role: 'state' }],
    ['active', { text: 'Active', role: 'state' }],
    ['act', { text: 'Active', role: 'state' }],
    ['focus', { text: 'Focus', role: 'state' }],
    ['disabled', { text: 'Disabled', role: 'state' }],
    ['dis', { text: 'Disabled', role: 'state' }],
    ['pressed', { text: 'Pressed', role: 'state' }],
    ['selected', { text: 'Selected', role: 'state' }],
  ]);

  public isAlreadyStandardized(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || Tokenizer.isGenericName(trimmed)) return false;

    // Pattern: CapitalWord/CapitalWord/CapitalWord(/CapitalWord)* (at least 2 slashes)
    const dsRegex = /^[A-Z][a-zA-Z0-9]*(?:\/[A-Z][a-zA-Z0-9]*){2,}(?:[-\s]\d+)?$/;
    return dsRegex.test(trimmed);
  }

  public getExactMatch(name: string): string | null {
    const key = name.toLowerCase().trim();
    return this.exactMap.get(key) || null;
  }

  public getTokenMatch(token: string): { text: string; role: TokenRole } | null {
    const key = token.toLowerCase().trim();
    return this.tokenMap.get(key) || null;
  }

  public formatTokens(tokens: StandardizedToken[], trailingNumber?: string): string {
    const sorted = [...tokens].sort(
      (a, b) => ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role]
    );

    const hasState = sorted.some((t) => t.role === 'state');
    const parts = sorted.map((t) => t.text);

    // In Design System conventions, if no state is provided, default to /Default
    if (!hasState && parts.length >= 2) {
      parts.push('Default');
    }

    const base = parts.join('/');
    return trailingNumber ? `${base}-${trailingNumber}` : base;
  }
}
