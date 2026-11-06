import { StandardizedToken, TokenRole, ROLE_PRIORITY } from '../roles';
import { Tokenizer } from '../tokenizer';

/**
 * Standard UI Profile: Category/Name/Variant
 * Examples: Button/Primary, Image/Profile, Icon/Search
 */
export class StandardUIProfile {
  public readonly id = 'standard-ui';
  public readonly name = 'Standard UI';

  // 1. Exact Hashtable (High-priority full-phrase mappings)
  private exactMap: Map<string, string> = new Map([
    // Buttons & Actions
    ['btn_primary', 'Button/Primary'],
    ['btn_secondary', 'Button/Secondary'],
    ['btn_tertiary', 'Button/Tertiary'],
    ['btn_danger', 'Button/Danger'],
    ['btn_destructive', 'Button/Danger'],
    ['btn_ghost', 'Button/Ghost'],
    ['btn_outline', 'Button/Outline'],
    ['btn_link', 'Button/Link'],
    ['btn_icon', 'Button/Icon'],
    ['btn_fab', 'Button/FAB'],
    ['btn_close', 'Button/Close'],
    ['btn_back', 'Button/Back'],
    ['btn_submit', 'Button/Submit'],
    ['btn_cancel', 'Button/Cancel'],
    ['btn_grp', 'Button/Group'],
    ['btn_group', 'Button/Group'],

    // Images & Media
    ['img_profile', 'Image/Profile'],
    ['img_avatar', 'Image/Avatar'],
    ['img_hero', 'Image/Hero'],
    ['img_thumb', 'Image/Thumbnail'],
    ['img_thumbnail', 'Image/Thumbnail'],
    ['img_cover', 'Image/Cover'],
    ['img_product', 'Image/Product'],
    ['img_logo', 'Image/Logo'],
    ['img_banner', 'Image/Banner'],
    ['img_card', 'Image/Card'],
    ['illus_empty', 'Illustration/Empty'],
    ['illus_hero', 'Illustration/Hero'],
    ['illus_404', 'Illustration/404'],

    // Icons
    ['icn_search', 'Icon/Search'],
    ['icn_close', 'Icon/Close'],
    ['icn_menu', 'Icon/Menu'],
    ['icn_check', 'Icon/Check'],
    ['icn_arrow', 'Icon/Arrow'],
    ['icn_chevron', 'Icon/Chevron'],
    ['icn_back', 'Icon/Back'],
    ['icn_filter', 'Icon/Filter'],
    ['icn_edit', 'Icon/Edit'],
    ['icn_delete', 'Icon/Delete'],
    ['icn_trash', 'Icon/Delete'],
    ['icn_settings', 'Icon/Settings'],
    ['icn_user', 'Icon/User'],
    ['icn_heart', 'Icon/Heart'],
    ['icn_share', 'Icon/Share'],
    ['icn_bell', 'Icon/Notification'],
    ['icn_notif', 'Icon/Notification'],
    ['icn_info', 'Icon/Info'],
    ['icn_help', 'Icon/Help'],
    ['icn_plus', 'Icon/Add'],
    ['icn_add', 'Icon/Add'],
    ['icn_download', 'Icon/Download'],
    ['icn_upload', 'Icon/Upload'],
    ['icn_eye', 'Icon/Visibility'],
    ['icn_lock', 'Icon/Lock'],
    ['icn_star', 'Icon/Star'],

    // Navigation
    ['nav_bar', 'Navigation/Bar'],
    ['nav_header', 'Navigation/Header'],
    ['nav_footer', 'Navigation/Footer'],
    ['nav_side', 'Navigation/Sidebar'],
    ['nav_sidebar', 'Navigation/Sidebar'],
    ['nav_bottom', 'Navigation/Bottom'],
    ['nav_tabs', 'Navigation/Tabs'],
    ['nav_tab', 'Navigation/Tab'],
    ['hdr_main', 'Header/Main'],
    ['hdr_nav', 'Navigation/Header'],
    ['ftr_main', 'Footer/Main'],
    ['menu_item', 'Menu/Item'],
    ['bread_crumb', 'Breadcrumb/Item'],

    // Forms & Inputs
    ['inp_text', 'Input/Text'],
    ['inp_search', 'Input/Search'],
    ['inp_password', 'Input/Password'],
    ['inp_pass', 'Input/Password'],
    ['inp_email', 'Input/Email'],
    ['inp_number', 'Input/Number'],
    ['inp_phone', 'Input/Phone'],
    ['inp_date', 'Input/Date'],
    ['txt_field', 'Input/Text'],
    ['txt_area', 'Input/TextArea'],
    ['chk_box', 'Checkbox/Default'],
    ['rad_btn', 'Radio/Default'],
    ['sw_toggle', 'Switch/Default'],
    ['drop_down', 'Dropdown/Default'],
    ['sel_box', 'Select/Default'],

    // Cards & Containers
    ['card_product', 'Card/Product'],
    ['card_user', 'Card/User'],
    ['card_post', 'Card/Post'],
    ['card_metric', 'Card/Metric'],
    ['card_pricing', 'Card/Pricing'],
    ['card_header', 'Card/Header'],
    ['card_body', 'Card/Body'],
    ['card_footer', 'Card/Footer'],

    // Overlays & Feedback
    ['modal_dialog', 'Modal/Dialog'],
    ['modal_confirm', 'Modal/Confirm'],
    ['modal_alert', 'Modal/Alert'],
    ['modal_delete', 'Modal/Delete'],
    ['toast_success', 'Toast/Success'],
    ['toast_error', 'Toast/Error'],
    ['toast_warn', 'Toast/Warning'],
    ['toast_info', 'Toast/Info'],
    ['alert_danger', 'Alert/Danger'],
    ['alert_warning', 'Alert/Warning'],
    ['alert_info', 'Alert/Info'],
    ['alert_success', 'Alert/Success'],
    ['badge_status', 'Badge/Status'],
    ['badge_count', 'Badge/Count'],
    ['badge_new', 'Badge/New'],
    ['badge_dot', 'Badge/Dot'],
    ['pop_over', 'Popover/Default'],
    ['tool_tip', 'Tooltip/Default'],
    ['prog_bar', 'Progress/Bar'],
    ['spin_loader', 'Spinner/Loader'],

    // Tables
    ['tbl_header', 'Table/Header'],
    ['tbl_row', 'Table/Row'],
    ['tbl_cell', 'Table/Cell'],
    ['tbl_footer', 'Table/Footer'],

    // Typography
    ['txt_title', 'Text/Title'],
    ['txt_sub', 'Text/Subtitle'],
    ['txt_body', 'Text/Body'],
    ['txt_capt', 'Text/Caption'],
    ['txt_label', 'Text/Label'],
    ['txt_val', 'Text/Value'],
    ['txt_desc', 'Text/Description'],
  ]);

