import type {
  SectionBoundaryId,
  SectionTransitionContract,
} from './transitionTypes';

/**
 * Canonical section-to-section transition contracts for PLAY//GROUND.
 *
 * - `enter-to-play`: Stacked circular `clip-path` reveal originating from
 *   the Entrance hero's Orange circle (`Math.hypot` farthest-corner radius).
 * - `play-to-type`: Prepared Stage 4 handoff using the Codrops 12-strip
 *   `viewBox="0 0 100 100"` `crispEdges` SVG mask reveal (`+0.05` strip overlap,
 *   `stagger: 0.02`, device-scaled 12 / 8 / 6 strips, rebuilt on resize).
 * - Future Stage 5 (`Motion Experiments`): planned optional `grid-cell-reveal`
 *   (random or column-wave SVG cell mask; documented only, not built yet).
 */
export const SECTION_TRANSITION_CONTRACTS: Record<
  'enter-to-play' | 'play-to-type' | 'type-to-experiment' | 'experiment-to-remix',
  SectionTransitionContract
> = {
  'enter-to-play': {
    boundaryId: 'enter-to-play',
    primaryPreset: 'circle-reveal',
    companionPreset: 'continuous-morph',
    outgoing: {
      sectionId: 'enter',
      surfaceColor: '#F5F0E8',
      accentColor: '#FF4D00',
      anchorMorphId: 'pg-morph-01-circle',
    },
    incoming: {
      sectionId: 'play',
      surfaceColor: '#171717',
      accentColor: '#FF4D00',
      anchorMorphId: 'pg-morph-01-circle',
    },
  },
  'play-to-type': {
    boundaryId: 'play-to-type',
    primaryPreset: 'svg-sliced-mask',
    companionPreset: 'shape-to-type',
    outgoing: {
      sectionId: 'play',
      surfaceColor: '#7038FF',
      accentColor: '#DFFF00',
      anchorMorphId: 'pg-morph-01-circle',
    },
    incoming: {
      sectionId: 'type',
      surfaceColor: '#171717',
      accentColor: '#FF4D00',
      anchorMorphId: 'pg-morph-01-circle',
    },
  },
  'type-to-experiment': {
    boundaryId: 'type-to-experiment',
    primaryPreset: 'grid-cell-reveal',
    outgoing: {
      sectionId: 'type',
      surfaceColor: '#F5F0E8',
      accentColor: '#FF4D00',
    },
    incoming: {
      sectionId: 'experiment',
      surfaceColor: '#FF4D00',
      accentColor: '#171717',
    },
  },
  'experiment-to-remix': {
    boundaryId: 'experiment-to-remix',
    primaryPreset: 'poster-curtain',
    outgoing: {
      sectionId: 'experiment',
      surfaceColor: '#F5F0E8',
      accentColor: '#7038FF',
    },
    incoming: {
      sectionId: 'remix',
      surfaceColor: '#FF4D00',
      accentColor: '#171717',
    },
  },
};

export function getTransitionContract(
  boundaryId: Extract<
    SectionBoundaryId,
    'enter-to-play' | 'play-to-type' | 'type-to-experiment' | 'experiment-to-remix'
  >,
): SectionTransitionContract {
  return SECTION_TRANSITION_CONTRACTS[boundaryId];
}
