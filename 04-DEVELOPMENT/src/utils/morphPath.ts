/**
 * Lightweight native cubic-Bezier SVG path interpolation utility.
 * Engineered specifically for PLAY//GROUND's pre-matched 12-anchor (M + 12C + Z)
 * morph assets in public/assets/shapes/morphs/ — requires zero external morph plugins.
 */

export function parsePathNumbers(d: string): number[] {
  const matches = d.match(/-?\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number) : [];
}

export function extractPathCommands(d: string): string {
  const cmds = d.match(/[A-Za-z]/g);
  return cmds ? cmds.join('') : '';
}

/**
 * Verifies two SVG path strings share an identical closed cubic-Bezier grammar (M + nC + Z)
 * and matching coordinate counts before morphing.
 */
export function areMatchedCubicPathsCompatible(pathA: string, pathB: string): boolean {
  const cmdsA = extractPathCommands(pathA);
  const cmdsB = extractPathCommands(pathB);
  if (!cmdsA || cmdsA !== cmdsB) return false;
  if (!/^MC+Z$/.test(cmdsA)) return false;

  const numsA = parsePathNumbers(pathA);
  const numsB = parsePathNumbers(pathB);
  return (
    numsA.length === numsB.length &&
    numsA.length >= 8 &&
    (numsA.length - 2) % 6 === 0
  );
}

/**
 * Fast 60fps interpolator operating directly on pre-parsed coordinate arrays.
 */
export function interpolateParsedCubicPath(
  fromNums: readonly number[],
  toNums: readonly number[],
  progress: number,
): string {
  const t = Math.max(0, Math.min(1, progress));
  const lerp = (idx: number) => {
    const startVal = fromNums[idx] ?? 0;
    const endVal = toNums[idx] ?? startVal;
    return Math.round((startVal + (endVal - startVal) * t) * 10) / 10;
  };

  const parts: string[] = [`M${lerp(0)},${lerp(1)}`];
  for (let i = 2; i < fromNums.length; i += 6) {
    parts.push(
      `C${lerp(i)},${lerp(i + 1)} ${lerp(i + 2)},${lerp(i + 3)} ${lerp(i + 4)},${lerp(i + 5)}`,
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Interpolates between two pre-matched M + nC + Z cubic-Bezier path strings.
 */
export function interpolateMatchedCubicPath(
  fromPath: string,
  toPath: string,
  progress: number,
): string {
  if (!areMatchedCubicPathsCompatible(fromPath, toPath)) {
    return progress < 0.5 ? fromPath : toPath;
  }
  const a = parsePathNumbers(fromPath);
  const b = parsePathNumbers(toPath);
  return interpolateParsedCubicPath(a, b, progress);
}
