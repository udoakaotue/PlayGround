export interface SiteMetadata {
  readonly title: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly themeColor: string;
  readonly faviconSvg: string;
  readonly faviconPng32: string;
  readonly appleTouchIcon: string;
  readonly ogImage: string;
  readonly locale: string;
}

export const SITE_METADATA: SiteMetadata = {
  title: 'PLAY//GROUND — DESIGNED TO MOVE. BUILT TO PLAY.',
  shortTitle: 'PLAY//GROUND',
  description:
    'An experimental 2D animated and interactive website exploring movement, typography, visual composition, shapes, and playful interactions. A creative experiment by (Etini)².',
  themeColor: '#F5F0E8',
  faviconSvg: '/assets/brand/favicon/pg-favicon.svg',
  faviconPng32: '/assets/brand/favicon/pg-favicon-32x32.png',
  appleTouchIcon: '/assets/brand/favicon/pg-favicon-180x180.png',
  ogImage: '/assets/brand/png/pg-wordmark-primary-dark-1280w.png',
  locale: 'en_US',
};
