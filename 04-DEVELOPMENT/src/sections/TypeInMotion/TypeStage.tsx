import type { RefObject } from 'react';
import { BREAK_BANDS, ECHO_LAYERS, TYPE_BEATS } from './typeData';
import './TypeStage.css';

export interface TypeStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  activeBeat: number;
  railVisible: boolean;
  onJumpToBeat: (beatIndex: number) => void;
}

interface CharToken {
  readonly ch: string;
  readonly isCircle?: boolean;
  readonly circleColor?: string;
  readonly isAccent?: boolean;
  readonly accentColor?: string;
}

const MOVE_LINE_1: readonly CharToken[] = [
  { ch: 'M' },
  { ch: 'O', isCircle: true, circleColor: '#FF4D00' },
  { ch: 'V' },
  { ch: 'E' },
];

const MOVE_LINE_2: readonly CharToken[] = [
  { ch: 'I' },
  { ch: 'T' },
  { ch: '.', isCircle: true, circleColor: '#DFFF00' },
];

const BREAK_LINE_1: readonly string[] = ['B', 'R', 'E', 'A', 'K'];
const BREAK_LINE_2: readonly CharToken[] = [
  { ch: 'I' },
  { ch: 'T' },
  { ch: '.', isCircle: true, circleColor: '#FF4D00' },
];

const PLAY_LINE_1: readonly CharToken[] = [
  { ch: 'P' },
  { ch: 'L' },
  { ch: 'A' },
  { ch: 'Y' },
];

const PLAY_LINE_2: readonly CharToken[] = [
  { ch: 'W' },
  { ch: 'I', isAccent: true, accentColor: '#FF4FA3' },
  { ch: 'T' },
  { ch: 'H' },
];

const PLAY_LINE_3: readonly CharToken[] = [
  { ch: 'I', isAccent: true, accentColor: '#FF4D00' },
  { ch: 'T' },
  { ch: '.', isCircle: true, circleColor: '#DFFF00' },
];

const MOTION_CHARS: readonly string[] = ['M', 'O', 'T', 'I', 'O', 'N'];

/**
 * Pure Full-Viewport (`100vw x 100dvh`) Kinetic Typography Stage — Section 03.
 *
 * Separation architecture:
 * - Outer `.pg-t-char-wrap` / `.pg-t-wshape` / `[data-t="echo-wrap"]` are owned
 *   EXCLUSIVELY by the scroll-scrubbed master timeline.
 * - Inner `.pg-t-interact` / `.pg-t-echo-drag` / `.pg-t-wshape-body` are owned
 *   EXCLUSIVELY by beat-specific user interactions and reset cleanly on beat exit.
 *
 * Hard rules enforced:
 * - Zero labels, hints, counters, coordinates, or HUD chrome on screen.
 * - Syne display typography only (upright variable 400–800; no Space Mono).
 * - Flat palette colours only: zero gradients, zero drop shadows, zero strokes.
 * - Real accessible text on headings (`aria-label`), split spans `aria-hidden`.
 * - One keyboard-only focusable trigger per live beat (never one tab stop per letter).
 */
