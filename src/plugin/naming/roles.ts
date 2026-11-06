/**
 * Semantic roles for tokens to enable intelligent reordering:
 * [Component] / [Variant] / [Size] / [State] / [Index]
 */

export type TokenRole =
  | 'component'
  | 'variant'
  | 'size'
  | 'state'
  | 'modifier'
  | 'index'
  | 'unknown';

export const ROLE_PRIORITY: Record<TokenRole, number> = {
  component: 1,
  variant: 2,
  size: 3,
  state: 4,
  modifier: 5,
  index: 6,
  unknown: 7,
};

export interface StandardizedToken {
  original: string;
  text: string;
  role: TokenRole;
}
