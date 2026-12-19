import type { RefObject } from 'react';
import {
  FILM_ACTS,
  MATRIX_CELLS,
  VERTICAL_SLICES,
  type MatrixCellSpec,
  type MorphShapeSpec,
} from './morphData';
import { MorphingShape } from './MorphingShape';
import './ShapeStage.css';

export interface ShapeStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  morphPaths: readonly MorphShapeSpec[];
  heroPathRef: RefObject<SVGPathElement | null>;
  purplePathRef: RefObject<SVGPathElement | null>;
  activeAct: number;
  railVisible: boolean;
  onJumpToAct: (actIndex: number) => void;
  onShapePop: (el: HTMLElement) => void;
}

function renderFlatMatrixGlyph(kind: MatrixCellSpec['kind']) {
  switch (kind) {
    case 'circle':
      return <circle cx="40" cy="40" r="28" />;
    case 'square':
      return <rect x="14" y="14" width="52" height="52" />;
    case 'triangle':
      return <polygon points="40,10 70,66 10,66" />;
    case 'diamond':
      return <polygon points="40,8 72,40 40,72 8,40" />;
  }
}

/**
 * Pure Full-Viewport (`100vw x 100dvh`) 6-Act Motion-Graphics Stage.
 * Lives directly inside the pinned MasterStage as the circularly-revealed layer.
 * Opening surface is flat Ink `#171717` (pixel-identical to Act 1 — zero blank frames).
 */
