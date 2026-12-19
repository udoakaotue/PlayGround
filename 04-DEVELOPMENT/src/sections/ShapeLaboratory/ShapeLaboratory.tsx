import type { RefObject } from 'react';
import type { MorphShapeSpec } from './morphData';
import { ShapeStage } from './ShapeStage';
import './ShapeLaboratory.css';

export interface ShapeLaboratoryProps {
  stageRef: RefObject<HTMLDivElement | null>;
  heroPathRef: RefObject<SVGPathElement | null>;
  purplePathRef: RefObject<SVGPathElement | null>;
  morphPaths: readonly MorphShapeSpec[];
  activeAct: number;
  railVisible: boolean;
  onJumpToAct: (actIndex: number) => void;
  onShapePop: (el: HTMLElement) => void;
}

/**
 * Section 02 — Shape Laboratory (Stacked Full-Viewport Layer inside MasterStage).
 * Artwork, acts, colours, and reduced-motion static gallery are preserved intact;
 * scroll handover is coordinated cleanly by MasterStage so zero horizontal seams exist.
 */
export function ShapeLaboratory({
  stageRef,
  heroPathRef,
  purplePathRef,
  morphPaths,
  activeAct,
  railVisible,
  onJumpToAct,
  onShapePop,
}: ShapeLaboratoryProps) {
  return (
    <section id="play" className="pg-lab" aria-labelledby="pg-lab-heading">
      <ShapeStage
        stageRef={stageRef}
        morphPaths={morphPaths}
        heroPathRef={heroPathRef}
        purplePathRef={purplePathRef}
        activeAct={activeAct}
        railVisible={railVisible}
        onJumpToAct={onJumpToAct}
        onShapePop={onShapePop}
      />

      {/* Reduced-Motion Alternative: Six Designed Flat Static Compositions */}
      <div className="pg-reduced-gallery" aria-label="Shape Laboratory static compositions">
        <div className="pg-reduced-panel pg-reduced-panel--ink" data-reduced-act="0">
          <div className="pg-reduced-collide">
            <svg viewBox="0 0 420 240" aria-hidden="true">
              <rect x="26" y="72" width="96" height="96" fill="#DFFF00" transform="rotate(-14 74 120)" />
              <circle cx="210" cy="120" r="76" fill="#FF4D00" />
              <polygon points="354,54 406,176 298,176" fill="#FF4FA3" />
            </svg>
          </div>
        </div>

        <div className="pg-reduced-panel pg-reduced-panel--purple" data-reduced-act="1">
          <svg viewBox="0 0 240 240" className="pg-reduced-hero-svg" aria-hidden="true">
            <path d={morphPaths[2]!.d} fill="#FF4FA3" />
          </svg>
        </div>

        <div className="pg-reduced-panel pg-reduced-panel--radial" data-reduced-act="2">
          <svg viewBox="0 0 400 400" className="pg-reduced-radial-svg" aria-hidden="true">
            <circle cx="200" cy="200" r="196" fill="#DFFF00" />
            <circle cx="200" cy="200" r="154" fill="#171717" />
            <circle cx="200" cy="200" r="112" fill="#FF4D00" />
            <circle cx="200" cy="200" r="72" fill="#FF4FA3" />
            <circle cx="200" cy="200" r="36" fill="#F5F0E8" />
          </svg>
        </div>

        <div className="pg-reduced-panel pg-reduced-panel--paper" data-reduced-act="3">
          <span className="pg-reduced-word pg-reduced-word--ink">PLAY.</span>
        </div>

        <div className="pg-reduced-panel pg-reduced-panel--ink" data-reduced-act="4">
          <div className="pg-reduced-pattern" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => {
              const colors = ['#FF4D00', '#DFFF00', '#FF4FA3', '#7038FF', '#F5F0E8'];
              return (
                <svg key={i} viewBox="0 0 80 80">
                  {i % 3 === 0 ? (
                    <circle cx="40" cy="40" r="28" fill={colors[i % colors.length]} />
                  ) : i % 3 === 1 ? (
                    <rect x="14" y="14" width="52" height="52" fill={colors[i % colors.length]} />
                  ) : (
                    <polygon points="40,10 70,66 10,66" fill={colors[i % colors.length]} />
                  )}
                </svg>
              );
            })}
          </div>
        </div>

        <div className="pg-reduced-panel pg-reduced-panel--purple" data-reduced-act="5">
          <span className="pg-reduced-word pg-reduced-word--lime">MOVE.</span>
        </div>
      </div>
    </section>
  );
}
