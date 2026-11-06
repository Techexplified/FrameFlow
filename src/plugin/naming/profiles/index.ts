import { NamingProfileId } from '../../../shared/types';
import { StandardizedToken, TokenRole } from '../roles';
import { StandardUIProfile } from './standardUI';
import { DevFriendlyProfile } from './devFriendly';
import { DesignSystemProfile } from './designSystem';
import { MinimalProfile } from './minimal';

export interface ProfileStrategy {
  id: NamingProfileId;
  name: string;
  isAlreadyStandardized(name: string): boolean;
  getExactMatch(name: string): string | null;
  getTokenMatch(token: string): { text: string; role: TokenRole } | null;
  formatTokens(tokens: StandardizedToken[], trailingNumber?: string): string;
}

const strategies: Record<NamingProfileId, ProfileStrategy> = {
  'standard-ui': new StandardUIProfile(),
  'dev-friendly': new DevFriendlyProfile(),
  'design-system': new DesignSystemProfile(),
  'minimal': new MinimalProfile(),
};

export function getProfileStrategy(id: NamingProfileId = 'standard-ui'): ProfileStrategy {
  return strategies[id] || strategies['standard-ui'];
}
