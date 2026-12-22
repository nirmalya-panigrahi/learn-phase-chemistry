import {computeLeverRule} from './convexHull';
import {R_KJ, computeBinodalPoints} from './gibbsLandscape';
import type {BinaryMode, LeverResult} from '../types/thermo';

export interface BinaryPoint {
  x: number;
  y: number;
  tBubbleK: number;
  tDewK?: number;
}

export interface BinaryPhaseDiagram {
  mode: BinaryMode;
  pressureBar: number;
  /** Pure A (x = 0) boiling point at current pressure */
  tSatA: number;
  /** Pure B (x = 1) boiling point at current pressure */
  tSatB: number;
  /** Effective Margules interaction energy parameter in kJ/mol */
  omegaEffKJ: number;
  /** Bubble curve sampled across liquid composition x */
  bubbleCurve: BinaryPoint[];
  /** Dew curve sampled across vapor composition y */
  dewCurve: BinaryPoint[];
  /** Azeotrope coordinates (if present) */
  azeotrope: {x: number; tempK: number; type: 'min' | 'max' | 'hetero'} | null;
  /** Hetero-azeotrope three-phase horizontal line */
  heteroLine: {tempK: number; xL1: number; xL2: number; yVap: number} | null;
  /** Plotting temperature bounds */
  tRange: [number, number];
}

export interface BinaryStateProbe {
  region: 'liquid' | 'vapor' | 'vle' | 'll' | 'hetero_three_phase';
  lever: LeverResult;
  xLeft: number;
  xRight: number;
  yVapAtT: number | null;
  xLiqAtT: number | null;
  description: string;
}

interface PureSpec {
  t0K: number; // Normal boiling point at 1 bar
  dhVapKJ: number; // Enthalpy of vaporization in kJ/mol
}

// Asymmetric enthalpies ensure changing P shifts relative volatility & azeotrope x
const PURE_A: PureSpec = {t0K: 356, dhVapKJ: 31.0};
const PURE_B: PureSpec = {t0K: 368, dhVapKJ: 42.5};

/**
 * Clausius-Clapeyron vapor pressure P_sat(T) in bar.
 */
export function saturationPressureBar(spec: PureSpec, tempK: number): number {
  const safeT = Math.max(100, tempK);
  const exponent = -(spec.dhVapKJ / R_KJ) * (1 / safeT - 1 / spec.t0K);
  return Math.exp(Math.max(-25, Math.min(25, exponent)));
}

/**
 * Clausius-Clapeyron boiling temperature T_sat(P) in Kelvin.
 */
export function saturationTempK(spec: PureSpec, pressureBar: number): number {
  const safeP = Math.max(0.05, Math.min(25, pressureBar));
  const invT = 1 / spec.t0K - (R_KJ / spec.dhVapKJ) * Math.log(safeP);
  return 1 / invT;
}

/**
 * Returns Margules interaction energy Omega (kJ/mol) for each binary regime.
 */
export function getBinaryOmega(mode: BinaryMode): number {
  switch (mode) {
    case 'ideal':
      return 0;
    case 'pos_azeo':
      return 4.6;
    case 'neg_azeo':
      return -4.8;
    case 'hetero_azeo':
      return 7.8;
  }
}

/**
 * Activity coefficients gamma_A, gamma_B from a symmetric regular solution:
 * RT ln(gamma_A) = Omega * x_B^2,  RT ln(gamma_B) = Omega * x_A^2
 */
export function activityCoefficients(
  xB: number,
  tempK: number,
  omegaKJ: number
): {gammaA: number; gammaB: number} {
  const x = Math.max(0, Math.min(1, xB));
  const a = omegaKJ / (R_KJ * Math.max(100, tempK));
  return {
    gammaA: Math.exp(a * x * x),
    gammaB: Math.exp(a * (1 - x) * (1 - x)),
  };
}

/**
 * Total bubble-point pressure for liquid mole fraction x_B at temperature T.
 */