export function ShapeStage({
  stageRef,
  morphPaths,
  heroPathRef,
  purplePathRef,
  activeAct,
  railVisible,
  onJumpToAct,
  onShapePop,
}: ShapeStageProps) {
  const circleSpec = morphPaths[0]!;
  const starSpec = morphPaths[2]!;

  return (
    <div ref={stageRef} className="pg-film-stage">
      <h2 id="pg-lab-heading" className="sr-only">
        Shape Laboratory — Interactive Scroll-Driven Motion Film
      </h2>

      {/* Subtle overall film grain */}
      <div className="pg-film-grain" aria-hidden="true" />

      {/* Full-bleed flat colour fields */}
      <div className="pg-film-field pg-film-field--purple" data-film="field-purple" aria-hidden="true" />
      <div className="pg-film-field pg-film-field--ink-act5" data-film="field-ink-act5" aria-hidden="true" />
      <div className="pg-film-field pg-film-field--purple-act6" data-film="field-purple-act6" aria-hidden="true" />

      {/* Act 3 — Five concentric flat-fill radial bands (Band 5 Paper becomes Act 4 backdrop) */}
      <div className="pg-radial-bands" data-film="radial-bands" aria-hidden="true">
        <div className="pg-radial-band pg-radial-band--1" data-band="1" />
        <div className="pg-radial-band pg-radial-band--2" data-band="2" />
        <div className="pg-radial-band pg-radial-band--3" data-band="3" />
        <div className="pg-radial-band pg-radial-band--4" data-band="4" />
        <div className="pg-radial-band pg-radial-band--5" data-band="5" />
      </div>

      {/* Act 4 — Shape becomes type ("PLAY." on Paper #F5F0E8) */}
      <div className="pg-act4-type" data-film="act4-type" aria-hidden="true">
        <div className="pg-act4-word">
          <span className="pg-act4-letter" data-type-letter="0">
            P
            <span className="pg-act4-p-dot" />
          </span>
          <span className="pg-act4-letter" data-type-letter="1">
            L
            <span className="pg-act4-l-bar" />
          </span>
          <span className="pg-act4-letter pg-act4-letter--tri" data-type-letter="2" aria-label="A">
            <svg viewBox="0 0 120 110" className="pg-act4-a-svg">
              <polygon points="60,4 116,106 4,106" fill="#FF4FA3" />
              <polygon points="60,46 72,72 48,72" fill="#F5F0E8" />
              <rect x="44" y="88" width="32" height="18" fill="#F5F0E8" />
            </svg>
          </span>
          <span className="pg-act4-letter" data-type-letter="3">
            Y
          </span>
          <span className="pg-act4-dot" data-type-letter="4" />
        </div>
      </div>

      {/* Act 5 — Edge-to-edge 48-cell multiplication & diagonal wave matrix */}
      <div className="pg-act5-matrix" data-film="act5-matrix" aria-hidden="true">
        <div className="pg-matrix-grid">
          {MATRIX_CELLS.map((cell) => (
            <div
              key={cell.id}
              className={`pg-matrix-cell ${cell.mobileVisible ? '' : 'pg-matrix-cell--desktop-only'}`}
              data-matrix-cell={cell.id}
              data-row={cell.row}
              data-col={cell.col}
            >
              <svg viewBox="0 0 80 80" className="pg-matrix-svg">
                <g data-matrix-glyph={cell.id} fill="#FF4D00">
                  {renderFlatMatrixGlyph(cell.kind)}
                </g>
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Act 6 — Six full-height vertical slices */}
      <div className="pg-act6-slices" data-film="act6-slices" aria-hidden="true">
        {VERTICAL_SLICES.map((slice) => (
          <div
            key={slice.index}
            className="pg-slice-col"
            data-slice-col={slice.index}
            style={{ backgroundColor: slice.bgColor }}
          >
            <svg
              viewBox="0 0 160 400"
              preserveAspectRatio="xMidYMid slice"
              className="pg-slice-col-art"
            >
              {slice.accentKind === 'circle' && (
                <circle cx="80" cy="200" r="64" fill={slice.accentColor} />
              )}
              {slice.accentKind === 'rect' && (
                <rect x="24" y="136" width="112" height="128" fill={slice.accentColor} />
              )}
              {slice.accentKind === 'triangle' && (
                <polygon points="80,126 144,264 16,264" fill={slice.accentColor} />
              )}
            </svg>
          </div>
        ))}
      </div>

      {/* Act 6 Finale — Centered "MOVE." on Purple #7038FF */}
      <div className="pg-act6-finale" data-film="act6-finale" aria-hidden="true">
        <span className="pg-act6-word" data-film="act6-word">
          MOVE.
        </span>
      </div>

      {/* Act 1 thin floor punctuation line + ghost trails */}
      <div className="pg-act1-floor" data-film="act1-floor" aria-hidden="true" />
      <div className="pg-ghost pg-ghost--1" data-film="ghost-1" aria-hidden="true" />
      <div className="pg-ghost pg-ghost--2" data-film="ghost-2" aria-hidden="true" />

      {/* Persistent 5-shape interactive cast */}
      <div className="pg-cast-layer" data-film="cast-layer">
        <div className="pg-cast pg-cast--hero" data-cast="hero">
          <div className="pg-cast-magnet" data-magnet="true">
            <button
              type="button"
              className="pg-cast-hit"
              aria-label="Pop morphing circle shape"
              onClick={(e) => onShapePop(e.currentTarget)}
            >
              <MorphingShape
                ref={heroPathRef}
                initialPath={circleSpec.d}
                initialFill="#FF4D00"
              />
            </button>
          </div>
        </div>

        <div className="pg-cast pg-cast--square" data-cast="square">
          <div className="pg-cast-magnet" data-magnet="true">
            <button
              type="button"
              className="pg-cast-hit"
              aria-label="Pop lime square"
              onClick={(e) => onShapePop(e.currentTarget)}
            >
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <rect x="10" y="10" width="140" height="140" fill="#DFFF00" />
              </svg>
            </button>
          </div>
        </div>

        <div className="pg-cast pg-cast--triangle" data-cast="triangle">
          <div className="pg-cast-magnet" data-magnet="true">
            <button
              type="button"
              className="pg-cast-hit"
              aria-label="Pop pink triangle"
              onClick={(e) => onShapePop(e.currentTarget)}
            >
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <polygon points="80,12 150,144 10,144" fill="#FF4FA3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="pg-cast pg-cast--purple" data-cast="purple">
          <div className="pg-cast-magnet" data-magnet="true">
            <button
              type="button"
              className="pg-cast-hit"
              aria-label="Pop purple star shape"
              onClick={(e) => onShapePop(e.currentTarget)}
            >
              <MorphingShape
                ref={purplePathRef}
                initialPath={starSpec.d}
                initialFill="#7038FF"
              />
            </button>
          </div>
        </div>

        <div className="pg-cast pg-cast--slashes" data-cast="slashes">
          <div className="pg-cast-magnet" data-magnet="true">
            <button
              type="button"
              className="pg-cast-hit"
              aria-label="Pop double slash mark"
              onClick={(e) => onShapePop(e.currentTarget)}
            >
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <polygon points="48,14 78,14 48,146 18,146" fill="#FF4D00" />
                <polygon points="104,14 134,14 104,146 74,146" fill="#DFFF00" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Only persistent UI: 6 minimal clickable jump dots on the right edge */}
      <nav
        className={`pg-act-rail ${railVisible ? 'pg-act-rail--visible' : ''} ${activeAct === 3 ? 'pg-act-rail--on-paper' : ''}`}
        aria-label="Jump to film act"
      >
        {FILM_ACTS.map((act) => {
          const isActive = activeAct === act.index;
          return (
            <button
              key={act.id}
              type="button"
              className={`pg-act-dot ${isActive ? 'is-active' : ''}`}
              aria-label={act.label}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onJumpToAct(act.index)}
            />
          );
        })}
      </nav>
    </div>
  );
}
