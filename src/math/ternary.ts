import type {Point2D, TernaryCoord} from '../types/thermo';

export const SQRT3_OVER_2 = Math.sqrt(3) / 2;

/**
 * Triangle vertices in normalized Cartesian coordinates:
 * A (top), B (bottom-left), C (bottom-right)
 */
export const TRIANGLE_VERTICES = {
  A: {x: 0.5, y: 0},
  B: {x: 0, y: SQRT3_OVER_2},
  C: {x: 1, y: SQRT3_OVER_2},
} as const;

/**
 * Converts barycentric composition (a, b, c) with a + b + c = 1
 * into Cartesian coordinates inside the unit-base equilateral triangle.
 */
export function baryToCart(coord: TernaryCoord): Point2D {
  const sum = coord.a + coord.b + coord.c;
  const a = sum > 0 ? coord.a / sum : 1 / 3;
  const b = sum > 0 ? coord.b / sum : 1 / 3;
  const c = sum > 0 ? coord.c / sum : 1 / 3;

  return {
    x:
      a * TRIANGLE_VERTICES.A.x +
      b * TRIANGLE_VERTICES.B.x +
      c * TRIANGLE_VERTICES.C.x,
    y:
      a * TRIANGLE_VERTICES.A.y +
      b * TRIANGLE_VERTICES.B.y +
      c * TRIANGLE_VERTICES.C.y,
  };
}

/**
 * Converts Cartesian coordinates inside the unit-base equilateral triangle
 * back into barycentric mole fractions (a, b, c).
 */
export function cartToBary(x: number, y: number): TernaryCoord {
  const a = 1 - y / SQRT3_OVER_2;
  const c = x - 0.5 * a;
  const b = 1 - a - c;
  return {a, b, c};
}

/**
 * Projects any (possibly negative or unnormalized) ternary vector
 * onto the valid Gibbs simplex {a >= 0, b >= 0, c >= 0, a + b + c = 1}.
 */
export function clampToSimplex(coord: TernaryCoord): TernaryCoord {
  let a = Number.isFinite(coord.a) ? Math.max(0, coord.a) : 0;
  let b = Number.isFinite(coord.b) ? Math.max(0, coord.b) : 0;
  let c = Number.isFinite(coord.c) ? Math.max(0, coord.c) : 0;

  const sum = a + b + c;
  if (sum <= 1e-12) {
    return {a: 1 / 3, b: 1 / 3, c: 1 / 3};
  }
  a /= sum;
  b /= sum;
  c /= sum;
  return {a, b, c};
}

/**
 * Computes the three perpendicular feet from point (a, b, c) onto the
 * opposite edges of the equilateral triangle (Viviani's theorem).
 */
export function computePerpendicularFeet(coord: TernaryCoord): {
  onBC: Point2D; // distance equals x_A
  onAC: Point2D; // distance equals x_B
  onAB: Point2D; // distance equals x_C
} {
  const pt = baryToCart(clampToSimplex(coord));
  // Foot onto horizontal edge BC (y = sqrt(3)/2)
  const onBC: Point2D = {x: pt.x, y: SQRT3_OVER_2};

  // Projection onto AB (from A to B)
  const abx = TRIANGLE_VERTICES.B.x - TRIANGLE_VERTICES.A.x;
  const aby = TRIANGLE_VERTICES.B.y - TRIANGLE_VERTICES.A.y;
  const tAB =
    ((pt.x - TRIANGLE_VERTICES.A.x) * abx +
      (pt.y - TRIANGLE_VERTICES.A.y) * aby) /
    (abx * abx + aby * aby);
  const onAB: Point2D = {
    x: TRIANGLE_VERTICES.A.x + tAB * abx,
    y: TRIANGLE_VERTICES.A.y + tAB * aby,
  };

  // Projection onto AC (from A to C)
  const acx = TRIANGLE_VERTICES.C.x - TRIANGLE_VERTICES.A.x;
  const acy = TRIANGLE_VERTICES.C.y - TRIANGLE_VERTICES.A.y;
  const tAC =
    ((pt.x - TRIANGLE_VERTICES.A.x) * acx +
      (pt.y - TRIANGLE_VERTICES.A.y) * acy) /
    (acx * acx + acy * acy);
  const onAC: Point2D = {
    x: TRIANGLE_VERTICES.A.x + tAC * acx,
    y: TRIANGLE_VERTICES.A.y + tAC * acy,
  };

  return {onBC, onAC, onAB};
}

// =========================================================================
// Mode 1: Type-I Ternary Binodal Dome & Tie-Lines
// =========================================================================

export interface TernaryTieLine {
  left: TernaryCoord;
  right: TernaryCoord;
  level: number;
}

