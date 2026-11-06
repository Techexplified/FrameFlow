import { StandardizedToken, TokenRole, ROLE_PRIORITY } from '../roles';
import { Tokenizer } from '../tokenizer';

/**
 * Developer-Friendly Profile: kebab-case
 * Examples: button-primary, image-profile, icon-search
 */
export class DevFriendlyProfile {
  public readonly id = 'dev-friendly';
  public readonly name = 'Developer-friendly';

  private exactMap: Map<string, string> = new Map([
    // Buttons & Actions
    ['btn_primary', 'button-primary'],
    ['btn_secondary', 'button-secondary'],
    ['btn_tertiary', 'button-tertiary'],
    ['btn_danger', 'button-danger'],
    ['btn_destructive', 'button-danger'],
    ['btn_ghost', 'button-ghost'],
    ['btn_outline', 'button-outline'],
    ['btn_link', 'button-link'],
    ['btn_icon', 'button-icon'],
    ['btn_fab', 'button-fab'],
    ['btn_close', 'button-close'],
    ['btn_back', 'button-back'],
    ['btn_submit', 'button-submit'],
    ['btn_cancel', 'button-cancel'],
    ['btn_grp', 'button-group'],
    ['btn_group', 'button-group'],

    // Images & Media
    ['img_profile', 'image-profile'],
    ['img_avatar', 'image-avatar'],
    ['img_hero', 'image-hero'],
    ['img_thumb', 'image-thumbnail'],
    ['img_thumbnail', 'image-thumbnail'],
    ['img_cover', 'image-cover'],
    ['img_product', 'image-product'],
    ['img_logo', 'image-logo'],
    ['img_banner', 'image-banner'],
    ['illus_empty', 'illustration-empty'],
    ['illus_hero', 'illustration-hero'],

    // Icons
    ['icn_search', 'icon-search'],
    ['icn_close', 'icon-close'],
    ['icn_menu', 'icon-menu'],
    ['icn_check', 'icon-check'],
    ['icn_arrow', 'icon-arrow'],
    ['icn_chevron', 'icon-chevron'],
    ['icn_back', 'icon-back'],
    ['icn_filter', 'icon-filter'],
    ['icn_edit', 'icon-edit'],
    ['icn_delete', 'icon-delete'],
    ['icn_trash', 'icon-delete'],
    ['icn_settings', 'icon-settings'],
    ['icn_user', 'icon-user'],
    ['icn_heart', 'icon-heart'],
    ['icn_share', 'icon-share'],
    ['icn_bell', 'icon-notification'],
    ['icn_notif', 'icon-notification'],
    ['icn_info', 'icon-info'],
    ['icn_help', 'icon-help'],
    ['icn_plus', 'icon-add'],
    ['icn_add', 'icon-add'],
    ['icn_download', 'icon-download'],
    ['icn_upload', 'icon-upload'],
    ['icn_eye', 'icon-visibility'],

    // Navigation
    ['nav_bar', 'navigation-bar'],
    ['nav_header', 'navigation-header'],
    ['nav_footer', 'navigation-footer'],
    ['nav_side', 'navigation-sidebar'],
    ['nav_sidebar', 'navigation-sidebar'],
    ['nav_bottom', 'navigation-bottom'],
    ['nav_tabs', 'navigation-tabs'],
    ['nav_tab', 'navigation-tab'],
    ['hdr_main', 'header-main'],
    ['hdr_nav', 'navigation-header'],
    ['ftr_main', 'footer-main'],
    ['menu_item', 'menu-item'],
    ['bread_crumb', 'breadcrumb-item'],

    // Forms & Inputs
    ['inp_text', 'input-text'],
    ['inp_search', 'input-search'],
    ['inp_password', 'input-password'],
    ['inp_pass', 'input-password'],
    ['inp_email', 'input-email'],
    ['inp_number', 'input-number'],
    ['inp_phone', 'input-phone'],
    ['inp_date', 'input-date'],
    ['txt_field', 'input-text'],
    ['txt_area', 'input-textarea'],
    ['chk_box', 'checkbox-default'],
    ['rad_btn', 'radio-default'],
    ['sw_toggle', 'switch-default'],
    ['drop_down', 'dropdown-default'],
    ['sel_box', 'select-default'],

    // Containers & Cards
    ['card_product', 'card-product'],
    ['card_user', 'card-user'],
    ['card_post', 'card-post'],
    ['card_metric', 'card-metric'],
    ['card_pricing', 'card-pricing'],
    ['card_header', 'card-header'],
    ['card_body', 'card-body'],
    ['card_footer', 'card-footer'],

    // Overlays & Feedback
    ['modal_dialog', 'modal-dialog'],
    ['modal_confirm', 'modal-confirm'],
    ['modal_alert', 'modal-alert'],
    ['modal_delete', 'modal-delete'],
    ['toast_success', 'toast-success'],
    ['toast_error', 'toast-error'],
    ['toast_warn', 'toast-warning'],
    ['toast_info', 'toast-info'],
    ['alert_danger', 'alert-danger'],
    ['alert_warning', 'alert-warning'],
    ['alert_info', 'alert-info'],
    ['alert_success', 'alert-success'],
    ['badge_status', 'badge-status'],
    ['badge_count', 'badge-count'],
    ['badge_new', 'badge-new'],
    ['badge_dot', 'badge-dot'],
    ['pop_over', 'popover-default'],
    ['tool_tip', 'tooltip-default'],
    ['prog_bar', 'progress-bar'],
    ['spin_loader', 'spinner-loader'],

    // Tables
    ['tbl_header', 'table-header'],
    ['tbl_row', 'table-row'],
    ['tbl_cell', 'table-cell'],
    ['tbl_footer', 'table-footer'],

    // Typography
    ['txt_title', 'text-title'],
    ['txt_sub', 'text-subtitle'],
    ['txt_body', 'text-body'],
    ['txt_capt', 'text-caption'],
    ['txt_label', 'text-label'],
    ['txt_val', 'text-value'],
    ['txt_desc', 'text-description'],
  ]);

