import { useEffect, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { CreatorAttribution } from '@/components/shared/CreatorAttribution';
import { SkipLink } from '@/components/shared/SkipLink';
import { ASSETS } from '@/config/assets';
import { CREATOR_IDENTITY, PROJECT_IDENTITY, SECTIONS } from '@/config/project';
import { SOCIAL_LINK_LIST } from '@/config/social';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ScrollTrigger } from '@/animations/gsap';
import './DevShell.css';

interface FontStatus {
  family: string;
  loaded: boolean;
}

const PALETTE_SWATCHES = [
  { token: '--color-paper', name: 'Paper', hex: '#F5F0E8', fg: '#171717', note: 'Ink 15.80:1 AAA' },
  { token: '--color-ink', name: 'Ink', hex: '#171717', fg: '#F5F0E8', note: 'Paper 15.80:1 AAA' },
  { token: '--color-orange', name: 'Orange', hex: '#FF4D00', fg: '#171717', note: 'Ink 5.39:1 AA' },
  { token: '--color-lime', name: 'Lime', hex: '#DFFF00', fg: '#171717', note: 'Ink 15.74:1 AAA' },
  { token: '--color-purple', name: 'Purple', hex: '#7038FF', fg: '#F5F0E8', note: 'Paper 5.01:1 AA' },
  { token: '--color-pink', name: 'Pink', hex: '#FF4FA3', fg: '#171717', note: 'Ink 5.89:1 AA' },
] as const;

/**
 * Temporary Stage 1 Development Shell.
 * Verifies scaffolding, local fonts, design tokens, assets, responsive grid,
 * GSAP/ScrollTrigger registration, and accessibility baseline.
 * Will be replaced progressively starting in Stage 2 (Navigation & Entrance).
 */