  // 2. Token Hashtable (Individual word standardization with semantic roles)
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
    ['photo', { text: 'Image', role: 'component' }],
    ['avatar', { text: 'Avatar', role: 'component' }],
    ['avt', { text: 'Avatar', role: 'component' }],
    ['logo', { text: 'Logo', role: 'component' }],
    ['thumb', { text: 'Thumbnail', role: 'component' }],
    ['thumbnail', { text: 'Thumbnail', role: 'component' }],
    ['cover', { text: 'Cover', role: 'component' }],
    ['hero', { text: 'Hero', role: 'component' }],
    ['illus', { text: 'Illustration', role: 'component' }],
    ['illustration', { text: 'Illustration', role: 'component' }],
    ['vector', { text: 'Vector', role: 'component' }],
    ['svg', { text: 'Vector', role: 'component' }],
    ['vid', { text: 'Video', role: 'component' }],
    ['video', { text: 'Video', role: 'component' }],
    ['audio', { text: 'Audio', role: 'component' }],

    // Containers & Layout
    ['card', { text: 'Card', role: 'component' }],
    ['nav', { text: 'Navigation', role: 'component' }],
    ['navbar', { text: 'Navigation', role: 'component' }],
    ['hdr', { text: 'Header', role: 'component' }],
    ['header', { text: 'Header', role: 'component' }],
    ['ftr', { text: 'Footer', role: 'component' }],
    ['footer', { text: 'Footer', role: 'component' }],
    ['sidebar', { text: 'Sidebar', role: 'component' }],
    ['sb', { text: 'Sidebar', role: 'component' }],
    ['drawer', { text: 'Drawer', role: 'component' }],
    ['sheet', { text: 'Sheet', role: 'component' }],
    ['panel', { text: 'Panel', role: 'component' }],
    ['pane', { text: 'Panel', role: 'component' }],
    ['box', { text: 'Box', role: 'component' }],
    ['cnt', { text: 'Container', role: 'component' }],
    ['container', { text: 'Container', role: 'component' }],
    ['wrapper', { text: 'Wrapper', role: 'component' }],
    ['wrap', { text: 'Wrapper', role: 'component' }],
    ['sec', { text: 'Section', role: 'component' }],
    ['sect', { text: 'Section', role: 'component' }],
    ['section', { text: 'Section', role: 'component' }],
    ['stack', { text: 'Stack', role: 'component' }],
    ['vstack', { text: 'VStack', role: 'component' }],
    ['hstack', { text: 'HStack', role: 'component' }],
    ['grid', { text: 'Grid', role: 'component' }],
    ['col', { text: 'Column', role: 'component' }],
    ['column', { text: 'Column', role: 'component' }],
    ['row', { text: 'Row', role: 'component' }],
    ['div', { text: 'Divider', role: 'component' }],
    ['divider', { text: 'Divider', role: 'component' }],
    ['sep', { text: 'Separator', role: 'component' }],
    ['separator', { text: 'Separator', role: 'component' }],
    ['spacer', { text: 'Spacer', role: 'component' }],
    ['space', { text: 'Spacer', role: 'component' }],
    ['bg', { text: 'Background', role: 'component' }],

