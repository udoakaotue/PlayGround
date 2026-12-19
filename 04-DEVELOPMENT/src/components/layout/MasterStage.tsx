import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigation } from '@/components/navigation';
import { ASSETS } from '@/config/assets';
import { useGSAP } from '@/animations/gsap';
import {
  buildSvgGridMaskCells,
  buildSvgSliceMaskRects,
  getResponsiveGridMaskDimensions,
  getResponsiveSvgSliceCount,
} from '@/animations/transitions';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Entrance } from '@/sections/Entrance';
import { MotionExperiments } from '@/sections/MotionExperiments';
import { RemixLab } from '@/sections/RemixLab';
import { TheExit } from '@/sections/TheExit';
import { playLog } from '@/state/playLog';
import { ShapeLaboratory } from '@/sections/ShapeLaboratory';
import { MORPH_PATHS, type MorphShapeSpec } from '@/sections/ShapeLaboratory/morphData';
import {
  initMasterStageFilm,
  triggerShapePop,
  type FilmController,
} from '@/sections/ShapeLaboratory/ShapeLaboratoryAnimations';
import { TypeInMotion } from '@/sections/TypeInMotion';
import './MasterStage.css';

interface MorphManifestResponse {
  shapes?: Array<{
    id: string;
    file: string;
    anchors: number;
    cCommands: number;
    d: string;
    fill: string;
  }>;
}

/**
 * Single Pinned 100vw x 100dvh Master Stage Container.
 *
 * Stacks Entrance (z:10), Navigation (z:30 / z:70 on return),
 * Shape Laboratory (z:50, circular reveal), Type in Motion (z:55, live SVG sliced mask),
 * and Motion Experiments (z:60, live 2D SVG grid-cell reveal)
 * inside one shared stacking context and one master ScrollTrigger.
 */
