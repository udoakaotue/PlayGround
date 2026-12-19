/**
 * Central verified asset registry for PLAY//GROUND.
 * Every path maps directly to an unmodified production file staged in public/assets/.
 */
export const ASSETS = {
  brand: {
    wordmarkPrimaryDark: '/assets/brand/svg/pg-wordmark-primary-dark.svg',
    wordmarkPrimaryLight: '/assets/brand/svg/pg-wordmark-primary-light.svg',
    wordmarkInvertedLime: '/assets/brand/svg/pg-wordmark-inverted-lime.svg',
    wordmarkMonoDark: '/assets/brand/svg/pg-wordmark-mono-dark.svg',
    wordmarkMonoLight: '/assets/brand/svg/pg-wordmark-mono-light.svg',
    wordmarkCompactDark: '/assets/brand/svg/pg-wordmark-compact-dark.svg',
    wordmarkCompactLight: '/assets/brand/svg/pg-wordmark-compact-light.svg',
    wordmarkCompactMonoDark: '/assets/brand/svg/pg-wordmark-compact-mono-dark.svg',
    faviconSvg: '/assets/brand/favicon/pg-favicon.svg',
    faviconOrangeSvg: '/assets/brand/favicon/pg-favicon-orange.svg',
  },

  /**
   * Official (Etini)² Creator Brand Assets (byte-for-byte unmodified).
   * Preserve original -21.15deg slant, 0.44h clear space, >= 28px min width.
   */
  creatorAttribution: {
    emblemBlack: '/assets/brand-attribution/svg/E2-emblem-black.svg',
    emblemWhite: '/assets/brand-attribution/svg/E2-emblem-white.svg',
    emblemPureWhite: '/assets/brand-attribution/svg/E2-emblem-pure-white.svg',
    emblemCobaltAccent: '/assets/brand-attribution/svg/E2-emblem-cobalt-accent.svg',
    wordmarkDark: '/assets/brand-attribution/svg/Etini-Squared-wordmark-dark.svg',
    wordmarkLight: '/assets/brand-attribution/svg/Etini-Squared-wordmark-light.svg',
    emblemBlackPng: '/assets/brand-attribution/png/E2-emblem-black-1024px.png',
    emblemWhitePng: '/assets/brand-attribution/png/E2-emblem-white-1024px.png',
  },

  shapes: {
    primitives: {
      circle: '/assets/shapes/primitives/pg-shape-circle.svg',
      square: '/assets/shapes/primitives/pg-shape-square.svg',
      roundedRect: '/assets/shapes/primitives/pg-shape-rounded-rect.svg',
      triangle: '/assets/shapes/primitives/pg-shape-triangle.svg',
      starburst: '/assets/shapes/primitives/pg-shape-starburst.svg',
      irregularPolygon: '/assets/shapes/primitives/pg-shape-irregular-polygon.svg',
      organicBlob: '/assets/shapes/primitives/pg-shape-organic-blob.svg',
      slashBlock: '/assets/shapes/primitives/pg-shape-slash-block.svg',
    },
    morphs: {
      circle: '/assets/shapes/morphs/pg-morph-01-circle.svg',
      blob: '/assets/shapes/morphs/pg-morph-02-blob.svg',
      star: '/assets/shapes/morphs/pg-morph-03-star.svg',
      squircle: '/assets/shapes/morphs/pg-morph-04-squircle.svg',
      polygon: '/assets/shapes/morphs/pg-morph-05-polygon.svg',
      manifestJson: '/assets/shapes/morphs/pg-morph-paths.json',
    },
    compositions: {
      heroStage: '/assets/shapes/compositions/pg-comp-hero-stage.svg',
      elasticObject: '/assets/shapes/compositions/pg-comp-elastic-object.svg',
      infiniteLoop: '/assets/shapes/compositions/pg-comp-infinite-loop.svg',
      parallaxField: '/assets/shapes/compositions/pg-comp-parallax-field.svg',
    },
  },

  motifs: {
    arrows: {
      right: '/assets/motifs/arrows/pg-arrow-right.svg',
      ne: '/assets/motifs/arrows/pg-arrow-ne.svg',
      se: '/assets/motifs/arrows/pg-arrow-se.svg',
      down: '/assets/motifs/arrows/pg-arrow-down.svg',
      up: '/assets/motifs/arrows/pg-arrow-up.svg',
      reset: '/assets/motifs/arrows/pg-arrow-reset.svg',
    },
    viewfinders: {
      corners: '/assets/motifs/viewfinders/pg-viewfinder-corners.svg',
      bracketLeft: '/assets/motifs/viewfinders/pg-viewfinder-bracket-left.svg',
      bracketRight: '/assets/motifs/viewfinders/pg-viewfinder-bracket-right.svg',
    },
    stickers: {
      scallopLime: '/assets/motifs/stickers/pg-sticker-scallop-lime.svg',
      scallopPink: '/assets/motifs/stickers/pg-sticker-scallop-pink.svg',
      pillFrame: '/assets/motifs/stickers/pg-sticker-pill-frame.svg',
      stampRing: '/assets/motifs/stickers/pg-sticker-stamp-ring.svg',
    },
    halftone: {
      circleStamp: '/assets/motifs/halftone/pg-halftone-circle-stamp.svg',
      cornerFade: '/assets/motifs/halftone/pg-halftone-corner-fade.svg',
      strip: '/assets/motifs/halftone/pg-halftone-strip.svg',
    },
    symbols: {
      doubleSlash: '/assets/motifs/symbols/pg-symbol-double-slash.svg',
      crosshair: '/assets/motifs/symbols/pg-symbol-crosshair.svg',
      registration: '/assets/motifs/symbols/pg-symbol-registration.svg',
      indexMarker: '/assets/motifs/symbols/pg-symbol-index-marker.svg',
      spark: '/assets/motifs/symbols/pg-symbol-spark.svg',
      dividerSlash: '/assets/motifs/symbols/pg-symbol-divider-slash.svg',
    },
  },

  textures: {
    paperGrainWebp: '/assets/textures/paper-grain/pg-tex-paper-grain-tile.webp',
    paperGrainPng: '/assets/textures/paper-grain/pg-tex-paper-grain-tile.png',
    paperMicroSvg: '/assets/textures/paper-grain/pg-tex-paper-micro-tile.svg',
    printGrainWebp: '/assets/textures/print/pg-tex-print-grain-tile.webp',
    printGrainPng: '/assets/textures/print/pg-tex-print-grain-tile.png',
    halftoneTileSvg: '/assets/textures/print/pg-tex-halftone-tile.svg',
  },

  posters: {
    preset01OrangeInk: '/assets/posters/templates/pg-poster-01-orange-ink.svg',
    preset02PaperPurple: '/assets/posters/templates/pg-poster-02-paper-purple.svg',
    preset03LimeInk: '/assets/posters/templates/pg-poster-03-lime-ink.svg',
  },
} as const;
