import { useMemo, type RefObject } from 'react';
import type { MorphShapeSpec } from '@/sections/ShapeLaboratory/morphData';
import {
  DROP_LETTERS,
  FLIP_POLARITIES,
  MOTION_EXPERIMENTS,
  ORBIT_PALETTE,
  SHIFT_WORDS,
} from './experimentData';
import './ExperimentsStage.css';

export interface ExperimentsStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  morphPaths: readonly MorphShapeSpec[];
  activeExp: number;
  railVisible: boolean;
  isCompactViewport: boolean;
  onJumpToExp: (expIndex: number) => void;
}

const SLICE_STRIP_COUNT = 6;
const TRANS_GRID_COLS = 6;
const TRANS_GRID_ROWS = 4;

/**
 * Pure Full-Viewport (`100vw x 100dvh`) Section 04 Stage — Seven Motion Experiments.
 *
 * Separation architecture:
 * - Scroll timeline ONLY writes to outer plates (`[data-exp-plate]`), transition
 *   overlays (`[data-exp-trans]`), and outer experiment wrappers (`[data-exp-scroll]`).
 * - Interaction code ONLY writes to inner `[data-exp-interact]` wrappers and pre-created
 *   artwork children — never touches scroll-owned nodes!
 */
export function ExperimentsStage({
  stageRef,
  morphPaths,
  activeExp,
  railVisible,
  isCompactViewport,
  onJumpToExp,
}: ExperimentsStageProps) {
  const orbitCount = isCompactViewport ? 10 : 16;
  const fieldCols = isCompactViewport ? 4 : 8;
  const fieldRows = 5;
  const flipCols = isCompactViewport ? 4 : 8;
  const flipRows = isCompactViewport ? 6 : 5;

  const orbitDots = useMemo(
    () =>
      Array.from({ length: orbitCount }, (_, i) => ({
        index: i,
        color: ORBIT_PALETTE[i % ORBIT_PALETTE.length]!,
      })),
    [orbitCount],
  );

  const fieldCells = useMemo(() => {
    const list: Array<{
      index: number;
      row: number;
      col: number;
      plane: number;
      kind: number;
      inVerbIsland: boolean;
    }> = [];
    const midRow = Math.floor(fieldRows / 2);
    const colStart = isCompactViewport ? 0 : 2;
    const colEnd = isCompactViewport ? 3 : 5;
    for (let r = 0; r < fieldRows; r++) {
      for (let c = 0; c < fieldCols; c++) {
        const idx = r * fieldCols + c;
        const inVerbIsland = r === midRow && c >= colStart && c <= colEnd;
        list.push({
          index: idx,
          row: r,
          col: c,
          plane: idx % 3,
          kind: (r + c) % 3, // 0 = circle, 1 = needle bar, 2 = diamond
          inVerbIsland,
        });
      }
    }
    return list;
  }, [fieldCols, fieldRows, isCompactViewport]);

  const flipCells = useMemo(
    () => Array.from({ length: flipCols * flipRows }, (_, i) => i),
    [flipCols, flipRows],
  );

  const transGridCells = useMemo(
    () => Array.from({ length: TRANS_GRID_COLS * TRANS_GRID_ROWS }, (_, i) => i),
    [],
  );

  const initialMorphD = morphPaths[0]?.d ?? '';
  const activeSpec = MOTION_EXPERIMENTS[activeExp];
  const isLightRail = activeSpec?.isLightSurface ?? false;

  return (
    <div
      ref={stageRef}
      className="pg-exp-stage"
      data-field-cols={fieldCols}
      data-field-rows={fieldRows}
      data-flip-cols={flipCols}
      data-flip-rows={flipRows}
      data-orbit-count={orbitCount}
    >
      <h2 id="pg-exp-heading" className="sr-only">
        Motion Experiments — Seven Interactive 2D Motion Studies
      </h2>

      {/* Subtle overall print grain matching earlier sections */}
      <div className="pg-exp-grain" aria-hidden="true" />

      {/* ================================================================
          EXP 01 — STRETCH (Elastic Soft-Body Object on Orange #FF4D00)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--stretch" data-exp-scene="0">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="0"
          tabIndex={-1}
          aria-label="Stretch and bounce the elastic object"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="0">
          <div className="pg-exp-interact-layer pg-exp-stretch-playfield" data-exp-interact="0">
            <div
              className="pg-exp-verb pg-exp-verb--ink pg-exp-verb--stretch"
              role="heading"
              aria-level={3}
              aria-label="STRETCH"
            >
              <span aria-hidden="true">STRETCH</span>
            </div>

            <svg
              className="pg-exp-stretch-svg"
              viewBox="0 0 1000 700"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              <g data-stretch-group="true">
                <path
                  data-stretch-blob="outer"
                  d="M 500 220 C 600 220 680 300 680 400 C 680 500 600 580 500 580 C 400 580 320 500 320 400 C 320 300 400 220 500 220 Z"
                  fill="#F5F0E8"
                />
                <circle data-stretch-core="true" cx="500" cy="400" r="64" fill="#DFFF00" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* TRANSITION 01 -> 02: Expanding Ink Circle Wipe */}
      <div className="pg-exp-plate pg-exp-plate--ink" data-exp-plate="1" aria-hidden="true" />

      {/* ================================================================
          EXP 02 — ORBIT (Harmonic Pendulum-Wave Ring on Ink #171717)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--orbit" data-exp-scene="1">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="1"
          tabIndex={-1}
          aria-label="Pulse or smoothly reverse the harmonic orbital loop"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="1">
          <div className="pg-exp-interact-layer pg-exp-orbit-playfield" data-exp-interact="1">
            <div
              className="pg-exp-verb pg-exp-verb--paper"
              role="heading"
              aria-level={3}
              aria-label="ORBIT"
            >
              <span aria-hidden="true">ORBIT</span>
            </div>

            <div className="pg-exp-orbit-ring" data-orbit-ring="true" aria-hidden="true">
              {orbitDots.map((dot) => (
                <div
                  key={dot.index}
                  className="pg-exp-orbit-dot"
                  data-orbit-dot={dot.index}
                  style={{ backgroundColor: dot.color }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TRANSITION 02 -> 03: 6 Vertical Sliced Strips (Purple #7038FF) */}
      <div className="pg-exp-trans-slices" data-exp-trans="slices" aria-hidden="true">
        {Array.from({ length: SLICE_STRIP_COUNT }, (_, idx) => (
          <div key={idx} className="pg-exp-slice-col" data-exp-slice-col={idx} />
        ))}
      </div>

      {/* ================================================================
          EXP 03 — SHIFT (Variable-Weight Flat Type Shift on Purple #7038FF)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--shift" data-exp-scene="2">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="2"
          tabIndex={-1}
          aria-label="Shift typography word and weight"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="2">
          <div className="pg-exp-interact-layer pg-exp-shift-playfield" data-exp-interact="2">
            <div className="pg-exp-shift-accent-bar" data-shift-bar="top" aria-hidden="true" />
            <div
              className="pg-exp-shift-stage"
              role="heading"
              aria-level={3}
              aria-label="SHIFT"
              data-shift-heading="true"
            >
              <div className="pg-exp-shift-pill" data-shift-pill="true" aria-hidden="true" />
              <div className="pg-exp-shift-word-clip" data-shift-clip="true" aria-hidden="true">
                <span
                  className="pg-exp-shift-word"
                  data-shift-word="true"
                  style={{
                    color: SHIFT_WORDS[0]!.color,
                    fontWeight: SHIFT_WORDS[0]!.weight,
                  }}
                >
                  {SHIFT_WORDS[0]!.word}
                </span>
              </div>
            </div>
            <div className="pg-exp-shift-accent-bar" data-shift-bar="bottom" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* TRANSITION 03 -> 04: True Angled Diagonal Curtain Sweep (Paper #F5F0E8) */}
      <div className="pg-exp-plate pg-exp-plate--paper" data-exp-plate="3" aria-hidden="true" />

      {/* ================================================================
          EXP 04 — FIELD (3-Layer Parallax + Magnetic Cursor Field on Paper #F5F0E8)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--field" data-exp-scene="3">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="3"
          tabIndex={-1}
          aria-label="Send a ripple wave across the parallax field"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="3">
          <div className="pg-exp-interact-layer pg-exp-field-playfield" data-exp-interact="3">
            <div className="pg-exp-field-grid" data-field-grid="true" aria-hidden="true">
              {fieldCells.map((cell) => (
                <div
                  key={cell.index}
                  className={`pg-exp-field-cell pg-exp-field-cell--p${cell.plane} ${cell.inVerbIsland ? 'is-verb-island' : ''}`}
                  data-field-plane={cell.plane}
                >
                  <div
                    className={`pg-exp-field-shape pg-exp-field-shape--k${cell.kind}`}
                    data-field-cell={cell.index}
                    data-field-row={cell.row}
                    data-field-col={cell.col}
                    data-verb-island={cell.inVerbIsland ? 'true' : undefined}
                  />
                </div>
              ))}
            </div>

            <div
              className="pg-exp-verb pg-exp-verb--ink pg-exp-verb--field"
              role="heading"
              aria-level={3}
              aria-label="FIELD"
            >
              <span aria-hidden="true">FIELD</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          TRANSITION 04 -> 05: NEW `createDropSplashTransition`
          Heavy Ink weight drops, squashes at floor, splashes Ink full-screen!
          ================================================================ */}
      <div className="pg-exp-trans-drop-wrap" aria-hidden="true">
        <div className="pg-exp-drop-weight" data-exp-trans="drop-weight" />
      </div>
      <div className="pg-exp-plate pg-exp-plate--drop-ink" data-exp-plate="4" aria-hidden="true" />

      {/* ================================================================
          EXP 05 — DROP (Lazy-Loaded Matter.js Real Rigid-Body Physics on Ink #171717)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--drop" data-exp-scene="4">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="4"
          tabIndex={-1}
          aria-label="Shake the physics pile and flip gravity"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="4">
          <div className="pg-exp-interact-layer pg-exp-drop-playfield" data-exp-interact="4">
            <canvas
              className="pg-exp-drop-canvas"
              data-drop-canvas="true"
              aria-hidden="true"
            />
            <div
              className="pg-exp-verb pg-exp-verb--paper pg-exp-verb--drop"
              data-drop-verb="true"
              role="heading"
              aria-level={3}
              aria-label="DROP"
            >
              {DROP_LETTERS.map((ch, idx) => (
                <span
                  key={idx}
                  className="pg-exp-drop-letter"
                  data-drop-letter={idx}
                  aria-hidden="true"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TRANSITION 05 -> 06: 2D Grid-Cell Wipe (center-out into Pink #FF4FA3) */}
      <div
        className="pg-exp-trans-grid"
        data-exp-trans="grid"
        style={{
          gridTemplateColumns: `repeat(${TRANS_GRID_COLS}, 1fr)`,
          gridTemplateRows: `repeat(${TRANS_GRID_ROWS}, 1fr)`,
        }}
        aria-hidden="true"
      >
        {transGridCells.map((idx) => (
          <div key={idx} className="pg-exp-trans-grid-cell" data-exp-tgrid-cell={idx} />
        ))}
      </div>

      {/* ================================================================
          EXP 06 — FLIP (Grid-Cell Polarity Flood Toy)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--flip" data-exp-scene="5">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="5"
          tabIndex={-1}
          aria-label="Flood the screen with a new colour polarity"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="5">
          <div
            className="pg-exp-interact-layer pg-exp-flip-playfield"
            data-exp-interact="5"
            style={{ backgroundColor: FLIP_POLARITIES[0]!.bg }}
          >
            <div
              className="pg-exp-flip-grid"
              data-flip-grid="true"
              style={{
                gridTemplateColumns: `repeat(${flipCols}, 1fr)`,
                gridTemplateRows: `repeat(${flipRows}, 1fr)`,
              }}
              aria-hidden="true"
            >
              {flipCells.map((idx) => (
                <div key={idx} className="pg-exp-flip-cell" data-flip-cell={idx} />
              ))}
            </div>

            <div
              className="pg-exp-verb pg-exp-verb--flip"
              data-flip-verb="true"
              role="heading"
              aria-level={3}
              aria-label="FLIP"
              style={{ color: FLIP_POLARITIES[0]!.fg }}
            >
              <span aria-hidden="true">FLIP</span>
            </div>
          </div>
        </div>
      </div>

      {/* TRANSITION 06 -> 07: Continuous 12-Anchor Morph Scale-In (Ink #171717) */}
      <div className="pg-exp-trans-morph" data-exp-trans="morph" aria-hidden="true">
        <svg
          className="pg-exp-trans-morph-svg"
          viewBox="0 0 240 240"
          preserveAspectRatio="xMidYMid meet"
        >
          <path data-exp-trans-morph-path="true" d={initialMorphD} fill="#171717" />
        </svg>
      </div>

      {/* ================================================================
          EXP 07 — MORPH (Mirrored Multi-Ring Kaleidoscope on Ink #171717)
          ================================================================ */}
      <div className="pg-exp-scene pg-exp-scene--morph" data-exp-scene="6">
        <button
          type="button"
          className="pg-exp-kbd-trigger"
          data-exp-kbd="6"
          tabIndex={-1}
          aria-label="Bloom kaleidoscope to next symmetry fold and colour arrangement"
        />
        <div className="pg-exp-scroll-wrap" data-exp-scroll="6">
          <div className="pg-exp-interact-layer pg-exp-morph-playfield" data-exp-interact="6">
            <div
              className="pg-exp-verb pg-exp-verb--paper pg-exp-verb--morph"
              role="heading"
              aria-level={3}
              aria-label="MORPH"
            >
              <span aria-hidden="true">MORPH</span>
            </div>

            <svg
              className="pg-exp-morph-svg"
              viewBox="-400 -400 800 800"
              preserveAspectRatio="xMidYMid meet"
              overflow="visible"
              aria-hidden="true"
            >
              <defs>
                {/* Master wedge paths centered at (0,0); updating these updates all mirrored <use> copies */}
                <path id="pg-morph-p-outer" data-morph-master="outer" d={initialMorphD} transform="translate(-120 -120)" />
                <path id="pg-morph-p-mid" data-morph-master="mid" d={initialMorphD} transform="translate(-120 -120)" />
                <path id="pg-morph-p-inner" data-morph-master="inner" d={initialMorphD} transform="translate(-120 -120)" />
                <path id="pg-morph-p-accent" data-morph-master="accent" d={initialMorphD} transform="translate(-120 -120)" />
              </defs>

              <g data-morph-mandala="true">
                {/* Ring 3 (Outer): slow clockwise */}
                <g data-morph-ring="outer">
                  {Array.from({ length: 12 }, (_, idx) => (
                    <g key={idx} data-morph-wedge="outer" data-wedge-idx={idx}>
                      <use
                        href="#pg-morph-p-outer"
                        data-morph-use="outer"
                        transform="translate(22 -268) rotate(24) scale(0.76)"
                      />
                      <use
                        href="#pg-morph-p-accent"
                        data-morph-use="accent"
                        transform="translate(-30 -216) rotate(-28) scale(0.42)"
                      />
                    </g>
                  ))}
                </g>

                {/* Ring 2 (Middle): counter-clockwise */}
                <g data-morph-ring="mid">
                  {Array.from({ length: 12 }, (_, idx) => (
                    <g key={idx} data-morph-wedge="mid" data-wedge-idx={idx}>
                      <use
                        href="#pg-morph-p-mid"
                        data-morph-use="mid"
                        transform="translate(-18 -182) rotate(-20) scale(0.84)"
                      />
                    </g>
                  ))}
                </g>

                {/* Ring 1 (Inner): clockwise */}
                <g data-morph-ring="inner">
                  {Array.from({ length: 12 }, (_, idx) => (
                    <g key={idx} data-morph-wedge="inner" data-wedge-idx={idx}>
                      <use
                        href="#pg-morph-p-inner"
                        data-morph-use="inner"
                        transform="translate(14 -106) rotate(16) scale(0.66)"
                      />
                    </g>
                  ))}
                </g>

                {/* Dominant Center Anchor Form */}
                <g data-morph-center-wrap="true">
                  <path
                    data-morph-center-path="true"
                    d={initialMorphD}
                    fill="#FF4D00"
                    transform="scale(1.12) translate(-120 -120)"
                  />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* EXIT CANVAS (0.948 -> 1.000): Clean Full-Screen Paper #F5F0E8 for Section 05 */}
      <div className="pg-exp-plate pg-exp-plate--exit-paper" data-exp-plate="exit" aria-hidden="true" />

      {/* Only persistent UI in Section 04: 7 minimal clickable progress dots */}
      <nav
        className={`pg-exp-rail ${railVisible ? 'pg-exp-rail--visible' : ''} ${isLightRail ? 'pg-exp-rail--on-light' : ''}`}
        aria-label="Jump to motion experiment"
      >
        {MOTION_EXPERIMENTS.map((exp) => {
          const isActive = activeExp === exp.index;
          return (
            <button
              key={exp.id}
              type="button"
              className={`pg-exp-dot ${isActive ? 'is-active' : ''}`}
              aria-label={exp.label}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onJumpToExp(exp.index)}
            />
          );
        })}
      </nav>
    </div>
  );
}
