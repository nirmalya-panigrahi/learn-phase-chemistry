import {
  buildTangentLine,
  computeLeverRule,
  computeLowerConvexHull,
  type HullVertex,
  type TangentLine,
} from './convexHull';
import type {LeverResult} from '../types/thermo';

/** Universal gas constant in kJ / (mol * K) */
export const R_KJ = 0.008314462618;

export interface GibbsCurveSample {
  x: number;
  g: number;
  dg: number;
  d2g: number;
  hullG: number;
  isUnstable: boolean;
  isMetastable: boolean;
}

export interface GibbsLandscapeAnalysis {
  samples: GibbsCurveSample[];
  hull: HullVertex[];
  criticalTempK: number;
  isPhaseSeparated: boolean;
  /** Binodal (common tangent) equilibrium mole fractions, null if single-phase */
  binodal: [number, number] | null;
  /** Spinodal (inflection) mole fractions where d²G/dx² = 0, null if none */
  spinodal: [number, number] | null;
  /** Active common tangent line when phase-separated */
  commonTangent: TangentLine | null;
  /** Single-point tangent line at bulk composition x0 */
  localTangent: TangentLine;
  /** Stability classification at x0 */
  stabilityAtX0: 'stable' | 'metastable' | 'unstable';
  /** Lever rule split at x0 */
  lever: LeverResult;
  /** Driving force ΔG_mix(x0) - G_hull(x0) >= 0 */
  drivingForceKJ: number;
  /** Min and max y bounds for plotting */
  yRange: [number, number];
}

export interface DomePoint {
  tempK: number;
  xLeft: number;
  xRight: number;
}

/**
 * Safely computes x * ln(x) with limit 0 as x -> 0+.
 */
function xLnX(x: number): number {
  if (x <= 0) return 0;
  return x * Math.log(x);
}

/**
 * Regular solution molar Gibbs free energy (kJ/mol):
 * G(x) = x * asymmetry + Omega * x(1-x) + R * T * [x ln(x) + (1-x) ln(1-x)]
 */
export function regularSolutionG(
  x: number,
  tempK: number,
  omegaKJ: number,
  asymmetryKJ = 0
): number {
  const xc = Math.max(0, Math.min(1, x));
  const safeT = Math.max(1, tempK);
  const entropyTerm = R_KJ * safeT * (xLnX(xc) + xLnX(1 - xc));
  return xc * asymmetryKJ + omegaKJ * xc * (1 - xc) + entropyTerm;
}

/**
 * First derivative dG/dx (chemical potential difference mu_B - mu_A).
 */
export function regularSolutionDG(
  x: number,
  tempK: number,
  omegaKJ: number,
  asymmetryKJ = 0
): number {
  const eps = 1e-6;
  const xc = Math.max(eps, Math.min(1 - eps, x));
  const safeT = Math.max(1, tempK);
  return (
    asymmetryKJ +
    omegaKJ * (1 - 2 * xc) +
    R_KJ * safeT * Math.log(xc / (1 - xc))
  );
}

/**
 * Second derivative d²G/dx² (thermodynamic stability curvature).
 */
export function regularSolutionD2G(
  x: number,
  tempK: number,
  omegaKJ: number
): number {
  const eps = 1e-6;
  const xc = Math.max(eps, Math.min(1 - eps, x));
  const safeT = Math.max(1, tempK);
  return -2 * omegaKJ + (R_KJ * safeT) / (xc * (1 - xc));
}

/**
 * Upper critical solution temperature T_c = Omega / (2R) for Omega > 0.
 */
export function computeCriticalTemperature(omegaKJ: number): number {
  if (omegaKJ <= 0) return 0;
  return omegaKJ / (2 * R_KJ);
}

/**
 * Analytical spinodal points where d²G/dx² = 0:
 * x(1 - x) = RT / (2 * Omega)
 */
export function computeSpinodalPoints(
  tempK: number,
  omegaKJ: number
): [number, number] | null {
  if (omegaKJ <= 0 || tempK <= 0) return null;
  const disc = 1 - (2 * R_KJ * tempK) / omegaKJ;
  if (disc <= 1e-9) return null;
  const root = Math.sqrt(disc);
  return [0.5 * (1 - root), 0.5 * (1 + root)];
}

/**
 * Solves exact binodal points for a symmetric regular solution using
 * bisection on dG/dx = 0 in (0, x_s1). Asymmetry tilts G(x) linearly
 * without changing binodal compositions!
 */
