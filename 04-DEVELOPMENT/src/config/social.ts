export const PORTFOLIO_URL_PENDING = 'PORTFOLIO_URL_PENDING' as const;

export interface SocialLinkConfig {
  readonly id: 'linkedin' | 'github' | 'portfolio';
  readonly label: string;
  readonly url: string;
  readonly isConfigured: boolean;
}

const envPortfolioUrl =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_PORTFOLIO_URL
    ? String(import.meta.env.VITE_PORTFOLIO_URL).trim()
    : '';

/**
 * Confirmed external profile links for Section 06 (The Exit).
 * Portfolio link appears ONLY when `VITE_PORTFOLIO_URL` is configured.
 */
export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/in/etini-udoaka-704a14254/',
  github: 'https://github.com/udoakaotue',
  portfolio: envPortfolioUrl || (PORTFOLIO_URL_PENDING as string),
} as const;

export function isPortfolioUrlConfigured(url: string = SOCIAL_LINKS.portfolio): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    trimmed !== PORTFOLIO_URL_PENDING &&
    /^https?:\/\//i.test(trimmed)
  );
}

export const SOCIAL_LINK_LIST: readonly SocialLinkConfig[] = [
  {
    id: 'portfolio',
    label: 'Portfolio',
    url: SOCIAL_LINKS.portfolio,
    isConfigured: isPortfolioUrlConfigured(SOCIAL_LINKS.portfolio),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: SOCIAL_LINKS.linkedin,
    isConfigured: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    url: SOCIAL_LINKS.github,
    isConfigured: true,
  },
];
