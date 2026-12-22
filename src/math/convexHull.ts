import type {LeverResult, Point2D} from '../types/thermo';

export interface HullVertex<T = undefined> {
  x: number;
  y: number;
  meta?: T;
}

export interface TangentLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  slope: number;
  /** Intercept at x = 0 (chemical potential of component A) */
  muA: number;
  /** Intercept at x = 1 (chemical potential of component B) */
  muB: number;
}

/**
 * 2D cross product (b - a) x (c - a).
 * Positive values indicate a counter-clockwise (left) turn,
 * which preserves convexity on a lower hull.
 */
function crossProduct(a: Point2D, b: Point2D, c: Point2D): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

/**
 * Computes the lower convex hull of a set of 2D points using
 * Andrew's monotone chain algorithm. Handles unsorted inputs,
 * duplicate x coordinates (keeping minimum y), and empty arrays.
 */
export function computeLowerConvexHull<T = undefined>(
  points: HullVertex<T>[]
): HullVertex<T>[] {
  if (points.length === 0) return [];

  // Filter non-finite coordinates defensively
  const finite = points.filter(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y)
  );
  if (finite.length === 0) return [];

  // Sort by x ascending, then y ascending
  const sorted = [...finite].sort((a, b) =>
    a.x === b.x ? a.y - b.y : a.x - b.x
  );

  // Deduplicate exact x values by keeping only the lowest y
  const unique: HullVertex<T>[] = [];
  for (const pt of sorted) {
    const prev = unique[unique.length - 1];
    if (prev && Math.abs(prev.x - pt.x) < 1e-12) {
      if (pt.y < prev.y) {
        unique[unique.length - 1] = pt;
      }
    } else {
      unique.push(pt);
    }
  }

  if (unique.length <= 2) return unique;

  const hull: HullVertex<T>[] = [];
  for (const pt of unique) {
    while (
      hull.length >= 2 &&
      crossProduct(hull[hull.length - 2], hull[hull.length - 1], pt) <= 0
    ) {
      hull.pop();
    }
    hull.push(pt);
  }

  return hull;
}

/**
 * Evaluates a piecewise-linear lower convex hull at coordinate x.
 * Returns null if x is outside the hull domain or hull is empty.
 */
export function interpolateHull<T = undefined>(
  hull: HullVertex<T>[],
  x: number
): {y: number; left: HullVertex<T>; right: HullVertex<T>} | null {
  if (hull.length === 0 || !Number.isFinite(x)) return null;
  if (hull.length === 1) {
    return {y: hull[0].y, left: hull[0], right: hull[0]};
  }

  const clampedX = Math.max(hull[0].x, Math.min(hull[hull.length - 1].x, x));

  for (let i = 0; i < hull.length - 1; i++) {
    const a = hull[i];
    const b = hull[i + 1];
    if (clampedX >= a.x - 1e-12 && clampedX <= b.x + 1e-12) {
      const span = b.x - a.x;
      const t = span > 1e-12 ? (clampedX - a.x) / span : 0;
      return {y: a.y + t * (b.y - a.y), left: a, right: b};
    }
  }

  const last = hull[hull.length - 1];
  return {y: last.y, left: last, right: last};
}

/**
 * Constructs the tangent / secant line passing through (x1, y1) and (x2, y2)
 * and extracts its intercepts at x = 0 (mu_A) and x = 1 (mu_B).
 */
export function buildTangentLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): TangentLine {
  const dx = x2 - x1;
  const slope = Math.abs(dx) < 1e-12 ? 0 : (y2 - y1) / dx;
  const muA = y1 - slope * x1;
  const muB = muA + slope;
  return {x1, y1, x2, y2, slope, muA, muB};
}

/**
 * Evaluates a tangent line at any x coordinate.
 */
export function evaluateTangentLine(line: TangentLine, x: number): number {
  return line.muA + line.slope * x;
}

/**
 * Computes mass/mole phase fractions from the binary lever rule.
 * Protects against zero-width tie lines and out-of-bounds bulk compositions.
 */
export function computeLeverRule(
  x0: number,
  xLeft: number,
  xRight: number
): LeverResult {
  if (
    !Number.isFinite(x0) ||
    !Number.isFinite(xLeft) ||
    !Number.isFinite(xRight)
  ) {
    return {inTwoPhase: false, xLeft: 0, xRight: 1, fLeft: 1, fRight: 0};
  }

  const lo = Math.min(xLeft, xRight);
  const hi = Math.max(xLeft, xRight);
  const span = hi - lo;

  if (span < 1e-6 || x0 < lo - 1e-6 || x0 > hi + 1e-6) {
    return {
      inTwoPhase: false,
      xLeft: lo,
      xRight: hi,
      fLeft: x0 <= lo ? 1 : 0,
      fRight: x0 >= hi ? 1 : 0,
    };
  }

  const fRight = Math.max(0, Math.min(1, (x0 - lo) / span));
  const fLeft = 1 - fRight;
  return {inTwoPhase: true, xLeft: lo, xRight: hi, fLeft, fRight};
}