    // Inputs & Controls
    ['inp', { text: 'Input', role: 'component' }],
    ['input', { text: 'Input', role: 'component' }],
    ['field', { text: 'Input', role: 'component' }],
    ['txtfield', { text: 'TextField', role: 'component' }],
    ['textarea', { text: 'TextArea', role: 'component' }],
    ['txt', { text: 'Text', role: 'component' }],
    ['text', { text: 'Text', role: 'component' }],
    ['lbl', { text: 'Label', role: 'component' }],
    ['label', { text: 'Label', role: 'component' }],
    ['title', { text: 'Title', role: 'component' }],
    ['tit', { text: 'Title', role: 'component' }],
    ['sub', { text: 'Subtitle', role: 'component' }],
    ['subtitle', { text: 'Subtitle', role: 'component' }],
    ['desc', { text: 'Description', role: 'component' }],
    ['capt', { text: 'Caption', role: 'component' }],
    ['val', { text: 'Value', role: 'component' }],
    ['value', { text: 'Value', role: 'component' }],
    ['price', { text: 'Price', role: 'component' }],
    ['count', { text: 'Count', role: 'component' }],
    ['counter', { text: 'Counter', role: 'component' }],
    ['badge', { text: 'Badge', role: 'component' }],
    ['chip', { text: 'Chip', role: 'component' }],
    ['pill', { text: 'Pill', role: 'component' }],
    ['tag', { text: 'Tag', role: 'component' }],
    ['modal', { text: 'Modal', role: 'component' }],
    ['dialog', { text: 'Dialog', role: 'component' }],
    ['dlg', { text: 'Dialog', role: 'component' }],
    ['popup', { text: 'Popover', role: 'component' }],
    ['popover', { text: 'Popover', role: 'component' }],
    ['tooltip', { text: 'Tooltip', role: 'component' }],
    ['tip', { text: 'Tooltip', role: 'component' }],
    ['dropdown', { text: 'Dropdown', role: 'component' }],
    ['drop', { text: 'Dropdown', role: 'component' }],
    ['select', { text: 'Select', role: 'component' }],
    ['sel', { text: 'Select', role: 'component' }],
    ['chk', { text: 'Checkbox', role: 'component' }],
    ['checkbox', { text: 'Checkbox', role: 'component' }],
    ['rad', { text: 'Radio', role: 'component' }],
    ['radio', { text: 'Radio', role: 'component' }],
    ['sw', { text: 'Switch', role: 'component' }],
    ['switch', { text: 'Switch', role: 'component' }],
    ['toggle', { text: 'Toggle', role: 'component' }],
    ['slider', { text: 'Slider', role: 'component' }],
    ['sld', { text: 'Slider', role: 'component' }],
    ['stepper', { text: 'Stepper', role: 'component' }],
    ['picker', { text: 'Picker', role: 'component' }],
    ['upload', { text: 'Upload', role: 'component' }],
    ['uploader', { text: 'Upload', role: 'component' }],
    ['toast', { text: 'Toast', role: 'component' }],
    ['snack', { text: 'Snackbar', role: 'component' }],
    ['snackbar', { text: 'Snackbar', role: 'component' }],
    ['banner', { text: 'Banner', role: 'component' }],
    ['alert', { text: 'Alert', role: 'component' }],
    ['notif', { text: 'Notification', role: 'component' }],
    ['notification', { text: 'Notification', role: 'component' }],
    ['loader', { text: 'Loader', role: 'component' }],
    ['loading', { text: 'Loader', role: 'component' }],
    ['spin', { text: 'Spinner', role: 'component' }],
    ['spinner', { text: 'Spinner', role: 'component' }],
    ['prog', { text: 'Progress', role: 'component' }],
    ['progress', { text: 'Progress', role: 'component' }],
    ['skel', { text: 'Skeleton', role: 'component' }],
    ['skeleton', { text: 'Skeleton', role: 'component' }],