export function bubblePressureBar(
  xB: number,
  tempK: number,
  omegaKJ: number
): {pTotal: number; pPartialA: number; pPartialB: number; yB: number} {
  const x = Math.max(0, Math.min(1, xB));
  const {gammaA, gammaB} = activityCoefficients(x, tempK, omegaKJ);
  const pA = (1 - x) * gammaA * saturationPressureBar(PURE_A, tempK);
  const pB = x * gammaB * saturationPressureBar(PURE_B, tempK);
  const pTotal = Math.max(1e-12, pA + pB);
  return {pTotal, pPartialA: pA, pPartialB: pB, yB: pB / pTotal};
}

/**
 * Solves bubble-point temperature T(x_B, P) via bisection.
 */
export function solveBubblePoint(
  xB: number,
  pressureBar: number,
  omegaKJ: number
): {tempK: number; yB: number} {
  const safeP = Math.max(0.05, Math.min(25, pressureBar));
  let lo = 180;
  let hi = 700;

  for (let i = 0; i < 56; i++) {
    const mid = 0.5 * (lo + hi);
    const {pTotal} = bubblePressureBar(xB, mid, omegaKJ);
    if (pTotal < safeP) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const tempK = 0.5 * (lo + hi);
  const {yB} = bubblePressureBar(xB, tempK, omegaKJ);
  return {tempK, yB};
}

/**
 * Generates the complete binary T-x-y phase diagram at pressure P.
 * Detects minimum-boiling azeotropes, maximum-boiling azeotropes,
 * and three-phase hetero-azeotropes automatically.
 */
export function computeBinaryPhaseDiagram(
  mode: BinaryMode,
  pressureBar: number,
  steps = 80
): BinaryPhaseDiagram {
  const safeP = Math.max(0.15, Math.min(10, pressureBar));
  const omegaEffKJ = getBinaryOmega(mode);
  const tSatA = saturationTempK(PURE_A, safeP);
  const tSatB = saturationTempK(PURE_B, safeP);

  const rawBubble: BinaryPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = i / steps;
    const {tempK, yB} = solveBubblePoint(x, safeP, omegaEffKJ);
    rawBubble.push({x, y: yB, tBubbleK: tempK});
  }

  // Locate homo-azeotrope if y - x crosses 0 inside (0, 1)
  let azeotrope: BinaryPhaseDiagram['azeotrope'] = null;
  let heteroLine: BinaryPhaseDiagram['heteroLine'] = null;

  if (mode === 'hetero_azeo') {
    // Find temperature T_het where the binodal liquid compositions L1, L2
    // have total vapor pressure equal to P
    let lo = 220;
    let hi = Math.min(tSatA, tSatB) + 40;
    for (let i = 0; i < 50; i++) {
      const mid = 0.5 * (lo + hi);
      const bin = computeBinodalPoints(mid, omegaEffKJ);
      if (!bin) {
        hi = mid;
        continue;
      }
      const {pTotal} = bubblePressureBar(bin[0], mid, omegaEffKJ);
      if (pTotal < safeP) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const tHet = 0.5 * (lo + hi);
    const bin = computeBinodalPoints(tHet, omegaEffKJ);
    if (bin) {
      const {yB} = bubblePressureBar(bin[0], tHet, omegaEffKJ);
      heteroLine = {
        tempK: tHet,
        xL1: bin[0],
        xL2: bin[1],
        yVap: yB,
      };
      azeotrope = {x: yB, tempK: tHet, type: 'hetero'};
    }
  } else if (mode === 'pos_azeo' || mode === 'neg_azeo') {
    let bestIdx = 1;
    let bestTemp = rawBubble[1].tBubbleK;
    for (let i = 1; i < rawBubble.length - 1; i++) {
      const t = rawBubble[i].tBubbleK;
      if (mode === 'pos_azeo' && t < bestTemp) {
        bestTemp = t;
        bestIdx = i;
      } else if (mode === 'neg_azeo' && t > bestTemp) {
        bestTemp = t;
        bestIdx = i;
      }
    }
    if (bestIdx > 1 && bestIdx < rawBubble.length - 2) {
      azeotrope = {
        x: rawBubble[bestIdx].x,
        tempK: bestTemp,
        type: mode === 'pos_azeo' ? 'min' : 'max',
      };
    }
  }

  // Filter bubble & dew curves for hetero-azeotrope outer branches
  const bubbleCurve = heteroLine
    ? rawBubble.map((pt) => {
        if (pt.x > heteroLine.xL1 && pt.x < heteroLine.xL2) {
          return {x: pt.x, y: heteroLine.yVap, tBubbleK: heteroLine.tempK};
        }
        return pt;
      })
    : rawBubble;

  const dewCurve: BinaryPoint[] = [];
  if (heteroLine) {
    // Left vapor branch: from pure A down to hetero-azeotrope
    for (const pt of rawBubble) {
      if (pt.x <= heteroLine.xL1) {
        dewCurve.push({x: pt.y, y: pt.y, tBubbleK: pt.tBubbleK});
      }
    }
    dewCurve.push({
      x: heteroLine.yVap,
      y: heteroLine.yVap,
      tBubbleK: heteroLine.tempK,
    });
    // Right vapor branch: from hetero-azeotrope up to pure B
    const rightPts: BinaryPoint[] = [];
    for (const pt of rawBubble) {
      if (pt.x >= heteroLine.xL2) {
        rightPts.push({x: pt.y, y: pt.y, tBubbleK: pt.tBubbleK});
      }
    }
    dewCurve.push(...rightPts);
    dewCurve.sort((a, b) => a.x - b.x);
  } else {
    for (const pt of rawBubble) {
      dewCurve.push({x: pt.y, y: pt.y, tBubbleK: pt.tBubbleK});
    }
    dewCurve.sort((a, b) => a.x - b.x);
  }

  let minT = Math.min(tSatA, tSatB);
  let maxT = Math.max(tSatA, tSatB);
  for (const pt of bubbleCurve) {
    if (pt.tBubbleK < minT) minT = pt.tBubbleK;
    if (pt.tBubbleK > maxT) maxT = pt.tBubbleK;
  }
  const lowerPad = mode === 'hetero_azeo' ? 36 : 12;
  const upperPad = 14;

  return {
    mode,
    pressureBar: safeP,
    tSatA,
    tSatB,
    omegaEffKJ,
    bubbleCurve,
    dewCurve,
    azeotrope,
    heteroLine,
    tRange: [minT - lowerPad, maxT + upperPad],
  };
}

/**
 * Helper: finds curve x coordinates where piecewise linear curve crosses tempK.
 */
function findCrossings(
  curve: {x: number; t: number}[],
  tempK: number
): number[] {
  const xs: number[] = [];
  for (let i = 0; i < curve.length - 1; i++) {
    const a = curve[i];
    const b = curve[i + 1];
    const da = a.t - tempK;
    const db = b.t - tempK;
    if (Math.abs(da) < 1e-6) {
      xs.push(a.x);
    } else if (da * db < 0) {
      const frac = -da / (db - da);
      xs.push(a.x + frac * (b.x - a.x));
    }
  }
  // Deduplicate nearby crossings
  xs.sort((u, v) => u - v);
  const unique: number[] = [];
  for (const x of xs) {
    if (unique.length === 0 || Math.abs(x - unique[unique.length - 1]) > 0.015) {
      unique.push(x);
    }
  }
  return unique;
}

/**
 * Probes the phase state and lever-rule split at a given (x0, T) point
 * on the binary T-x diagram.
 */
export function probeBinaryState(
  diagram: BinaryPhaseDiagram,
  x0: number,
  tempK: number
): BinaryStateProbe {
  const safeX = Math.max(0.01, Math.min(0.99, x0));

  // Hetero-azeotrope liquid-liquid immiscibility check below T_het
  if (diagram.heteroLine && tempK < diagram.heteroLine.tempK - 1.2) {
    const bin = computeBinodalPoints(tempK, diagram.omegaEffKJ);
    if (bin && safeX > bin[0] && safeX < bin[1]) {
      const lever = computeLeverRule(safeX, bin[0], bin[1]);
      return {
        region: 'll',
        lever,
        xLeft: bin[0],
        xRight: bin[1],
        yVapAtT: null,
        xLiqAtT: null,
        description: 'Liquid-liquid split (L₁ + L₂)',
      };
    }
  }

  // Exact hetero-azeotrope three-phase invariant line
  if (
    diagram.heteroLine &&
    Math.abs(tempK - diagram.heteroLine.tempK) <= 1.2 &&
    safeX >= diagram.heteroLine.xL1 &&
    safeX <= diagram.heteroLine.xL2
  ) {
    const lever = computeLeverRule(
      safeX,
      diagram.heteroLine.xL1,
      diagram.heteroLine.xL2
    );
    return {
      region: 'hetero_three_phase',
      lever,
      xLeft: diagram.heteroLine.xL1,
      xRight: diagram.heteroLine.xL2,
      yVapAtT: diagram.heteroLine.yVap,
      xLiqAtT: null,
      description: 'Three-phase invariant (L₁ + L₂ + V, F = 0)',
    };
  }

  // Collect all bubble + dew crossings at tempK
  const bubbleCross = findCrossings(
    diagram.bubbleCurve.map((p) => ({x: p.x, t: p.tBubbleK})),
    tempK
  );
  const dewCross = findCrossings(
    diagram.dewCurve.map((p) => ({x: p.x, t: p.tBubbleK})),
    tempK
  );

  const candidates: {x: number; kind: 'L' | 'V'}[] = [
    ...bubbleCross.map((x) => ({x, kind: 'L' as const})),
    ...dewCross.map((x) => ({x, kind: 'V' as const})),
  ].sort((a, b) => a.x - b.x);

  // Interpolate local bubble & dew temperatures at safeX
  const bubbleAtX = solveBubblePoint(safeX, diagram.pressureBar, diagram.omegaEffKJ);
  const tB =
    diagram.heteroLine &&
    safeX > diagram.heteroLine.xL1 &&
    safeX < diagram.heteroLine.xL2
      ? diagram.heteroLine.tempK
      : bubbleAtX.tempK;

  // Approximate dew temperature at safeX by linear interpolation on dewCurve
  let tD = tB;
  for (let i = 0; i < diagram.dewCurve.length - 1; i++) {
    const a = diagram.dewCurve[i];
    const b = diagram.dewCurve[i + 1];
    if (safeX >= a.x && safeX <= b.x) {
      const span = b.x - a.x;
      tD =
        span > 1e-8
          ? a.tBubbleK + ((safeX - a.x) / span) * (b.tBubbleK - a.tBubbleK)
          : a.tBubbleK;
      break;
    }
  }

  if (tempK < Math.min(tB, tD) - 0.5) {
    return {
      region: 'liquid',
      lever: {inTwoPhase: false, xLeft: safeX, xRight: safeX, fLeft: 1, fRight: 0},
      xLeft: safeX,
      xRight: safeX,
      yVapAtT: null,
      xLiqAtT: safeX,
      description: 'Subcooled homogeneous liquid (L)',
    };
  }

  if (tempK > Math.max(tB, tD) + 0.5) {
    return {
      region: 'vapor',
      lever: {inTwoPhase: false, xLeft: safeX, xRight: safeX, fLeft: 0, fRight: 1},
      xLeft: safeX,
      xRight: safeX,
      yVapAtT: safeX,
      xLiqAtT: null,
      description: 'Superheated homogeneous vapor (V)',
    };
  }

  // Inside VLE lens: find bracketing L and V crossings around safeX
  let left = candidates[0] ?? {x: Math.max(0, safeX - 0.1), kind: 'L' as const};
  let right = candidates[candidates.length - 1] ?? {
    x: Math.min(1, safeX + 0.1),
    kind: 'V' as const,
  };
  for (let i = 0; i < candidates.length - 1; i++) {
    if (candidates[i].x <= safeX && candidates[i + 1].x >= safeX) {
      left = candidates[i];
      right = candidates[i + 1];
      break;
    }
  }

  const lever = computeLeverRule(safeX, left.x, right.x);
  return {
    region: 'vle',
    lever,
    xLeft: left.x,
    xRight: right.x,
    xLiqAtT: left.kind === 'L' ? left.x : right.x,
    yVapAtT: left.kind === 'V' ? left.x : right.x,
    description: 'Vapor-liquid coexistence (L + V)',
  };
}
