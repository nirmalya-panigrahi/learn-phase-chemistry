import type {PurePhaseMode} from '../types/thermo';

export const R_J = 8.314462618;

export interface PureSubstanceParams {
  label: string;
  tTripleK: number;
  pTripleBar: number;
  tCritK: number;
  pCritBar: number;
  /** Molar enthalpy of fusion (kJ/mol) */
  dHfusKJ: number;
  /** Molar enthalpy of vaporization (kJ/mol) */
  dHvapKJ: number;
  /** Molar volume change on fusion (cm³/mol); negative for water ice */
  dVfusCm3: number;
  /** Molar entropies at T_triple (J/(mol·K)) */
  sSolid: number;
  sLiquid: number;
  sGas: number;
  /** Molar volumes for mu(T,P) pressure shift illustration (cm³/mol) */
  vSolid: number;
  vLiquid: number;
}

export const PURE_SUBSTANCES: Record<PurePhaseMode, PureSubstanceParams> = {
  normal: {
    label: 'Normal Substance (e.g., Benzene / Argon)',
    tTripleK: 278.7,
    pTripleBar: 0.048,
    tCritK: 562.0,
    pCritBar: 48.9,
    dHfusKJ: 9.9,
    dHvapKJ: 30.8,
    dVfusCm3: 10.6,
    sSolid: 90,
    sLiquid: 125.5,
    sGas: 226,
    vSolid: 78.8,
    vLiquid: 89.4,
  },
  water_anomaly: {
    label: 'Water-Type Anomaly (ΔfusV < 0)',
    tTripleK: 273.16,
    pTripleBar: 0.00612,
    tCritK: 647.1,
    pCritBar: 220.6,
    dHfusKJ: 6.01,
    dHvapKJ: 40.65,
    dVfusCm3: -1.63,
    sSolid: 41.3,
    sLiquid: 63.3,
    sGas: 188.7,
    vSolid: 19.65,
    vLiquid: 18.02,
  },
};

export interface PurePhaseCrossings {
  tMeltK: number;
  tBoilK: number;
  /** dp/dT along solid-liquid line in bar/K */
  clapeyronSlopeBarPerK: number;
  /** dp/dT along liquid-vapor line at T_boil in bar/K */
  ccSlopeBarPerK: number;
  stablePhase: 'Solid' | 'Liquid' | 'Gas' | 'Supercritical';
  sublimationOnly: boolean;
}

export interface MuCurveSample {
  tempK: number;
  muSolid: number;
  muLiquid: number;
  muGas: number;
}

/**
 * Computes melting temperature along the exact Clapeyron line (constant dH_fus, dV_fus).
 * Clamped smoothly for diagram stability.
 */
export function computeMeltingTempK(
  params: PureSubstanceParams,
  pressureBar: number
): number {
  const safeP = Math.max(1e-4, pressureBar);
  const dH_J = params.dHfusKJ * 1000;
  const dV_m3 = params.dVfusCm3 * 1e-6;
  const dPdT_Pa = dH_J / (params.tTripleK * dV_m3); // Pa/K
  const dP_Pa = (safeP - params.pTripleBar) * 1e5;
  const dT = dP_Pa / dPdT_Pa;
  return Math.max(180, Math.min(params.tCritK, params.tTripleK + dT));
}

/**
 * Computes vapor pressure via Clausius-Clapeyron anchored at the triple point.
 */
export function computeVaporPressureBar(
  params: PureSubstanceParams,
  tempK: number,
  branch: 'lv' | 'sv'
): number {
  const safeT = Math.max(150, tempK);
  const dH_J =
    branch === 'lv'
      ? params.dHvapKJ * 1000
      : (params.dHfusKJ + params.dHvapKJ) * 1000;
  const exponent = -(dH_J / R_J) * (1 / safeT - 1 / params.tTripleK);
  return params.pTripleBar * Math.exp(Math.max(-30, Math.min(30, exponent)));
}

/**
 * Computes boiling temperature at pressure P via Clausius-Clapeyron.
 */
export function computeBoilingTempK(
  params: PureSubstanceParams,
  pressureBar: number
): number {
  const safeP = Math.max(1e-4, pressureBar);
  const dH_J = (safeP < params.pTripleBar ? params.dHfusKJ + params.dHvapKJ : params.dHvapKJ) * 1000;
  const invT = 1 / params.tTripleK - (R_J / dH_J) * Math.log(safeP / params.pTripleBar);
  if (!Number.isFinite(invT) || invT <= 0) return params.tCritK;
  return Math.max(150, Math.min(params.tCritK + 60, 1 / invT));
}