  private tokenMap: Map<string, { text: string; role: TokenRole }> = new Map([
    // Components
    ['btn', { text: 'button', role: 'component' }],
    ['button', { text: 'button', role: 'component' }],
    ['fab', { text: 'fab', role: 'component' }],
    ['icn', { text: 'icon', role: 'component' }],
    ['ico', { text: 'icon', role: 'component' }],
    ['icon', { text: 'icon', role: 'component' }],
    ['img', { text: 'image', role: 'component' }],
    ['pic', { text: 'image', role: 'component' }],
    ['image', { text: 'image', role: 'component' }],
    ['photo', { text: 'image', role: 'component' }],
    ['avatar', { text: 'avatar', role: 'component' }],
    ['avt', { text: 'avatar', role: 'component' }],
    ['logo', { text: 'logo', role: 'component' }],
    ['thumb', { text: 'thumbnail', role: 'component' }],
    ['thumbnail', { text: 'thumbnail', role: 'component' }],
    ['cover', { text: 'cover', role: 'component' }],
    ['hero', { text: 'hero', role: 'component' }],
    ['illus', { text: 'illustration', role: 'component' }],
    ['illustration', { text: 'illustration', role: 'component' }],
    ['vector', { text: 'vector', role: 'component' }],
    ['svg', { text: 'vector', role: 'component' }],
    ['vid', { text: 'video', role: 'component' }],
    ['video', { text: 'video', role: 'component' }],
    ['audio', { text: 'audio', role: 'component' }],

    // Containers & Layout
    ['card', { text: 'card', role: 'component' }],
    ['nav', { text: 'navigation', role: 'component' }],
    ['navbar', { text: 'navigation', role: 'component' }],
    ['hdr', { text: 'header', role: 'component' }],
    ['header', { text: 'header', role: 'component' }],
    ['ftr', { text: 'footer', role: 'component' }],
    ['footer', { text: 'footer', role: 'component' }],
    ['sidebar', { text: 'sidebar', role: 'component' }],
    ['sb', { text: 'sidebar', role: 'component' }],
    ['drawer', { text: 'drawer', role: 'component' }],
    ['sheet', { text: 'sheet', role: 'component' }],
    ['panel', { text: 'panel', role: 'component' }],
    ['pane', { text: 'panel', role: 'component' }],
    ['box', { text: 'box', role: 'component' }],
    ['cnt', { text: 'container', role: 'component' }],
    ['container', { text: 'container', role: 'component' }],
    ['wrapper', { text: 'wrapper', role: 'component' }],
    ['wrap', { text: 'wrapper', role: 'component' }],
    ['sec', { text: 'section', role: 'component' }],
    ['sect', { text: 'section', role: 'component' }],
    ['section', { text: 'section', role: 'component' }],
    ['stack', { text: 'stack', role: 'component' }],
    ['vstack', { text: 'vstack', role: 'component' }],
    ['hstack', { text: 'hstack', role: 'component' }],
    ['grid', { text: 'grid', role: 'component' }],
    ['col', { text: 'column', role: 'component' }],
    ['column', { text: 'column', role: 'component' }],
    ['row', { text: 'row', role: 'component' }],
    ['div', { text: 'divider', role: 'component' }],
    ['divider', { text: 'divider', role: 'component' }],
    ['sep', { text: 'separator', role: 'component' }],
    ['separator', { text: 'separator', role: 'component' }],
    ['spacer', { text: 'spacer', role: 'component' }],
    ['space', { text: 'spacer', role: 'component' }],
    ['bg', { text: 'background', role: 'component' }],

    // Inputs & Controls
    ['inp', { text: 'input', role: 'component' }],
    ['input', { text: 'input', role: 'component' }],
    ['field', { text: 'input', role: 'component' }],
    ['txtfield', { text: 'textfield', role: 'component' }],
    ['textarea', { text: 'textarea', role: 'component' }],
    ['txt', { text: 'text', role: 'component' }],
    ['text', { text: 'text', role: 'component' }],
    ['lbl', { text: 'label', role: 'component' }],
    ['label', { text: 'label', role: 'component' }],
    ['title', { text: 'title', role: 'component' }],
    ['tit', { text: 'title', role: 'component' }],
    ['sub', { text: 'subtitle', role: 'component' }],
    ['subtitle', { text: 'subtitle', role: 'component' }],
    ['desc', { text: 'description', role: 'component' }],
    ['capt', { text: 'caption', role: 'component' }],
    ['val', { text: 'value', role: 'component' }],
    ['value', { text: 'value', role: 'component' }],
    ['price', { text: 'price', role: 'component' }],
    ['count', { text: 'count', role: 'component' }],
    ['counter', { text: 'counter', role: 'component' }],
    ['badge', { text: 'badge', role: 'component' }],
    ['chip', { text: 'chip', role: 'component' }],
    ['pill', { text: 'pill', role: 'component' }],
    ['tag', { text: 'tag', role: 'component' }],
    ['modal', { text: 'modal', role: 'component' }],
    ['dialog', { text: 'dialog', role: 'component' }],
    ['dlg', { text: 'dialog', role: 'component' }],
    ['popup', { text: 'popover', role: 'component' }],
    ['popover', { text: 'popover', role: 'component' }],
    ['tooltip', { text: 'tooltip', role: 'component' }],
    ['tip', { text: 'tooltip', role: 'component' }],
    ['dropdown', { text: 'dropdown', role: 'component' }],
    ['drop', { text: 'dropdown', role: 'component' }],
    ['select', { text: 'select', role: 'component' }],
    ['sel', { text: 'select', role: 'component' }],
    ['chk', { text: 'checkbox', role: 'component' }],
    ['checkbox', { text: 'checkbox', role: 'component' }],
    ['rad', { text: 'radio', role: 'component' }],
    ['radio', { text: 'radio', role: 'component' }],
    ['sw', { text: 'switch', role: 'component' }],
    ['switch', { text: 'switch', role: 'component' }],
    ['toggle', { text: 'toggle', role: 'component' }],
    ['slider', { text: 'slider', role: 'component' }],
    ['sld', { text: 'slider', role: 'component' }],
    ['stepper', { text: 'stepper', role: 'component' }],
    ['picker', { text: 'picker', role: 'component' }],
    ['upload', { text: 'upload', role: 'component' }],
    ['uploader', { text: 'upload', role: 'component' }],
    ['toast', { text: 'toast', role: 'component' }],
    ['snack', { text: 'snackbar', role: 'component' }],
    ['snackbar', { text: 'snackbar', role: 'component' }],
    ['banner', { text: 'banner', role: 'component' }],
    ['alert', { text: 'alert', role: 'component' }],
    ['notif', { text: 'notification', role: 'component' }],
    ['notification', { text: 'notification', role: 'component' }],
    ['loader', { text: 'loader', role: 'component' }],
    ['loading', { text: 'loader', role: 'component' }],
    ['spin', { text: 'spinner', role: 'component' }],
    ['spinner', { text: 'spinner', role: 'component' }],
    ['prog', { text: 'progress', role: 'component' }],
    ['progress', { text: 'progress', role: 'component' }],
    ['skel', { text: 'skeleton', role: 'component' }],
    ['skeleton', { text: 'skeleton', role: 'component' }],

    // Navigation & Lists
    ['tab', { text: 'tabs', role: 'component' }],
    ['tabs', { text: 'tabs', role: 'component' }],
    ['list', { text: 'list', role: 'component' }],
    ['item', { text: 'item', role: 'component' }],
    ['menu', { text: 'menu', role: 'component' }],
    ['mnu', { text: 'menu', role: 'component' }],
    ['toolbar', { text: 'toolbar', role: 'component' }],
    ['tb', { text: 'toolbar', role: 'component' }],
    ['crumb', { text: 'breadcrumb', role: 'component' }],
    ['breadcrumb', { text: 'breadcrumb', role: 'component' }],
    ['pag', { text: 'pagination', role: 'component' }],
    ['pagination', { text: 'pagination', role: 'component' }],
    ['table', { text: 'table', role: 'component' }],
    ['tbl', { text: 'table', role: 'component' }],
    ['cell', { text: 'cell', role: 'component' }],

    // Variants
    ['primary', { text: 'primary', role: 'variant' }],
    ['prim', { text: 'primary', role: 'variant' }],
    ['secondary', { text: 'secondary', role: 'variant' }],
    ['sec', { text: 'secondary', role: 'variant' }],
    ['tertiary', { text: 'tertiary', role: 'variant' }],
    ['tert', { text: 'tertiary', role: 'variant' }],
    ['danger', { text: 'danger', role: 'variant' }],
    ['destructive', { text: 'danger', role: 'variant' }],
    ['err', { text: 'error', role: 'variant' }],
    ['error', { text: 'error', role: 'variant' }],
    ['success', { text: 'success', role: 'variant' }],
    ['succ', { text: 'success', role: 'variant' }],
    ['warn', { text: 'warning', role: 'variant' }],
    ['warning', { text: 'warning', role: 'variant' }],
    ['info', { text: 'info', role: 'variant' }],
    ['outline', { text: 'outline', role: 'variant' }],
    ['outlined', { text: 'outline', role: 'variant' }],
    ['ghost', { text: 'ghost', role: 'variant' }],
    ['filled', { text: 'filled', role: 'variant' }],
    ['link', { text: 'link', role: 'variant' }],
    ['tonal', { text: 'tonal', role: 'variant' }],
    ['elevated', { text: 'elevated', role: 'variant' }],
    ['flat', { text: 'flat', role: 'variant' }],
    ['subtle', { text: 'subtle', role: 'variant' }],
    ['inverse', { text: 'inverse', role: 'variant' }],
    ['brand', { text: 'brand', role: 'variant' }],
    ['accent', { text: 'accent', role: 'variant' }],
    ['muted', { text: 'muted', role: 'variant' }],

    // Sizes
    ['xs', { text: 'xs', role: 'size' }],
    ['sm', { text: 'small', role: 'size' }],
    ['small', { text: 'small', role: 'size' }],
    ['md', { text: 'medium', role: 'size' }],
    ['medium', { text: 'medium', role: 'size' }],
    ['lg', { text: 'large', role: 'size' }],
    ['large', { text: 'large', role: 'size' }],
    ['xl', { text: 'xl', role: 'size' }],
    ['2xl', { text: '2xl', role: 'size' }],
    ['compact', { text: 'compact', role: 'size' }],
    ['mini', { text: 'mini', role: 'size' }],

    // States
    ['default', { text: 'default', role: 'state' }],
    ['def', { text: 'default', role: 'state' }],
    ['hover', { text: 'hover', role: 'state' }],
    ['hov', { text: 'hover', role: 'state' }],
    ['active', { text: 'active', role: 'state' }],
    ['act', { text: 'active', role: 'state' }],
    ['focus', { text: 'focus', role: 'state' }],
    ['focused', { text: 'focus', role: 'state' }],
    ['disabled', { text: 'disabled', role: 'state' }],
    ['dis', { text: 'disabled', role: 'state' }],
    ['pressed', { text: 'pressed', role: 'state' }],
    ['selected', { text: 'selected', role: 'state' }],
    ['sel', { text: 'selected', role: 'state' }],
    ['checked', { text: 'checked', role: 'state' }],
    ['unchecked', { text: 'unchecked', role: 'state' }],
    ['open', { text: 'open', role: 'state' }],
    ['closed', { text: 'closed', role: 'state' }],
    ['expanded', { text: 'expanded', role: 'state' }],
    ['collapsed', { text: 'collapsed', role: 'state' }],
  ]);

  public isAlreadyStandardized(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || Tokenizer.isGenericName(trimmed)) return false;

    // Pattern: word-word(-word)*
    const kebabRegex = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;
    return kebabRegex.test(trimmed);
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

    const parts = sorted.map((t) => t.text.toLowerCase());
    if (trailingNumber) {
      parts.push(trailingNumber);
    }

    return parts.join('-');
  }
}
