import {R_KJ} from './gibbsLandscape';

export interface SchroderCurve {
  branchA: {xB: number; tempK: number}[];
  branchB: {xB: number; tempK: number}[];
  eutecticX: number;
  eutecticT: number;
}

/**
 * Computes the ideal Schroder-van Laar liquidus curves for a binary system:
 *   ln(x_A) = -(Delta_fus H_A / R) * (1/T - 1/T_mA)
 *   ln(x_B) = -(Delta_fus H_B / R) * (1/T - 1/T_mB)
 * Solves exact eutectic intersection (x_E, T_E) via bisection.
 */
export function computeSchroderVanLaar(
  tmA: number,
  dhFusAKJ: number,
  tmB: number,
  dhFusBKJ: number,
  steps = 60
): SchroderCurve {
  const safeTmA = Math.max(100, tmA);
  const safeTmB = Math.max(100, tmB);
  const safeH_A = Math.max(1, dhFusAKJ);
  const safeH_B = Math.max(1, dhFusBKJ);

  const xA_of_T = (t: number) =>
    Math.min(1, Math.exp(-(safeH_A / R_KJ) * (1 / t - 1 / safeTmA)));
  const xB_of_T = (t: number) =>
    Math.min(1, Math.exp(-(safeH_B / R_KJ) * (1 / t - 1 / safeTmB)));

  // Bisect for x_A(T_E) + x_B(T_E) = 1
  let lo = 100;
  let hi = Math.min(safeTmA, safeTmB);
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (lo + hi);
    if (xA_of_T(mid) + xB_of_T(mid) < 1) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const eutecticT = 0.5 * (lo + hi);
  const eutecticX = 1 - xA_of_T(eutecticT); // mole fraction of B

  const branchA: {xB: number; tempK: number}[] = [];
  for (let i = 0; i <= steps; i++) {
    const xB = (eutecticX * i) / steps;
    const xA = Math.max(1e-6, 1 - xB);
    const invT = 1 / safeTmA - (R_KJ / safeH_A) * Math.log(xA);
    branchA.push({xB, tempK: 1 / invT});
  }

  const branchB: {xB: number; tempK: number}[] = [];
  for (let i = 0; i <= steps; i++) {
    const xB = eutecticX + ((1 - eutecticX) * i) / steps;
    const invT = 1 / safeTmB - (R_KJ / safeH_B) * Math.log(Math.max(1e-6, xB));
    branchB.push({xB, tempK: 1 / invT});
  }

  return {branchA, branchB, eutecticX, eutecticT};
}

export interface TammannPoint {
  xB: number;
  arrestSec: number;
}

/**
 * Generates an idealized Tammann thermal-arrest triangle peaking at xApex
 * and dropping linearly to zero at solubility limits [xLeft, xRight].
 */
export function computeTammannTriangle(
  xLeft: number,
  xApex: number,
  xRight: number,
  maxArrestSec = 40
): TammannPoint[] {
  const safeL = Math.max(0, Math.min(xApex, xLeft));
  const safeR = Math.min(1, Math.max(xApex, xRight));
  return [
    {xB: 0, arrestSec: 0},
    {xB: safeL, arrestSec: 0},
    {xB: xApex, arrestSec: maxArrestSec},
    {xB: safeR, arrestSec: 0},
    {xB: 1, arrestSec: 0},
  ];
}

export function evaluateTammannArrest(
  xB: number,
  xLeft: number,
  xApex: number,
  xRight: number,
  maxArrestSec = 40
): number {
  if (xB <= xLeft || xB >= xRight) return 0;
  if (xB <= xApex) {
    const span = Math.max(1e-6, xApex - xLeft);
    return maxArrestSec * ((xB - xLeft) / span);
  }
  const span = Math.max(1e-6, xRight - xApex);
  return maxArrestSec * ((xRight - xB) / span);
}
