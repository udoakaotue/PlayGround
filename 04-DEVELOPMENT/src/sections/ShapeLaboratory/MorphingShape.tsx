import { forwardRef } from 'react';

export interface MorphingShapeProps {
  initialPath: string;
  initialFill: string;
  className?: string;
}

/**
 * Pure flat-filled SVG morph renderer (zero strokes, zero shadows, zero gradients).
 * Forwarding the `<path>` ref enables 60fps direct `d` & `fill` interpolation
 * with zero React re-renders during scrubbing.
 */
export const MorphingShape = forwardRef<SVGPathElement, MorphingShapeProps>(
  function MorphingShape({ initialPath, initialFill, className }, ref) {
    return (
      <svg
        className={className ?? 'pg-morph-svg'}
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path ref={ref} d={initialPath} fill={initialFill} />
      </svg>
    );
  },
);