/**
 * Generates a smooth Type-I binodal curve (B-C miscibility gap closing at A)
 * parameterized by s in [0, 1] with a tilted plait point.
 */
export function binodalBoundaryPoints(steps = 80): TernaryCoord[] {
  const pts: TernaryCoord[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const u = Math.sin(Math.PI * s); // 0 at ends, 1 at peak
    // Slight asymmetry tilts the dome toward B-rich side
    const a = 0.56 * Math.pow(u, 1.15);
    const cRaw = 0.08 + 0.82 * s - 0.14 * a * (s - 0.5);
    const c = Math.max(0, Math.min(1 - a, cRaw));
    const b = Math.max(0, 1 - a - c);
    pts.push(clampToSimplex({a, b, c}));
  }
  return pts;
}

/**
 * Generates representative tilted tie-lines inside the Type-I binodal dome.
 */
export function generateTernaryTieLines(): TernaryTieLine[] {
  const levels = [0.12, 0.28, 0.44, 0.6, 0.76];
  const lines: TernaryTieLine[] = [];
  for (const l of levels) {
    const sLeft = 0.05 + 0.36 * l;
    const sRight = 0.96 - 0.48 * l;
    const aL = 0.56 * Math.pow(Math.sin(Math.PI * sLeft), 1.15);
    const cL = Math.max(0, Math.min(1 - aL, 0.08 + 0.82 * sLeft - 0.14 * aL * (sLeft - 0.5)));
    const aR = 0.56 * Math.pow(Math.sin(Math.PI * sRight), 1.15);
    const cR = Math.max(0, Math.min(1 - aR, 0.08 + 0.82 * sRight - 0.14 * aR * (sRight - 0.5)));
    lines.push({
      left: clampToSimplex({a: aL, b: 1 - aL - cL, c: cL}),
      right: clampToSimplex({a: aR, b: 1 - aR - cR, c: cR}),
      level: l,
    });
  }
  return lines;
}

export const PLAIT_POINT: TernaryCoord = clampToSimplex({
  a: 0.56 * Math.pow(Math.sin(Math.PI * 0.46), 1.15),
  b: 1 - 0.56 * Math.pow(Math.sin(Math.PI * 0.46), 1.15) - 0.455,
  c: 0.455,
});

/**
 * Evaluates whether a ternary coordinate lies inside the Type-I binodal dome
 * and returns the interpolated tie-line & lever-rule fractions.
 */