    // Navigation & Lists
    ['tab', { text: 'Tabs', role: 'component' }],
    ['tabs', { text: 'Tabs', role: 'component' }],
    ['list', { text: 'List', role: 'component' }],
    ['item', { text: 'Item', role: 'component' }],
    ['menu', { text: 'Menu', role: 'component' }],
    ['mnu', { text: 'Menu', role: 'component' }],
    ['toolbar', { text: 'Toolbar', role: 'component' }],
    ['tb', { text: 'Toolbar', role: 'component' }],
    ['crumb', { text: 'Breadcrumb', role: 'component' }],
    ['breadcrumb', { text: 'Breadcrumb', role: 'component' }],
    ['pag', { text: 'Pagination', role: 'component' }],
    ['pagination', { text: 'Pagination', role: 'component' }],
    ['table', { text: 'Table', role: 'component' }],
    ['tbl', { text: 'Table', role: 'component' }],
    ['cell', { text: 'Cell', role: 'component' }],

    // Variants
    ['primary', { text: 'Primary', role: 'variant' }],
    ['prim', { text: 'Primary', role: 'variant' }],
    ['secondary', { text: 'Secondary', role: 'variant' }],
    ['sec', { text: 'Secondary', role: 'variant' }],
    ['tertiary', { text: 'Tertiary', role: 'variant' }],
    ['tert', { text: 'Tertiary', role: 'variant' }],
    ['danger', { text: 'Danger', role: 'variant' }],
    ['destructive', { text: 'Danger', role: 'variant' }],
    ['err', { text: 'Error', role: 'variant' }],
    ['error', { text: 'Error', role: 'variant' }],
    ['success', { text: 'Success', role: 'variant' }],
    ['succ', { text: 'Success', role: 'variant' }],
    ['warn', { text: 'Warning', role: 'variant' }],
    ['warning', { text: 'Warning', role: 'variant' }],
    ['info', { text: 'Info', role: 'variant' }],
    ['outline', { text: 'Outline', role: 'variant' }],
    ['outlined', { text: 'Outline', role: 'variant' }],
    ['ghost', { text: 'Ghost', role: 'variant' }],
    ['filled', { text: 'Filled', role: 'variant' }],
    ['link', { text: 'Link', role: 'variant' }],
    ['tonal', { text: 'Tonal', role: 'variant' }],
    ['elevated', { text: 'Elevated', role: 'variant' }],
    ['flat', { text: 'Flat', role: 'variant' }],
    ['subtle', { text: 'Subtle', role: 'variant' }],
    ['inverse', { text: 'Inverse', role: 'variant' }],
    ['brand', { text: 'Brand', role: 'variant' }],
    ['accent', { text: 'Accent', role: 'variant' }],
    ['muted', { text: 'Muted', role: 'variant' }],