export function DevShell() {
  const prefersReducedMotion = useReducedMotion();
  const [fontStatuses, setFontStatuses] = useState<FontStatus[]>([
    { family: 'Syne', loaded: false },
    { family: 'Plus Jakarta Sans', loaded: false },
    { family: 'Space Mono', loaded: false },
  ]);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);

    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        const families = ['Syne', 'Plus Jakarta Sans', 'Space Mono'];
        setFontStatuses(
          families.map((family) => ({
            family,
            loaded: document.fonts.check(`700 16px "${family}"`) || document.fonts.check(`400 16px "${family}"`),
          })),
        );
      });
    }

    return () => window.removeEventListener('resize', onResize);
  }, []);

  const gridCols = viewportWidth >= 1024 ? 12 : viewportWidth >= 768 ? 8 : 4;
  const gsapReady = typeof ScrollTrigger !== 'undefined';

  return (
    <div className="devshell pg-surface-paper pg-texture-paper">
      <SkipLink />

      <header className="devshell-banner pg-surface-paper">
        <Container className="devshell-banner-inner">
          <img
            src={ASSETS.brand.wordmarkPrimaryDark}
            alt={PROJECT_IDENTITY.name}
            width={240}
            height={23}
            style={{ height: '24px', width: 'auto' }}
          />
          <span className="devshell-badge pg-mono pg-mono--bold">
            STAGE 1 // FOUNDATION DEV SHELL (TEMPORARY)
          </span>
        </Container>
      </header>

      <main id="main-content" className="devshell-main" tabIndex={-1}>
        <Container>
          {/* 1. Identity & Typography Verification */}
          <section className="devshell-panel" aria-labelledby="shell-type-heading">
            <div className="devshell-panel-header">
              <span className="pg-mono pg-mono--bold">[ 01 // TYPOGRAPHY &amp; LOCAL FONTS ]</span>
              <span className="pg-mono">
                {fontStatuses.map((f) => `${f.family}:${f.loaded ? 'OK' : '…'}`).join(' · ')}
              </span>
            </div>

            <div className="devshell-type-stack">
              <h1 id="shell-type-heading" className="pg-hero-title">
                PLAY//<wbr />GROUND
              </h1>
              <p className="pg-subheading">{PROJECT_IDENTITY.tagline}</p>
              <p className="pg-body">
                {PROJECT_IDENTITY.supportingPhrase} — {PROJECT_IDENTITY.principle}{' '}
                <em>(Plus Jakarta Sans Italic verified · {CREATOR_IDENTITY.attributionPrimary})</em>
              </p>
              <p className="pg-mono">
                SPACE MONO TABULAR: 01 / 02 / 03 / 04 / 05 / 06 · VIEWPORT {viewportWidth}PX ({gridCols}-COL GRID) ·
                REDUCED MOTION: {prefersReducedMotion ? 'ACTIVE' : 'NO-PREFERENCE'} · GSAP/SCROLLTRIGGER:{' '}
                {gsapReady ? 'REGISTERED' : 'UNAVAILABLE'}
              </p>
            </div>
          </section>
        </Container>

        <Container>
          {/* 2. Design Tokens & Contrast Verification */}
          <section className="devshell-panel" aria-labelledby="shell-palette-heading">
            <div className="devshell-panel-header">
              <h2 id="shell-palette-heading" className="pg-mono pg-mono--bold">
                [ 02 // APPROVED COLOUR TOKENS (WCAG 2.2 AA PAIRS) ]
              </h2>
              <span className="pg-mono">70 / 20 / 10 SYSTEM</span>
            </div>

            <div className="devshell-swatches">
              {PALETTE_SWATCHES.map((swatch) => (
                <div
                  key={swatch.token}
                  className="devshell-swatch"
                  style={{ backgroundColor: `var(${swatch.token})`, color: swatch.fg }}
                >
                  <strong className="pg-ui-label">{swatch.name}</strong>
                  <span className="pg-mono">{swatch.hex}</span>
                  <span className="pg-mono" style={{ textTransform: 'none', fontSize: '0.75rem' }}>
                    {swatch.note}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </Container>

        <Container>
          {/* 3. Asset Resolution Verification */}
          <section className="devshell-panel" aria-labelledby="shell-assets-heading">
            <div className="devshell-panel-header">
              <h2 id="shell-assets-heading" className="pg-mono pg-mono--bold">
                [ 03 // VERIFIED RUNTIME ASSET PATHS ]
              </h2>
              <span className="pg-mono">STAGED UNMODIFIED FROM 03-ASSETS/</span>
            </div>

            <div className="devshell-assets-row">
              <div className="devshell-asset-card">
                <img src={ASSETS.brand.faviconSvg} alt="PLAY//GROUND double-slash favicon" width={48} height={48} />
                <span className="pg-mono">BRAND // FAVICON</span>
              </div>
              <div className="devshell-asset-card">
                <img src={ASSETS.shapes.primitives.starburst} alt="Geometric starburst primitive" width={64} height={64} />
                <span className="pg-mono">SHAPES // PRIMITIVE</span>
              </div>
              <div className="devshell-asset-card">
                <img src={ASSETS.shapes.morphs.blob} alt="Pre-matched 12-anchor morph blob" width={64} height={64} />
                <span className="pg-mono">SHAPES // 12-ANCHOR MORPH</span>
              </div>
              <div className="devshell-asset-card">
                <img src={ASSETS.motifs.stickers.scallopLime} alt="Scalloped lime graphic sticker" width={64} height={64} />
                <span className="pg-mono">MOTIFS // STICKER</span>
              </div>
              <div className="devshell-asset-card">
                <img src={ASSETS.posters.preset01OrangeInk} alt="Interactive poster preset 01 template" width={52} height={65} />
                <span className="pg-mono">POSTERS // PRESET 01</span>
              </div>
            </div>
          </section>
        </Container>

        <Container>
          {/* 4. Responsive Grid & Planned Sections */}
          <section className="devshell-panel" aria-labelledby="shell-grid-heading">
            <div className="devshell-panel-header">
              <h2 id="shell-grid-heading" className="pg-mono pg-mono--bold">
                [ 04 // RESPONSIVE {gridCols}-COLUMN GRID &amp; PLANNED SECTIONS ]
              </h2>
              <span className="pg-mono">STAGE 2–5 ROADMAP (NOT BUILT YET)</span>
            </div>

            <div className="pg-grid" aria-hidden="true" style={{ marginBottom: '24px' }}>
              {Array.from({ length: gridCols }, (_, idx) => (
                <div key={idx} className="devshell-grid-demo-cell pg-mono pg-mono--bold">
                  {String(idx + 1).padStart(2, '0')}
                </div>
              ))}
            </div>

            <div className="devshell-sections-list">
              {SECTIONS.map((sec) => (
                <div key={sec.id} id={sec.id} className="devshell-section-pill">
                  <span className="pg-mono pg-mono--bold">{sec.navLabel}</span>
                  <span className="pg-ui-label">{sec.title}</span>
                  <span className="pg-mono" style={{ fontSize: '0.72rem' }}>
                    SURFACE: {sec.surface}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </Container>

        <Container>
          {/* 5. Focus & Social Config Verification */}
          <section className="devshell-panel" aria-labelledby="shell-config-heading">
            <div className="devshell-panel-header">
              <h2 id="shell-config-heading" className="pg-mono pg-mono--bold">
                [ 05 // KEYBOARD FOCUS &amp; CENTRAL SOCIAL CONFIG ]
              </h2>
              <span className="pg-mono">TAB TO VERIFY DOUBLE-RING FOCUS</span>
            </div>

            <div className="devshell-actions">
              {SOCIAL_LINK_LIST.map((link) =>
                link.isConfigured ? (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="devshell-btn pg-ui-label"
                  >
                    {link.label} ↗
                  </a>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    className="devshell-btn devshell-btn--secondary pg-ui-label"
                    aria-disabled="true"
                    disabled
                    style={{ opacity: 0.65, cursor: 'not-allowed' }}
                  >
                    {link.label} (URL PENDING)
                  </button>
                ),
              )}
            </div>
          </section>
        </Container>
      </main>

      <footer className="devshell-footer pg-surface-ink">
        <Container className="devshell-footer-inner">
          <CreatorAttribution surface="dark" copyVariant="primary" emblemWidth={36} />
          <span className="pg-mono">
            TEMPORARY STAGE 1 SHELL · NEXT: STAGE 2 (NAVIGATION &amp; THE ENTRANCE)
          </span>
        </Container>
      </footer>
    </div>
  );
}