export function MasterStage() {
  const masterRef = useRef<HTMLDivElement>(null);
  const entranceLayerRef = useRef<HTMLDivElement>(null);
  const playLayerRef = useRef<HTMLDivElement>(null);
  const typeLayerRef = useRef<HTMLDivElement>(null);
  const expLayerRef = useRef<HTMLDivElement>(null);
  const remixLayerRef = useRef<HTMLDivElement>(null);
  const exitLayerRef = useRef<HTMLDivElement>(null);
  const shapeStageRef = useRef<HTMLDivElement>(null);
  const typeStageRef = useRef<HTMLDivElement>(null);
  const expStageRef = useRef<HTMLDivElement>(null);
  const remixStageRef = useRef<HTMLDivElement>(null);
  const exitStageRef = useRef<HTMLElement>(null);
  const heroPathRef = useRef<SVGPathElement>(null);
  const purplePathRef = useRef<SVGPathElement>(null);
  const maskSvgRef = useRef<SVGSVGElement>(null);
  const controllerRef = useRef<FilmController | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [morphPaths, setMorphPaths] = useState<readonly MorphShapeSpec[]>(MORPH_PATHS);
  const [stripCount, setStripCount] = useState<number>(() =>
    typeof window !== 'undefined' ? getResponsiveSvgSliceCount(window.innerWidth) : 12,
  );
  const [gridDims, setGridDims] = useState<{ cols: number; rows: number }>(() =>
    typeof window !== 'undefined'
      ? getResponsiveGridMaskDimensions(window.innerWidth)
      : { cols: 8, rows: 5 },
  );
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const [activeAct, setActiveAct] = useState(0);
  const [playRailVisible, setPlayRailVisible] = useState(false);
  const [activeTypeBeat, setActiveTypeBeat] = useState(0);
  const [typeRailVisible, setTypeRailVisible] = useState(false);
  const [activeExp, setActiveExp] = useState(0);
  const [expRailVisible, setExpRailVisible] = useState(false);
  const [remixLive, setRemixLive] = useState(false);
  const [exitLive, setExitLive] = useState(false);

  // Passive window-level playLog listeners for Variant C (zero impact on Sections 01–04)
  useEffect(() => {
    return playLog.attachPassiveListeners();
  }, []);

  // Device-scaled SVG masks & portrait layout recalculation on resize
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      const w = window.innerWidth;
      const nextCount = getResponsiveSvgSliceCount(w);
      setStripCount((prev) => (prev === nextCount ? prev : nextCount));

      const nextGrid = getResponsiveGridMaskDimensions(w);
      setGridDims((prev) =>
        prev.cols === nextGrid.cols && prev.rows === nextGrid.rows ? prev : nextGrid,
      );

      const nextCompact = w < 768;
      setIsCompactViewport((prev) => (prev === nextCompact ? prev : nextCompact));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const sliceMaskRects = useMemo(() => buildSvgSliceMaskRects(stripCount), [stripCount]);
  const gridMaskCells = useMemo(
    () => buildSvgGridMaskCells(gridDims.cols, gridDims.rows),
    [gridDims.cols, gridDims.rows],
  );

  // Sync pre-matched 12-anchor paths from pg-morph-paths.json
  useEffect(() => {
    let mounted = true;
    fetch(ASSETS.shapes.morphs.manifestJson)
      .then((res) => (res.ok ? (res.json() as Promise<MorphManifestResponse>) : null))
      .then((data) => {
        if (!mounted || !data?.shapes || data.shapes.length !== MORPH_PATHS.length) return;
        const synced: MorphShapeSpec[] = data.shapes.map((item, idx) => ({
          ...(MORPH_PATHS[idx] ?? MORPH_PATHS[0]!),
          id: item.id,
          file: item.file,
          anchors: item.anchors,
          cCommands: item.cCommands,
          d: item.d,
        }));
        setMorphPaths(synced);
      })
      .catch(() => {
        // Fallback MORPH_PATHS mirrors pg-morph-paths.json identically
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleActChange = useCallback((actIndex: number, showRail: boolean) => {
    setActiveAct(actIndex);
    setPlayRailVisible(showRail);
  }, []);

  const handleTypeBeatChange = useCallback((beatIndex: number, showRail: boolean) => {
    setActiveTypeBeat(beatIndex);
    setTypeRailVisible(showRail);
  }, []);

  const handleExpChange = useCallback((expIndex: number, showRail: boolean) => {
    setActiveExp(expIndex);
    setExpRailVisible(showRail);
  }, []);

  const handleRemixLiveChange = useCallback((live: boolean) => {
    setRemixLive(live);
  }, []);

  const handleExitLiveChange = useCallback((live: boolean) => {
    setExitLive(live);
  }, []);

  useGSAP(
    () => {
      if (
        !masterRef.current ||
        !entranceLayerRef.current ||
        !playLayerRef.current ||
        !typeLayerRef.current ||
        !expLayerRef.current ||
        !remixLayerRef.current ||
        !exitLayerRef.current ||
        !shapeStageRef.current ||
        !typeStageRef.current ||
        !expStageRef.current ||
        !remixStageRef.current ||
        !exitStageRef.current ||
        !heroPathRef.current ||
        !purplePathRef.current ||
        !maskSvgRef.current
      ) {
        return;
      }

      const maskRects = Array.from(
        maskSvgRef.current.querySelectorAll<SVGRectElement>('[data-slice-mask-rect]'),
      );
      const gridRects = Array.from(
        maskSvgRef.current.querySelectorAll<SVGRectElement>('[data-grid-mask-rect]'),
      );

      const ctrl = initMasterStageFilm({
        masterStageEl: masterRef.current,
        entranceLayerEl: entranceLayerRef.current,
        playLayerEl: playLayerRef.current,
        typeLayerEl: typeLayerRef.current,
        expLayerEl: expLayerRef.current,
        remixLayerEl: remixLayerRef.current,
        exitLayerEl: exitLayerRef.current,
        stageEl: shapeStageRef.current,
        typeStageEl: typeStageRef.current,
        expStageEl: expStageRef.current,
        remixStageEl: remixStageRef.current,
        exitStageEl: exitStageRef.current,
        sliceMaskRects: maskRects,
        gridMaskRects: gridRects,
        gridMaskCols: gridDims.cols,
        gridMaskRows: gridDims.rows,
        heroPathEl: heroPathRef.current,
        purplePathEl: purplePathRef.current,
        morphPaths,
        onActChange: handleActChange,
        onTypeBeatChange: handleTypeBeatChange,
        onExpChange: handleExpChange,
        onRemixLiveChange: handleRemixLiveChange,
        onExitLiveChange: handleExitLiveChange,
      });
      controllerRef.current = ctrl;

      return () => {
        ctrl.revert();
        controllerRef.current = null;
      };
    },
    {
      scope: masterRef,
      dependencies: [
        morphPaths,
        stripCount,
        gridDims.cols,
        gridDims.rows,
        isCompactViewport,
        handleActChange,
        handleTypeBeatChange,
        handleExpChange,
        handleRemixLiveChange,
        handleExitLiveChange,
      ],
      revertOnUpdate: true,
    },
  );

  const handleJumpToAct = useCallback((actIndex: number) => {
    controllerRef.current?.jumpToAct(actIndex);
  }, []);

  const handleJumpToTypeBeat = useCallback((beatIndex: number) => {
    controllerRef.current?.jumpToTypeBeat(beatIndex);
  }, []);

  const handleJumpToExp = useCallback((expIndex: number) => {
    controllerRef.current?.jumpToExp(expIndex);
  }, []);

  const handleShapePop = useCallback(
    (el: HTMLElement) => {
      triggerShapePop(el, prefersReducedMotion);
    },
    [prefersReducedMotion],
  );

  return (
    <div ref={masterRef} className="pg-master-stage">
      {/* Live Responsive SVG Masks:
          1. Section 02 -> 03: 12/8/6 vertical sliced blinds (`#pg-type-slice-mask`)
          2. Section 03 -> 04: 8x5 / 6x4 / 4x6 2D grid-cell reveal (`#pg-exp-grid-mask`) */}
      <svg
        ref={maskSvgRef}
        className="pg-svg-mask-defs"
        width="0"
        height="0"
        aria-hidden="true"
      >
        <defs>
          <mask
            id="pg-type-slice-mask"
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {sliceMaskRects.map((rect) => (
              <rect
                key={rect.index}
                data-slice-mask-rect={rect.index}
                data-target-width={rect.width / 100}
                x={rect.x / 100}
                y={0}
                width={0}
                height={1}
                fill="#ffffff"
                shapeRendering="crispEdges"
              />
            ))}
          </mask>

          <mask
            id="pg-exp-grid-mask"
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {gridMaskCells.map((cell) => {
              const tx = cell.x / 100;
              const ty = cell.y / 100;
              const tw = cell.width / 100;
              const th = cell.height / 100;
              const cx = tx + tw * 0.5;
              const cy = ty + th * 0.5;
              return (
                <rect
                  key={cell.index}
                  data-grid-mask-rect={cell.index}
                  data-target-x={tx}
                  data-target-y={ty}
                  data-target-w={tw}
                  data-target-h={th}
                  data-cx={cx}
                  data-cy={cy}
                  x={cx}
                  y={cy}
                  width={0}
                  height={0}
                  fill="#ffffff"
                  shapeRendering="crispEdges"
                />
              );
            })}
          </mask>
        </defs>
      </svg>

      {/* Layer 1 (z:10): Entrance */}
      <div ref={entranceLayerRef} className="pg-stage-layer--entrance">
        <Entrance />
      </div>

      {/* Navigation (z:30 beneath transitions; z:70 when returned with 96px hysteresis) */}
      <Navigation />

      {/* Layer 2 (z:50): Shape Laboratory (circular reveal from Hero Orange Circle) */}
      <div ref={playLayerRef} className="pg-stage-layer--play">
        <ShapeLaboratory
          stageRef={shapeStageRef}
          heroPathRef={heroPathRef}
          purplePathRef={purplePathRef}
          morphPaths={morphPaths}
          activeAct={activeAct}
          railVisible={playRailVisible}
          onJumpToAct={handleJumpToAct}
          onShapePop={handleShapePop}
        />
      </div>

      {/* Layer 3 (z:55): Type in Motion (revealed via live SVG sliced mask blinds) */}
      <div ref={typeLayerRef} className="pg-stage-layer--type">
        <TypeInMotion
          stageRef={typeStageRef}
          activeBeat={activeTypeBeat}
          railVisible={typeRailVisible}
          onJumpToBeat={handleJumpToTypeBeat}
        />
      </div>

      {/* Layer 4 (z:60): Motion Experiments (revealed via live 2D SVG grid-cell mask) */}
      <div ref={expLayerRef} className="pg-stage-layer--experiment">
        <MotionExperiments
          stageRef={expStageRef}
          morphPaths={morphPaths}
          activeExp={activeExp}
          railVisible={expRailVisible}
          isCompactViewport={isCompactViewport}
          onJumpToExp={handleJumpToExp}
        />
      </div>

      {/* Layer 5 (z:65): Unified Full-Screen Poster Built From Your Play */}
      <div ref={remixLayerRef} className="pg-stage-layer--remix">
        <RemixLab
          stageRef={remixStageRef}
          isLive={remixLive}
        />
      </div>

      {/* Layer 6 (z:68): Section 06 — The Exit (poster-fold reveal) */}
      <div ref={exitLayerRef} className="pg-stage-layer--exit">
        <TheExit
          stageRef={exitStageRef}
          isLive={exitLive}
        />
      </div>
    </div>
  );
}
