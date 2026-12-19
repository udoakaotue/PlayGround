export type SectionId = 'enter' | 'play' | 'type' | 'experiment' | 'remix' | 'exit';

export interface SectionDefinition {
  readonly index: string;
  readonly id: SectionId;
  readonly navLabel: string;
  readonly title: string;
  readonly surface: 'paper' | 'ink' | 'purple' | 'orange';
}

/**
 * Sections currently mounted in the application.
 * Expand this list in Stages 3–5 as each section is implemented —
 * Navigation automatically promotes each entry to a live anchor link without rewrites.
 */
export const ACTIVE_SECTION_IDS: readonly SectionId[] = [
  'enter',
  'play',
  'type',
  'experiment',
  'remix',
  'exit',
] as const;

export function isSectionActive(id: SectionId): boolean {
  return ACTIVE_SECTION_IDS.includes(id);
}

export const PROJECT_IDENTITY = {
  name: 'PLAY//GROUND',
  compactName: 'PLAY//',
  tagline: 'DESIGNED TO MOVE. BUILT TO PLAY.',
  supportingPhrase: 'MOVE IT. BREAK IT. PLAY WITH IT.',
  principle: 'Disciplined structure. Unpredictable expression.',
  direction: 'Kinetic Print Lab × Swiss Kinetic Machine',
} as const;

export const CREATOR_IDENTITY = {
  name: '(Etini)²',
  pronounced: 'Etini Squared',
  attributionPrimary: 'A creative experiment by (Etini)².',
  attributionAlternative: 'Designed and developed by (Etini)².',
} as const;

export const SECTIONS: readonly SectionDefinition[] = [
  { index: '01', id: 'enter', navLabel: '01 / ENTER', title: 'The Entrance', surface: 'paper' },
  { index: '02', id: 'play', navLabel: '02 / PLAY', title: 'Shape Laboratory', surface: 'ink' },
  { index: '03', id: 'type', navLabel: '03 / TYPE', title: 'Type in Motion', surface: 'purple' },
  { index: '04', id: 'experiment', navLabel: '04 / EXPERIMENT', title: 'Motion Experiments', surface: 'paper' },
  { index: '05', id: 'remix', navLabel: '05 / REMIX', title: 'Interactive Poster', surface: 'orange' },
  { index: '06', id: 'exit', navLabel: '06 / EXIT', title: 'The Exit', surface: 'ink' },
] as const;