export function computeBinodalPoints(
  tempK: number,
  omegaKJ: number
): [number, number] | null {
  const spin = computeSpinodalPoints(tempK, omegaKJ);
  if (!spin) return null;

  let lo = 1e-6;
  let hi = spin[0] - 1e-6;
  if (hi <= lo) return null;

  // For symmetric G_mix, binodal satisfies Omega*(1 - 2x) + RT*ln(x/(1-x)) = 0
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (lo + hi);
    const val = regularSolutionDG(mid, tempK, omegaKJ, 0);
    if (val < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const xLeft = 0.5 * (lo + hi);
  return [xLeft, 1 - xLeft];
}

/**
 * Computes full Gibbs energy landscape analysis, lower convex hull,
 * spinodal/binodal boundaries, chemical potential intercepts, and stability at x0.
 */
export function analyzeGibbsLandscape(
  tempK: number,
  omegaKJ: number,
  asymmetryKJ: number,
  x0: number,
  steps = 200
): GibbsLandscapeAnalysis {
  const safeT = Math.max(50, tempK);
  const safeX0 = Math.max(0.01, Math.min(0.99, x0));
  const criticalTempK = computeCriticalTemperature(omegaKJ);
  const binodal = computeBinodalPoints(safeT, omegaKJ);
  const spinodal = computeSpinodalPoints(safeT, omegaKJ);
  const isPhaseSeparated = binodal !== null;

  const rawPoints: HullVertex[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = i / steps;
    rawPoints.push({
      x,
      y: regularSolutionG(x, safeT, omegaKJ, asymmetryKJ),
    });
  }

  const hull = computeLowerConvexHull(rawPoints);

  let commonTangent: TangentLine | null = null;
  if (binodal) {
    const [b1, b2] = binodal;
    commonTangent = buildTangentLine(
      b1,
      regularSolutionG(b1, safeT, omegaKJ, asymmetryKJ),
      b2,
      regularSolutionG(b2, safeT, omegaKJ, asymmetryKJ)
    );
  }

  const samples: GibbsCurveSample[] = rawPoints.map((pt) => {
    const x = pt.x;
    const g = pt.y;
    const dg = regularSolutionDG(x, safeT, omegaKJ, asymmetryKJ);
    const d2g = regularSolutionD2G(x, safeT, omegaKJ);

    let hullG = g;
    let isUnstable = false;
    let isMetastable = false;

    if (commonTangent && binodal && spinodal) {
      if (x >= binodal[0] && x <= binodal[1]) {
        hullG = commonTangent.muA + commonTangent.slope * x;
        if (x > spinodal[0] && x < spinodal[1]) {
          isUnstable = true;
        } else {
          isMetastable = true;
        }
      }
    }

    return {x, g, dg, d2g, hullG, isUnstable, isMetastable};
  });

  const gAtX0 = regularSolutionG(safeX0, safeT, omegaKJ, asymmetryKJ);
  const dgAtX0 = regularSolutionDG(safeX0, safeT, omegaKJ, asymmetryKJ);
  const localTangent = buildTangentLine(
    safeX0,
    gAtX0,
    safeX0 + 0.01,
    gAtX0 + dgAtX0 * 0.01
  );

  let stabilityAtX0: 'stable' | 'metastable' | 'unstable' = 'stable';
  let drivingForceKJ = 0;
  let lever: LeverResult = {
    inTwoPhase: false,
    xLeft: 0,
    xRight: 1,
    fLeft: 1 - safeX0,
    fRight: safeX0,
  };

  if (binodal && spinodal && commonTangent) {
    if (safeX0 > spinodal[0] && safeX0 < spinodal[1]) {
      stabilityAtX0 = 'unstable';
    } else if (safeX0 > binodal[0] && safeX0 < binodal[1]) {
      stabilityAtX0 = 'metastable';
    }
    lever = computeLeverRule(safeX0, binodal[0], binodal[1]);
    if (lever.inTwoPhase) {
      const hullAtX0 = commonTangent.muA + commonTangent.slope * safeX0;
      drivingForceKJ = Math.max(0, gAtX0 - hullAtX0);
    }
  }

  let minY = Infinity;
  let maxY = -Infinity;
  for (const s of samples) {
    if (s.g < minY) minY = s.g;
    if (s.g > maxY) maxY = s.g;
  }
  if (commonTangent) {
    minY = Math.min(minY, commonTangent.muA, commonTangent.muB);
    maxY = Math.max(maxY, commonTangent.muA, commonTangent.muB);
  }
  const pad = Math.max(0.4, (maxY - minY) * 0.16);

  return {
    samples,
    hull,
    criticalTempK,
    isPhaseSeparated,
    binodal,
    spinodal,
    commonTangent,
    localTangent,
    stabilityAtX0,
    lever,
    drivingForceKJ,
    yRange: [minY - pad, maxY + pad],
  };
}

/**
 * Generates T-x binodal and spinodal dome curves for the regular solution projection.
 */
export function generateMiscibilityDome(
  omegaKJ: number,
  minTempK = 220,
  maxTempK = 780,
  steps = 70
): {binodal: DomePoint[]; spinodal: DomePoint[]; tc: number} {
  const tc = computeCriticalTemperature(omegaKJ);
  if (tc <= minTempK) {
    return {binodal: [], spinodal: [], tc};
  }

  const upper = Math.min(tc - 0.1, maxTempK);
  const binodal: DomePoint[] = [];
  const spinodal: DomePoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = minTempK + ((upper - minTempK) * i) / steps;
    const b = computeBinodalPoints(t, omegaKJ);
    const s = computeSpinodalPoints(t, omegaKJ);
    if (b) binodal.push({tempK: t, xLeft: b[0], xRight: b[1]});
    if (s) spinodal.push({tempK: t, xLeft: s[0], xRight: s[1]});
  }

  if (tc <= maxTempK + 20) {
    binodal.push({tempK: tc, xLeft: 0.5, xRight: 0.5});
    spinodal.push({tempK: tc, xLeft: 0.5, xRight: 0.5});
  }

  return {binodal, spinodal, tc};
}
