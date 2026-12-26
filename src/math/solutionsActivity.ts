export const R_KJ = 0.008314462618;

export interface SolutionActivitySample {
  x1: number;
  p1Ideal: number;
  p2Ideal: number;
  pTotIdeal: number;
  p1Real: number;
  p2Real: number;
  pTotReal: number;
  p1Henry: number;
  gamma1R: number;
  gamma1H: number;
  gExcessKJ: number;
  gMixIdealKJ: number;
  gMixRealKJ: number;
}

export interface SolutionActivityAnalysis {
  samples: SolutionActivitySample[];
  p1Star: number;
  p2Star: number;
  kHenry1: number;
  gamma1InfR: number;
  standardStateShiftKJ: number;
  maxP: number;
}

/**
 * Models a binary liquid mixture obeying a symmetric regular solution to
 * contrast Raoult's law, Henry's law, real partial pressures, and excess Gibbs energy.
 */
export function computeSolutionActivity(
  tempK: number,
  omegaKJ: number,
  p1Star = 1.0,
  p2Star = 0.6,
  steps = 80
): SolutionActivityAnalysis {
  const safeT = Math.max(200, tempK);
  const omegaRT = omegaKJ / (R_KJ * safeT);
  const gamma1InfR = Math.exp(Math.max(-5, Math.min(5, omegaRT)));
  const kHenry1 = gamma1InfR * p1Star;
  const standardStateShiftKJ = R_KJ * safeT * Math.log(gamma1InfR);

  const samples: SolutionActivitySample[] = [];
  let maxP = Math.max(p1Star, p2Star) * 1.15;

  for (let i = 0; i <= steps; i++) {
    const x1 = i / steps;
    const x2 = 1 - x1;
    const gamma1R = Math.exp(omegaRT * x2 * x2);
    const gamma2R = Math.exp(omegaRT * x1 * x1);
    const gamma1H = gamma1R / gamma1InfR;

    const p1Ideal = x1 * p1Star;
    const p2Ideal = x2 * p2Star;
    const pTotIdeal = p1Ideal + p2Ideal;

    const p1Real = x1 * gamma1R * p1Star;
    const p2Real = x2 * gamma2R * p2Star;
    const pTotReal = p1Real + p2Real;
    const p1Henry = x1 * kHenry1;

    const entropy =
      (x1 > 1e-9 ? x1 * Math.log(x1) : 0) +
      (x2 > 1e-9 ? x2 * Math.log(x2) : 0);
    const gMixIdealKJ = R_KJ * safeT * entropy;
    const gExcessKJ = omegaKJ * x1 * x2;
    const gMixRealKJ = gMixIdealKJ + gExcessKJ;

    if (pTotReal > maxP) maxP = pTotReal * 1.08;

    samples.push({
      x1,
      p1Ideal,
      p2Ideal,
      pTotIdeal,
      p1Real,
      p2Real,
      pTotReal,
      p1Henry,
      gamma1R,
      gamma1H,
      gExcessKJ,
      gMixIdealKJ,
      gMixRealKJ,
    });
  }

  return {
    samples,
    p1Star,
    p2Star,
    kHenry1,
    gamma1InfR,
    standardStateShiftKJ,
    maxP,
  };
}

export interface ColligativeSnapshot {
  deltaTfK: number;
  deltaTbK: number;
  osmoticBar: number;
  solventActivity: number;
  muDropKJ: number;
}

/**
 * Evaluates dilute aqueous colligative shifts from solvent chemical potential lowering.
 * Uses water constants Kf = 1.86 K·kg/mol, Kb = 0.512 K·kg/mol.
 */
export function computeColligativeShifts(
  molality: number,
  vantHoffI: number,
  tempK: number
): ColligativeSnapshot {
  const safeM = Math.max(0, Math.min(2.0, molality));
  const safeI = Math.max(0.2, Math.min(4, vantHoffI));
  const safeT = Math.max(273.15, tempK);
  const effM = safeI * safeM;

  const molesWaterPerKg = 1000 / 18.015;
  const xSolvent = molesWaterPerKg / (molesWaterPerKg + effM);
  const muDropKJ = -R_KJ * safeT * Math.log(xSolvent);

  return {
    deltaTfK: 1.86 * effM,
    deltaTbK: 0.512 * effM,
    osmoticBar: effM * 0.08314462618 * safeT,
    solventActivity: xSolvent,
    muDropKJ,
  };
}

/**
 * van 't Hoff factor for dissociation: A -> nu particles with degree alpha in [0, 1].
 *   i = 1 + (nu - 1) * alpha
 */
export function vantHoffDissociation(nu: number, alpha: number): number {
  const safeNu = Math.max(1, nu);
  const safeA = Math.max(0, Math.min(1, alpha));
  return 1 + (safeNu - 1) * safeA;
}

/**
 * van 't Hoff factor for association: n A -> A_n with degree alpha in [0, 1].
 *   i = 1 - (1 - 1/n) * alpha
 */
export function vantHoffAssociation(n: number, alpha: number): number {
  const safeN = Math.max(2, n);
  const safeA = Math.max(0, Math.min(1, alpha));
  return 1 - (1 - 1 / safeN) * safeA;
}

/**
 * Apparent molar mass M_obs (g/mol) from freezing-point depression:
 *   M_obs = (Kf * soluteMassG * 1000) / (solventMassG * deltaTfK)
 */
export function apparentMolarMassFromTf(
  kf: number,
  soluteMassG: number,
  solventMassG: number,
  deltaTfK: number
): number {
  if (
    !Number.isFinite(kf) ||
    !Number.isFinite(soluteMassG) ||
    !Number.isFinite(solventMassG) ||
    !Number.isFinite(deltaTfK) ||
    solventMassG <= 0 ||
    deltaTfK <= 1e-6
  ) {
    return NaN;
  }
  return (kf * soluteMassG * 1000) / (solventMassG * deltaTfK);
}
