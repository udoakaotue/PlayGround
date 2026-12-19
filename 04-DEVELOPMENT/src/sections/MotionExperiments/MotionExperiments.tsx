import { useCallback, useState, type RefObject } from 'react';
import type { MorphShapeSpec } from '@/sections/ShapeLaboratory/morphData';
import {
  FLIP_POLARITIES,
  KALEIDOSCOPE_FOLDS,
  MORPH_ARRANGEMENTS,
  SHIFT_WORDS,
} from './experimentData';
import { ExperimentsStage } from './ExperimentsStage';
import './MotionExperiments.css';

export interface MotionExperimentsProps {
  stageRef: RefObject<HTMLDivElement | null>;
  morphPaths: readonly MorphShapeSpec[];
  activeExp: number;
  railVisible: boolean;
  isCompactViewport: boolean;
  onJumpToExp: (expIndex: number) => void;
}

/**
 * Section 04 — Motion Experiments (Stacked Full-Viewport Layer inside MasterStage).
 * Entry uses the live responsive 2D SVG Grid-Cell Reveal (`createGridCellRevealTransition`).
 * Under `prefers-reduced-motion: reduce`, renders 7 static designed compositions with
 * simple tap responses and short CSS crossfades (zero running physics, loops, or spin).
 */
export function MotionExperiments({
  stageRef,
  morphPaths,
  activeExp,
  railVisible,
  isCompactViewport,
  onJumpToExp,
}: MotionExperimentsProps) {
  const [rmStretchActive, setRmStretchActive] = useState(false);
  const [rmOrbitStep, setRmOrbitStep] = useState(0);
  const [rmShiftIdx, setRmShiftIdx] = useState(0);
  const [rmFieldAccent, setRmFieldAccent] = useState(false);
  const [rmDropFlipped, setRmDropFlipped] = useState(false);
  const [rmFlipIdx, setRmFlipIdx] = useState(0);
  const [rmMorphIdx, setRmMorphIdx] = useState(0);

  const onRmStretchTap = useCallback(() => setRmStretchActive((v) => !v), []);
  const onRmOrbitTap = useCallback(() => setRmOrbitStep((v) => (v + 1) % 3), []);
  const onRmShiftTap = useCallback(() => setRmShiftIdx((v) => (v + 1) % SHIFT_WORDS.length), []);
  const onRmFieldTap = useCallback(() => setRmFieldAccent((v) => !v), []);
  const onRmDropTap = useCallback(() => setRmDropFlipped((v) => !v), []);
  const onRmFlipTap = useCallback(() => setRmFlipIdx((v) => (v + 1) % FLIP_POLARITIES.length), []);
  const onRmMorphTap = useCallback(
    () => setRmMorphIdx((v) => (v + 1) % KALEIDOSCOPE_FOLDS.length),
    [],
  );

  const shiftSpec = SHIFT_WORDS[rmShiftIdx] ?? SHIFT_WORDS[0]!;
  const flipPol = FLIP_POLARITIES[rmFlipIdx] ?? FLIP_POLARITIES[0]!;
  const rmFolds = KALEIDOSCOPE_FOLDS[rmMorphIdx] ?? 6;
  const rmArr = MORPH_ARRANGEMENTS[rmMorphIdx % MORPH_ARRANGEMENTS.length] ?? MORPH_ARRANGEMENTS[0]!;
  const rmShapeOuter = morphPaths[rmMorphIdx % Math.max(1, morphPaths.length)]?.d ?? '';
  const rmShapeInner = morphPaths[(rmMorphIdx + 2) % Math.max(1, morphPaths.length)]?.d ?? rmShapeOuter;

  return (
    <section id="experiment" className="pg-exp-section" aria-labelledby="pg-exp-heading">
      <ExperimentsStage
        stageRef={stageRef}
        morphPaths={morphPaths}
        activeExp={activeExp}
        railVisible={railVisible}
        isCompactViewport={isCompactViewport}
        onJumpToExp={onJumpToExp}
      />

      {/* Reduced-Motion Alternative: Seven Designed Static Compositions with Simple Tap Feedback */}
      <div className="pg-exp-reduced" aria-label="Motion Experiments static compositions">
        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--orange"
          data-reduced-exp="0"
          onClick={onRmStretchTap}
        >
          <span
            className="pg-exp-reduced-blob"
            style={{
              backgroundColor: rmStretchActive ? '#DFFF00' : '#F5F0E8',
              transform: rmStretchActive ? 'scale(1.06, 0.94)' : 'none',
            }}
            aria-hidden="true"
          />
          <span className="pg-exp-reduced-verb pg-exp-reduced-verb--ink">STRETCH</span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--ink"
          data-reduced-exp="1"
          onClick={onRmOrbitTap}
        >
          <span
            className="pg-exp-reduced-dots"
            style={{ opacity: rmOrbitStep === 1 ? 0.65 : 1 }}
            aria-hidden="true"
          >
            <span style={{ backgroundColor: '#DFFF00' }} />
            <span style={{ backgroundColor: '#FF4D00' }} />
            <span style={{ backgroundColor: '#FF4FA3' }} />
            <span style={{ backgroundColor: '#7038FF' }} />
          </span>
          <span className="pg-exp-reduced-verb pg-exp-reduced-verb--paper">ORBIT</span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--purple"
          data-reduced-exp="2"
          onClick={onRmShiftTap}
        >
          <span
            className="pg-exp-reduced-verb"
            style={{
              color: shiftSpec.color,
              fontWeight: shiftSpec.weight,
              backgroundColor: rmShiftIdx === 2 ? '#DFFF00' : 'transparent',
              paddingInline: rmShiftIdx === 2 ? '0.2em' : 0,
            }}
          >
            {shiftSpec.word}
          </span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--paper"
          data-reduced-exp="3"
          onClick={onRmFieldTap}
        >
          <span className="pg-exp-reduced-verb" style={{ color: rmFieldAccent ? '#FF4D00' : '#171717' }}>
            FIELD
          </span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--ink"
          data-reduced-exp="4"
          onClick={onRmDropTap}
        >
          <span
            className="pg-exp-reduced-dots"
            style={{ transform: rmDropFlipped ? 'translateY(-10px)' : 'none' }}
            aria-hidden="true"
          >
            <span style={{ backgroundColor: '#FF4D00', borderRadius: 0 }} />
            <span style={{ backgroundColor: '#DFFF00' }} />
            <span style={{ backgroundColor: '#FF4FA3', borderRadius: 0 }} />
            <span style={{ backgroundColor: '#7038FF' }} />
          </span>
          <span className="pg-exp-reduced-verb pg-exp-reduced-verb--paper">DROP</span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel"
          data-reduced-exp="5"
          style={{ backgroundColor: flipPol.bg }}
          onClick={onRmFlipTap}
        >
          <span className="pg-exp-reduced-verb" style={{ color: flipPol.fg }}>
            FLIP
          </span>
        </button>

        <button
          type="button"
          className="pg-exp-reduced-panel pg-exp-reduced-panel--ink"
          data-reduced-exp="6"
          onClick={onRmMorphTap}
        >
          <svg className="pg-exp-reduced-morph" viewBox="-220 -220 440 440" aria-hidden="true">
            <defs>
              <path id="pg-rm-morph-outer" d={rmShapeOuter} transform="translate(-120 -120)" />
              <path id="pg-rm-morph-inner" d={rmShapeInner} transform="translate(-120 -120)" />
            </defs>
            {Array.from({ length: rmFolds }, (_, idx) => {
              const deg = (idx / rmFolds) * 360;
              const mirror = idx % 2 === 0 ? 1 : -1;
              return (
                <g key={idx} transform={`rotate(${deg}) scale(${mirror} 1)`}>
                  <use
                    href="#pg-rm-morph-outer"
                    fill={idx % 2 === 0 ? rmArr.ringEven : rmArr.ringOdd}
                    transform="translate(14 -146) rotate(20) scale(0.46)"
                  />
                  <use
                    href="#pg-rm-morph-inner"
                    fill={idx % 2 === 0 ? rmArr.midEven : rmArr.midOdd}
                    transform="translate(-10 -86) rotate(-16) scale(0.38)"
                  />
                </g>
              );
            })}
            <use href="#pg-rm-morph-inner" fill={rmArr.center} transform="scale(0.56)" />
          </svg>
          <span className="pg-exp-reduced-verb pg-exp-reduced-verb--paper">MORPH</span>
        </button>
      </div>
    </section>
  );
}