    // Sizes
    ['xs', { text: 'XS', role: 'size' }],
    ['sm', { text: 'Small', role: 'size' }],
    ['small', { text: 'Small', role: 'size' }],
    ['md', { text: 'Medium', role: 'size' }],
    ['medium', { text: 'Medium', role: 'size' }],
    ['lg', { text: 'Large', role: 'size' }],
    ['large', { text: 'Large', role: 'size' }],
    ['xl', { text: 'XL', role: 'size' }],
    ['2xl', { text: '2XL', role: 'size' }],
    ['compact', { text: 'Compact', role: 'size' }],
    ['mini', { text: 'Mini', role: 'size' }],

    // States
    ['default', { text: 'Default', role: 'state' }],
    ['def', { text: 'Default', role: 'state' }],
    ['hover', { text: 'Hover', role: 'state' }],
    ['hov', { text: 'Hover', role: 'state' }],
    ['active', { text: 'Active', role: 'state' }],
    ['act', { text: 'Active', role: 'state' }],
    ['focus', { text: 'Focus', role: 'state' }],
    ['focused', { text: 'Focus', role: 'state' }],
    ['disabled', { text: 'Disabled', role: 'state' }],
    ['dis', { text: 'Disabled', role: 'state' }],
    ['pressed', { text: 'Pressed', role: 'state' }],
    ['selected', { text: 'Selected', role: 'state' }],
    ['sel', { text: 'Selected', role: 'state' }],
    ['checked', { text: 'Checked', role: 'state' }],
    ['unchecked', { text: 'Unchecked', role: 'state' }],
    ['open', { text: 'Open', role: 'state' }],
    ['closed', { text: 'Closed', role: 'state' }],
    ['expanded', { text: 'Expanded', role: 'state' }],
    ['collapsed', { text: 'Collapsed', role: 'state' }],
  ]);

  /**
   * Rule B: Pattern Matching for "Already Standardized"
   * Requires TitleCase segments separated by slashes (e.g. "Button/Primary", "Input/Password/Default")
   */
  public isAlreadyStandardized(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || Tokenizer.isGenericName(trimmed)) return false;

    // Pattern: CapitalWord/CapitalWord(/CapitalWord)* optionally followed by -1, -2 or space 1, 2
    const standardUIRegex = /^[A-Z][a-zA-Z0-9]*(?:\/[A-Z][a-zA-Z0-9]*)+(?:[-\s]\d+)?$/;
    return standardUIRegex.test(trimmed);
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
   * Smart reordering: Component -> Variant -> Size -> State -> Index
   */
  public formatTokens(tokens: StandardizedToken[], trailingNumber?: string): string {
    const sorted = [...tokens].sort(
      (a, b) => ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role]
    );

    const parts = sorted.map((t) => t.text);
    const base = parts.join('/');
    return trailingNumber ? `${base}-${trailingNumber}` : base;
  }
}
