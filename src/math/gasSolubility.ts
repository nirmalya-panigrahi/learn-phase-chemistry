export type GasId = 'CO2' | 'O2' | 'N2';

export interface GasHenryParams {
  id: GasId;
  formula: string;
  name: string;
  /** k_H° in mol / (kg·bar) at T_ref = 298.15 K (NIST Chemistry WebBook / Sander) */
  kHRef: number;
  /** d(ln k_H) / d(1/T) in K (= -Delta_sol H / R) */
  dLnHdInvT: number;
  /** Critical temperature K (for supercritical context) */
  tCritK: number;
  /** Critical pressure bar */
  pCritBar: number;
  color: string;
}

export const GAS_HENRY_DATA: Record<GasId, GasHenryParams> = {
  CO2: {
    id: 'CO2',
    formula: 'CO₂',
    name: 'Carbon dioxide',
    kHRef: 0.034,
    dLnHdInvT: 2400,
    tCritK: 304.13,
    pCritBar: 73.77,
    color: '#1D4ED8',
  },
  O2: {
    id: 'O2',
    formula: 'O₂',
    name: 'Oxygen',
    kHRef: 0.0013,
    dLnHdInvT: 1500,
    tCritK: 154.58,
    pCritBar: 50.43,
    color: '#0F766E',
  },
  N2: {
    id: 'N2',
    formula: 'N₂',
    name: 'Nitrogen',
    kHRef: 0.00065,
    dLnHdInvT: 1300,
    tCritK: 126.19,
    pCritBar: 33.96,
    color: '#475569',
  },
};

export interface GasSolubilityPoint {
  tempK: number;
  kH: number; // mol / (kg·bar)
  molality: number; // mol / kg at chosen pressure
}

const T_REF = 298.15;

export function henryConstantAtT(gas: GasHenryParams, tempK: number): number {
  const safeT = Math.max(273.15, Math.min(373.15, tempK));
  return gas.kHRef * Math.exp(gas.dLnHdInvT * (1 / safeT - 1 / T_REF));
}

export function gasSolubilityMolality(
  gasId: GasId,
  tempK: number,
  partialPressureBar: number
): number {
  if (!Number.isFinite(tempK) || !Number.isFinite(partialPressureBar)) return 0;
  const gas = GAS_HENRY_DATA[gasId];
  const safeP = Math.max(0, partialPressureBar);
  return henryConstantAtT(gas, tempK) * safeP;
}

export function generateGasSolubilityCurve(
  gasId: GasId,
  partialPressureBar: number,
  steps = 40
): GasSolubilityPoint[] {
  const gas = GAS_HENRY_DATA[gasId];
  const safeP = Math.max(0, partialPressureBar);
  const pts: GasSolubilityPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const tempK = 273.15 + (100 * i) / steps;
    const kH = henryConstantAtT(gas, tempK);
    pts.push({tempK, kH, molality: kH * safeP});
  }
  return pts;
}