export function evaluateTernaryTieLine(coord: TernaryCoord): {
  inTwoPhase: boolean;
  left: TernaryCoord;
  right: TernaryCoord;
  fLeft: number;
  fRight: number;
} {
  const c = clampToSimplex(coord);
  const pt = baryToCart(c);

  // Sample parameter l in [0, 0.98] to find the tie-line passing closest to pt
  let bestDist = Infinity;
  let bestL = 0;
  let bestT = 0.5;
  let bestLeft: TernaryCoord = {a: 0, b: 0.92, c: 0.08};
  let bestRight: TernaryCoord = {a: 0, b: 0.1, c: 0.9};

  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const l = (i / samples) * 0.98;
    const sLeft = 0.0 + 0.46 * l;
    const sRight = 1.0 - 0.54 * l;
    const aL = 0.56 * Math.pow(Math.sin(Math.PI * sLeft), 1.15);
    const cL = Math.max(0, Math.min(1 - aL, 0.08 + 0.82 * sLeft - 0.14 * aL * (sLeft - 0.5)));
    const aR = 0.56 * Math.pow(Math.sin(Math.PI * sRight), 1.15);
    const cR = Math.max(0, Math.min(1 - aR, 0.08 + 0.82 * sRight - 0.14 * aR * (sRight - 0.5)));

    const left = clampToSimplex({a: aL, b: 1 - aL - cL, c: cL});
    const right = clampToSimplex({a: aR, b: 1 - aR - cR, c: cR});
    const pL = baryToCart(left);
    const pR = baryToCart(right);

    const dx = pR.x - pL.x;
    const dy = pR.y - pL.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-10) continue;

    const t = ((pt.x - pL.x) * dx + (pt.y - pL.y) * dy) / len2;
    if (t >= 0 && t <= 1) {
      const projX = pL.x + t * dx;
      const projY = pL.y + t * dy;
      const d = Math.hypot(pt.x - projX, pt.y - projY);
      if (d < bestDist) {
        bestDist = d;
        bestL = l;
        bestT = t;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  const inTwoPhase = bestDist < 0.025 && bestL >= 0;
  const fRight = inTwoPhase ? Math.max(0, Math.min(1, bestT)) : 0;
  const fLeft = inTwoPhase ? 1 - fRight : 1;

  return {
    inTwoPhase,
    left: bestLeft,
    right: bestRight,
    fLeft,
    fRight,
  };
}

// =========================================================================
// Mode 2: Alkemade Triangles & Tie-Triangles (Compatibility Simplices)
// =========================================================================

export interface AlkemadeNode {
  id: string;
  label: string;
  coord: TernaryCoord;
}

export interface AlkemadeTriangle {
  id: string;
  label: string;
  nodes: [AlkemadeNode, AlkemadeNode, AlkemadeNode];
}

export const ALKEMADE_NODES: Record<string, AlkemadeNode> = {
  A: {id: 'A', label: 'A', coord: {a: 1, b: 0, c: 0}},
  B: {id: 'B', label: 'B', coord: {a: 0, b: 1, c: 0}},
  C: {id: 'C', label: 'C', coord: {a: 0, b: 0, c: 1}},
  BC: {id: 'BC', label: 'BC', coord: {a: 0, b: 0.5, c: 0.5}},
  T: {id: 'T', label: 'ABC', coord: {a: 0.36, b: 0.32, c: 0.32}},
};

/**
 * Four non-overlapping compatibility sub-triangles partitioning the Gibbs simplex.
 */
export const ALKEMADE_TRIANGLES: AlkemadeTriangle[] = [
  {
    id: 'A-B-T',
    label: 'A + B + ABC',
    nodes: [ALKEMADE_NODES.A, ALKEMADE_NODES.B, ALKEMADE_NODES.T],
  },
  {
    id: 'A-T-C',
    label: 'A + ABC + C',
    nodes: [ALKEMADE_NODES.A, ALKEMADE_NODES.T, ALKEMADE_NODES.C],
  },
  {
    id: 'B-BC-T',
    label: 'B + BC + ABC',
    nodes: [ALKEMADE_NODES.B, ALKEMADE_NODES.BC, ALKEMADE_NODES.T],
  },
  {
    id: 'BC-C-T',
    label: 'BC + C + ABC',
    nodes: [ALKEMADE_NODES.BC, ALKEMADE_NODES.C, ALKEMADE_NODES.T],
  },
];

/**
 * Solves exact barycentric phase fractions (f1, f2, f3) of point p inside
 * triangle (v1, v2, v3) via Cramer's rule / signed area ratios.
 */
export function subTriangleFractions(
  p: Point2D,
  v1: Point2D,
  v2: Point2D,
  v3: Point2D
): [number, number, number] {
  const denom = (v2.y - v3.y) * (v1.x - v3.x) + (v3.x - v2.x) * (v1.y - v3.y);
  if (Math.abs(denom) < 1e-12) return [1 / 3, 1 / 3, 1 / 3];
  const f1 =
    ((v2.y - v3.y) * (p.x - v3.x) + (v3.x - v2.x) * (p.y - v3.y)) / denom;
  const f2 =
    ((v3.y - v1.y) * (p.x - v3.x) + (v1.x - v3.x) * (p.y - v3.y)) / denom;
  const f3 = 1 - f1 - f2;
  return [f1, f2, f3];
}

export function locateAlkemadeTriangle(coord: TernaryCoord): {
  triangle: AlkemadeTriangle;
  fractions: [number, number, number];
} {
  const p = baryToCart(clampToSimplex(coord));
  for (const tri of ALKEMADE_TRIANGLES) {
    const v1 = baryToCart(tri.nodes[0].coord);
    const v2 = baryToCart(tri.nodes[1].coord);
    const v3 = baryToCart(tri.nodes[2].coord);
    const [f1, f2, f3] = subTriangleFractions(p, v1, v2, v3);
    if (f1 >= -1e-4 && f2 >= -1e-4 && f3 >= -1e-4) {
      const clamped: [number, number, number] = [
        Math.max(0, f1),
        Math.max(0, f2),
        Math.max(0, f3),
      ];
      const s = clamped[0] + clamped[1] + clamped[2];
      return {
        triangle: tri,
        fractions: [clamped[0] / s, clamped[1] / s, clamped[2] / s],
      };
    }
  }
  return {
    triangle: ALKEMADE_TRIANGLES[0],
    fractions: [1 / 3, 1 / 3, 1 / 3],
  };
}

// =========================================================================
// Mode 3: Distillation Boundary & Residue Curve Map
// =========================================================================

/**
 * Simplified VLE vapor model y(x) with exact Poincare-Hopf saddle topology:
 *   A (top)         = unstable node (lightest boiler, alpha_A = 1.9)
 *   B (bottom-left) = stable node (heavy boiler, alpha_B = 0.38)
 *   C (bottom-right)= stable node (heavy boiler, alpha_C = 0.34)
 *   M_BC (B-C edge) = minimum-boiling saddle azeotrope (positive B-C deviation)
 *
 * A distillation boundary (separatrix) connects A to M_BC, dividing the
 * triangle into two distinct bottoms basins: B-rich (left) and C-rich (right).
 */
export function ternaryVaporY(coord: TernaryCoord): TernaryCoord {
  const x = clampToSimplex(coord);
  const lnGamA = 0.0;
  const lnGamB = 1.85 * x.c * x.c;
  const lnGamC = 1.85 * x.b * x.b;

  const alphaA = 1.9 * Math.exp(lnGamA);
  const alphaB = 0.38 * Math.exp(lnGamB);
  const alphaC = 0.34 * Math.exp(lnGamC);

  const numA = x.a * alphaA;
  const numB = x.b * alphaB;
  const numC = x.c * alphaC;
  const denom = Math.max(1e-12, numA + numB + numC);
  return {a: numA / denom, b: numB / denom, c: numC / denom};
}

/**
 * Integrates the residue curve ODE: dx/dtau = x - y(x)
 * direction = +1 moves toward higher boiling bottoms (B or C).
 * direction = -1 moves toward lower boiling distillate (A).
 */
export function integrateResidueCurve(
  start: TernaryCoord,
  direction: 1 | -1,
  steps = 80,
  dt = 0.09
): TernaryCoord[] {
  const path: TernaryCoord[] = [clampToSimplex(start)];
  let cur = clampToSimplex(start);

  const rhs = (c: TernaryCoord): TernaryCoord => {
    const y = ternaryVaporY(c);
    return {
      a: direction * (c.a - y.a),
      b: direction * (c.b - y.b),
      c: direction * (c.c - y.c),
    };
  };

  for (let i = 0; i < steps; i++) {
    const k1 = rhs(cur);
    const c2 = clampToSimplex({
      a: cur.a + 0.5 * dt * k1.a,
      b: cur.b + 0.5 * dt * k1.b,
      c: cur.c + 0.5 * dt * k1.c,
    });
    const k2 = rhs(c2);
    const c3 = clampToSimplex({
      a: cur.a + 0.5 * dt * k2.a,
      b: cur.b + 0.5 * dt * k2.b,
      c: cur.c + 0.5 * dt * k2.c,
    });
    const k3 = rhs(c3);
    const c4 = clampToSimplex({
      a: cur.a + dt * k3.a,
      b: cur.b + dt * k3.b,
      c: cur.c + dt * k3.c,
    });
    const k4 = rhs(c4);

    const next = clampToSimplex({
      a: cur.a + (dt / 6) * (k1.a + 2 * k2.a + 2 * k3.a + k4.a),
      b: cur.b + (dt / 6) * (k1.b + 2 * k2.b + 2 * k3.b + k4.b),
      c: cur.c + (dt / 6) * (k1.c + 2 * k2.c + 2 * k3.c + k4.c),
    });

    const stepLen = Math.hypot(next.a - cur.a, next.b - cur.b, next.c - cur.c);
    path.push(next);
    cur = next;
    if (stepLen < 1e-4) break;
  }

  return path;
}

/**
 * Generates a background family of residue curves and the exact separatrix
 * boundary dividing the B-rich and C-rich distillation basins.
 */
export function generateResidueField(): {
  curves: TernaryCoord[][];
  boundary: TernaryCoord[];
  azeotropeBC: TernaryCoord;
} {
  // Saddle point where alphaB*exp(1.85*x_C^2) = alphaC*exp(1.85*x_B^2):
  // ln(0.38/0.34) + 1.85*(1 - 2*x_B) = 0 => x_B ≈ 0.530, x_C ≈ 0.470
  const azeotropeBC: TernaryCoord = {a: 0, b: 0.53, c: 0.47};

  const seeds: TernaryCoord[] = [
    {a: 0.36, b: 0.52, c: 0.12},
    {a: 0.32, b: 0.45, c: 0.23},
    {a: 0.22, b: 0.45, c: 0.33},
    {a: 0.46, b: 0.44, c: 0.1},
    {a: 0.32, b: 0.24, c: 0.44},
    {a: 0.22, b: 0.32, c: 0.46},
    {a: 0.36, b: 0.12, c: 0.52},
    {a: 0.46, b: 0.1, c: 0.44},
  ];

  const curves = seeds.map((s) => {
    const back = integrateResidueCurve(s, -1, 55, 0.09).reverse();
    const fwd = integrateResidueCurve(s, 1, 70, 0.09);
    return [...back.slice(0, -1), ...fwd];
  });

  // Trace the exact separatrix backward from just above M_BC toward A
  const boundary = integrateResidueCurve(
    {a: 0.015, b: 0.522, c: 0.463},
    -1,
    100,
    0.07
  ).reverse();
  boundary.push(azeotropeBC);

  return {curves, boundary, azeotropeBC};
}