export function TypeStage({
  stageRef,
  activeBeat,
  railVisible,
  onJumpToBeat,
}: TypeStageProps) {
  // Paper background on Beat 2 (index 1) and Beat 5 exit (index 4) needs dark inactive dots
  const isLightRail = activeBeat === 1 || activeBeat === 4;

  const renderMoveTokens = (tokens: readonly CharToken[], keyPrefix: string) =>
    tokens.map((tok, i) => (
      <span
        key={`${keyPrefix}-${i}`}
        className="pg-t-char-wrap"
        data-t-char="move"
        aria-hidden="true"
      >
        <span
          className="pg-t-interact pg-t-interact--move"
          data-t-drag="move"
          data-t-char-id={`${keyPrefix}-${i}`}
        >
          <span className="pg-t-hover-layer" data-t-hover="move">
            {tok.isCircle ? (
              tok.ch === 'O' ? (
                <span
                  className="pg-t-cast-o"
                  style={{ backgroundColor: tok.circleColor }}
                />
              ) : (
                <span
                  className="pg-t-cast-period"
                  style={{ backgroundColor: tok.circleColor }}
                />
              )
            ) : (
              <span className="pg-t-glyph">{tok.ch}</span>
            )}
          </span>
        </span>
      </span>
    ));

  const renderPlayTokens = (tokens: readonly CharToken[], keyPrefix: string) =>
    tokens.map((tok, i) => {
      if (tok.isCircle) {
        return (
          <span
            key={`${keyPrefix}-${i}`}
            className="pg-t-char-wrap"
            data-t-char="play"
            aria-hidden="true"
          >
            <span
              className="pg-t-interact pg-t-interact--flick-wrap"
              data-t-flick="dot"
              data-t-flick-id={`${keyPrefix}-${i}`}
            >
              <span
                className="pg-t-cast-period pg-t-cast-period--flick"
                style={{ backgroundColor: tok.circleColor }}
              />
            </span>
          </span>
        );
      }

      return (
        <span
          key={`${keyPrefix}-${i}`}
          className="pg-t-char-wrap"
          data-t-char="play"
          aria-hidden="true"
        >
          <span className="pg-t-play-cell">
            <span
              className="pg-t-interact pg-t-interact--play"
              data-t-toy="play"
              data-t-char-id={`${keyPrefix}-${i}`}
            >
              <span className="pg-t-glyph">{tok.ch}</span>
            </span>
            {tok.isAccent && (
              <span
                className="pg-t-i-dot-anchor"
                data-t-flick="dot"
                data-t-flick-id={`${keyPrefix}-${i}-dot`}
              >
                <span
                  className="pg-t-i-dot"
                  style={{ backgroundColor: tok.accentColor }}
                />
              </span>
            )}
          </span>
        </span>
      );
    });

  return (
    <div ref={stageRef} className="pg-type-stage">
      <h2 id="pg-type-heading" className="sr-only">
        Type in Motion — Kinetic Typography
      </h2>

      {/* Subtle overall grain matching Shape Lab */}
      <div className="pg-type-grain" aria-hidden="true" />

      {/* Full-bleed flat colour surfaces per beat */}
      <div className="pg-t-surface pg-t-surface--paper" data-t="surface-paper" aria-hidden="true" />
      <div className="pg-t-surface pg-t-surface--purple" data-t="surface-purple" aria-hidden="true" />
      <div className="pg-t-surface pg-t-surface--ink" data-t="surface-ink-echo" aria-hidden="true" />

      {/* ================================================================
          BEAT 1 — MOVE IT.
          Scroll owns: moveWord (scale, y), .pg-t-char-wrap (y, autoAlpha).
          Interaction owns: [data-t-drag="move"] (GSAP Draggable + Inertia).
          ================================================================ */}
      <div className="pg-t-beat pg-t-beat--move" data-t="beat-move">
        <button
          type="button"
          className="pg-t-kbd-trigger"
          data-t-kbd="0"
          tabIndex={-1}
          aria-label="Move a letter in MOVE IT"
        />
        <div
          className="pg-t-phrase pg-t-phrase--move"
          role="heading"
          aria-level={3}
          aria-label="MOVE IT."
          data-t="move-word"
        >
          <span className="pg-t-word-group">
            {renderMoveTokens(MOVE_LINE_1, 'm1')}
          </span>
          <span className="pg-t-word-group">
            {renderMoveTokens(MOVE_LINE_2, 'm2')}
          </span>
        </div>
      </div>

      {/* ================================================================
          BEAT 2 — BREAK IT.
          Resting live window displays `.pg-t-break-interactive` (independent
          shatterable letters with on-demand polygon shards).
          Scroll slicing window (`0.305 -> 0.39`) swaps cleanly to `.pg-t-break-bands`.
          ================================================================ */}
      <div className="pg-t-beat pg-t-beat--break" data-t="beat-break">
        <button
          type="button"
          className="pg-t-kbd-trigger"
          data-t-kbd="1"
          tabIndex={-1}
          aria-label="Break a letter in BREAK IT"
        />
        <div
          className="pg-t-break-stage"
          role="heading"
          aria-level={3}
          aria-label="BREAK IT."
          data-t="break-word"
        >
          {/* Scroll-owned 5 horizontal sine-wave bands (visible during scroll slice) */}
          <div className="pg-t-break-bands" data-t="break-bands" aria-hidden="true">
            {BREAK_BANDS.map((band) => (
              <div
                key={band.index}
                className="pg-t-break-band"
                data-break-band={band.index}
                style={{
                  clipPath: `inset(${band.topPct}% 0% ${band.bottomPct}% 0%)`,
                }}
              >
                <span className="pg-t-break-text">
                  <span className="pg-t-break-word">BREAK</span>
                  <span className="pg-t-break-it">
                    IT<span className="pg-t-break-dot" />
                  </span>
                </span>
              </div>
            ))}
          </div>

          {/* Interaction-owned pixel-identical letter layer (active during resting live window) */}
          <div className="pg-t-break-interactive" data-t="break-interactive" aria-hidden="true">
            <span className="pg-t-break-text">
              <span className="pg-t-break-word">
                {BREAK_LINE_1.map((ch, idx) => (
                  <span
                    key={`b1-${idx}`}
                    className="pg-t-break-char"
                    data-t-break-char={`b1-${idx}`}
                    data-break-glyph={ch}
                  >
                    <span className="pg-t-break-glyph" data-t-break-glyph="true">
                      {ch}
                      <svg
                        className="pg-t-crack-svg"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M52 4 L44 36 L60 54 L42 78 L50 96 M44 36 L22 50 M60 54 L80 44"
                          fill="none"
                          stroke="#F5F0E8"
                          strokeWidth="2.4"
                          strokeLinecap="square"
                        />
                      </svg>
                    </span>
                  </span>
                ))}
              </span>
              <span className="pg-t-break-it">
                {BREAK_LINE_2.map((tok, idx) => (
                  <span
                    key={`b2-${idx}`}
                    className={`pg-t-break-char ${tok.isCircle ? 'pg-t-break-char--dot' : ''}`}
                    data-t-break-char={`b2-${idx}`}
                    data-break-glyph={tok.ch}
                    data-break-dot={tok.isCircle ? 'true' : undefined}
                  >
                    {tok.isCircle ? (
                      <span
                        className="pg-t-break-dot pg-t-break-glyph"
                        data-t-break-glyph="true"
                      >
                        <svg
                          className="pg-t-crack-svg"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M50 8 L40 44 L62 58 L44 92"
                            fill="none"
                            stroke="#F5F0E8"
                            strokeWidth="3.4"
                            strokeLinecap="square"
                          />
                        </svg>
                      </span>
                    ) : (
                      <span className="pg-t-break-glyph" data-t-break-glyph="true">
                        {tok.ch}
                        <svg
                          className="pg-t-crack-svg"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M50 6 L40 42 L62 58 L44 94 M40 42 L20 52"
                            fill="none"
                            stroke="#F5F0E8"
                            strokeWidth="2.4"
                            strokeLinecap="square"
                          />
                        </svg>
                      </span>
                    )}
                  </span>
                ))}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================
          BEAT 3 — PLAY WITH IT.
          Scroll owns: .pg-t-char-wrap (y, scaleX, scaleY, autoAlpha).
          Interaction owns: [data-t-toy="play"] (jump/spin/colour) & [data-t-flick="dot"] (physics bounce).
          ================================================================ */}
      <div className="pg-t-beat pg-t-beat--play" data-t="beat-play">
        <button
          type="button"
          className="pg-t-kbd-trigger"
          data-t-kbd="2"
          tabIndex={-1}
          aria-label="Play with a letter in PLAY WITH IT"
        />
        <div
          className="pg-t-phrase pg-t-phrase--play"
          role="heading"
          aria-level={3}
          aria-label="PLAY WITH IT."
          data-t="play-word"
        >
          <div className="pg-t-play-row pg-t-play-row--lime">
            {renderPlayTokens(PLAY_LINE_1, 'p1')}
          </div>
          <div className="pg-t-play-row pg-t-play-row--paper">
            <span className="pg-t-word-group">
              {renderPlayTokens(PLAY_LINE_2, 'p2')}
            </span>
            <span className="pg-t-word-group">
              {renderPlayTokens(PLAY_LINE_3, 'p3')}
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================
          BEAT 4 — MOTION
          Scroll owns: [data-t="echo-wrap"] (scale, y, autoAlpha).
          Interaction owns: [data-t-echo-drag="true"] (drag/swipe) & directional echoes.
          ================================================================ */}
      <div className="pg-t-beat pg-t-beat--echo" data-t="beat-echo">
        <button
          type="button"
          className="pg-t-kbd-trigger"
          data-t-kbd="3"
          tabIndex={-1}
          aria-label="Swipe MOTION to trail colour echoes"
        />
        <div
          className="pg-t-echo-stack"
          role="heading"
          aria-level={3}
          aria-label="MOTION"
          data-t="echo-wrap"
        >
          {/* 4 capped flat-filled palette echo copies */}
          {ECHO_LAYERS.map((layer) => (
            <div
              key={layer.index}
              className="pg-t-echo-copy"
              data-echo-layer={layer.index}
              data-echo-depth={layer.depth}
              style={{ color: layer.color }}
              aria-hidden="true"
            >
              MOTION
            </div>
          ))}

          {/* Sharp primary foreground word on its own drag wrapper */}
          <div
            className="pg-t-echo-drag"
            data-t-echo-drag="true"
            aria-hidden="true"
          >
            <div className="pg-t-echo-primary" data-t="echo-primary">
              {MOTION_CHARS.map((ch, idx) => (
                <span key={idx} className="pg-t-glyph">
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          BEAT 5 — WINDOW (TYPE SVG Knockout Mask)
          Scroll owns: .pg-t-wshape (xPercent, yPercent, scale, rotation),
                       windowLetters (scale), windowOpener (r).
          Interaction owns: .pg-t-wshape-body (pointer parallax/attraction) &
                            [data-t="window-spawn-layer"] (click/tap spawned shapes, cap 12).
          ================================================================ */}
      <div className="pg-t-beat pg-t-beat--window" data-t="beat-window">
        <button
          type="button"
          className="pg-t-kbd-trigger"
          data-t-kbd="4"
          tabIndex={-1}
          aria-label="Spawn a colour shape behind the TYPE window"
        />
        {/* Moving vibrant flat shapes behind the knockout window */}
        <div className="pg-t-window-world" data-t="window-world" aria-hidden="true">
          <div className="pg-t-wshape pg-t-wshape--purple" data-wshape="0">
            <div className="pg-t-wshape-body pg-t-wshape-body--purple" data-wshape-body="0" />
          </div>
          <div className="pg-t-wshape pg-t-wshape--orange" data-wshape="1">
            <div className="pg-t-wshape-body pg-t-wshape-body--orange" data-wshape-body="1" />
          </div>
          <div className="pg-t-wshape pg-t-wshape--lime" data-wshape="2">
            <div className="pg-t-wshape-body pg-t-wshape-body--lime" data-wshape-body="2" />
          </div>
          <div className="pg-t-wshape pg-t-wshape--pink" data-wshape="3">
            <div className="pg-t-wshape-body pg-t-wshape-body--pink" data-wshape-body="3" />
          </div>
          {/* On-demand spawned flat shapes (capped at 12) */}
          <div className="pg-t-window-spawn-layer" data-t="window-spawn-layer" />
        </div>

        {/* Full-bleed Ink plate knocked out by crisp Syne "TYPE" SVG <mask> */}
        <svg
          className="pg-t-window-svg"
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="TYPE"
        >
          <defs>
            <mask id="pg-type-window-mask" maskUnits="userSpaceOnUse">
              <rect x="-600" y="-400" width="2400" height="1500" fill="#ffffff" />
              <g data-t="window-letters" style={{ transformOrigin: '600px 350px' }}>
                <text
                  x="600"
                  y="358"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#000000"
                  className="pg-t-window-text"
                >
                  TYPE
                </text>
              </g>
              <circle
                data-t="window-opener"
                cx="600"
                cy="350"
                r="0"
                fill="#000000"
              />
            </mask>
          </defs>
          <rect
            x="-600"
            y="-400"
            width="2400"
            height="1500"
            fill="#171717"
            mask="url(#pg-type-window-mask)"
          />
        </svg>
      </div>

      {/* Only persistent UI in Section 03: 5 minimal clickable progress dots */}
      <nav
        className={`pg-type-rail ${railVisible ? 'pg-type-rail--visible' : ''} ${isLightRail ? 'pg-type-rail--on-light' : ''}`}
        aria-label="Jump to typography beat"
      >
        {TYPE_BEATS.map((beat) => {
          const isActive = activeBeat === beat.index;
          return (
            <button
              key={beat.id}
              type="button"
              className={`pg-type-dot ${isActive ? 'is-active' : ''}`}
              aria-label={beat.label}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onJumpToBeat(beat.index)}
            />
          );
        })}
      </nav>
    </div>
  );
}