/**
 * Evaluates stable phase and Clapeyron slopes at any (T, P).
 */
export function analyzePurePhaseState(
  mode: PurePhaseMode,
  tempK: number,
  pressureBar: number
): PurePhaseCrossings {
  const params = PURE_SUBSTANCES[mode];
  const safeP = Math.max(1e-4, pressureBar);
  const safeT = Math.max(150, tempK);

  const tMeltK = computeMeltingTempK(params, safeP);
  const tBoilK = computeBoilingTempK(params, safeP);
  const sublimationOnly = safeP < params.pTripleBar;

  const dHfusJ = params.dHfusKJ * 1000;
  const dVfusM3 = params.dVfusCm3 * 1e-6;
  const clapeyronSlopeBarPerK = dHfusJ / (params.tTripleK * dVfusM3 * 1e5);

  const dHvapJ = params.dHvapKJ * 1000;
  const ccSlopeBarPerK = (safeP * dHvapJ) / (R_J * tBoilK * tBoilK);

  let stablePhase: PurePhaseCrossings['stablePhase'];
  if (safeT >= params.tCritK && safeP >= params.pCritBar) {
    stablePhase = 'Supercritical';
  } else if (sublimationOnly) {
    stablePhase = safeT < tBoilK ? 'Solid' : 'Gas';
  } else if (safeT < tMeltK) {
    stablePhase = 'Solid';
  } else if (safeT < tBoilK) {
    stablePhase = 'Liquid';
  } else {
    stablePhase = 'Gas';
  }

  return {
    tMeltK,
    tBoilK,
    clapeyronSlopeBarPerK,
    ccSlopeBarPerK,
    stablePhase,
    sublimationOnly,
  };
}

/**
 * Generates chemical potential curves mu_s(T), mu_l(T), mu_g(T) in kJ/mol
 * at fixed pressure P, displaying the slope hierarchy S_g >> S_l > S_s and
 * the strong pressure response of mu_g = RT ln(P/P_ref).
 */
export function generateMuVsTempCurves(
  mode: PurePhaseMode,
  pressureBar: number,
  tMin = 200,
  tMax = 520,
  steps = 72
): {samples: MuCurveSample[]; tMeltShownK: number; tBoilShownK: number; yRange: [number, number]} {
  const params = PURE_SUBSTANCES[mode];
  const safeP = Math.max(0.01, pressureBar);
  const lnP = Math.log(safeP / 1.0);

  // Reference: mu_s = mu_l = 0 at T_m(1 bar), mu_l = mu_g at T_b(1 bar)
  const tRefM = params.tTripleK;
  const tRefB = computeBoilingTempK(params, 1.0);

  // Amplify solid-liquid dV visually by modest display scale when showing pressure shift,
  // while keeping exact thermodynamic signs & ordering (-S_s > -S_l >> -S_g).
  const shiftS = (params.vSolid * 1e-6 * (safeP - 1.0) * 1e5) / 1000;
  const shiftL = (params.vLiquid * 1e-6 * (safeP - 1.0) * 1e5) / 1000;

  // At T_refB (1 bar), mu_l(T_refB) = -sL*(T_refB - tRefM)/1000
  const muAtRefB = -(params.sLiquid - params.sSolid) * (tRefB - tRefM) / 1000;
  const sL_rel = (params.sLiquid - params.sSolid) / 1000; // kJ/(mol K)
  const sG_rel = (params.sGas - params.sSolid) / 1000;

  const samples: MuCurveSample[] = [];
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i <= steps; i++) {
    const t = tMin + ((tMax - tMin) * i) / steps;
    const muSolid = shiftS;
    const muLiquid = -sL_rel * (t - tRefM) + shiftL;
    const muGas =
      muAtRefB - sG_rel * (t - tRefB) + (R_J * t * lnP) / 1000;

    samples.push({tempK: t, muSolid, muLiquid, muGas});
    if (muSolid < minY) minY = muSolid;
    if (muSolid > maxY) maxY = muSolid;
    if (muLiquid < minY) minY = muLiquid;
    if (muLiquid > maxY) maxY = muLiquid;
    if (muGas > -40 && muGas < 30) {
      if (muGas < minY) minY = muGas;
      if (muGas > maxY) maxY = muGas;
    }
  }

  // Exact crossings of plotted lines
  const tMeltShownK = tRefM + (shiftL - shiftS) / Math.max(1e-6, sL_rel);
  const tBoilShownK = computeBoilingTempK(params, safeP);

  return {
    samples,
    tMeltShownK,
    tBoilShownK,
    yRange: [Math.max(-28, minY - 2), Math.min(20, maxY + 2)],
  };
}
