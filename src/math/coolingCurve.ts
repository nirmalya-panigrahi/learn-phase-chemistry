import {evaluateTammannArrest} from './schroderVanLaar';
import type {SolidLiquidMapRow} from './solidLiquid';

export interface CoolingCurvePoint {
  timeSec: number;
  tempK: number;
  stage: 'liquid' | 'primary' | 'arrest' | 'solid';
}

export interface CoolingCurveResult {
  points: CoolingCurvePoint[];
  tLiquidusK: number | null;
  tInvariantK: number;
  arrestDurationSec: number;
  primaryLabel: string;
}

/**
 * Generates an idealized constant-heat-loss cooling curve T(t) directly
 * coupled to the convex-hull T-x phase diagram rows and Tammann arrest time.
 */
export function computeCoolingCurve(
  rows: SolidLiquidMapRow[],
  xB: number,
  tMinK: number,
  tMaxK: number,
  tInvariantK: number,
  tammannLeft: number,
  tammannApex: number,
  tammannRight: number,
  maxArrestSec = 40
): CoolingCurveResult {
  const safeX = Math.max(0.01, Math.min(0.99, xB));
  const sorted = [...rows].sort((a, b) => b.tempK - a.tempK);

  // Locate highest temperature where xB leaves the pure single liquid phase
  let tLiquidusK: number | null = null;
  let primaryLabel = 'Primary solid';
  for (const row of sorted) {
    const seg = row.segments.find((s) => safeX >= s.xStart - 1e-6 && safeX <= s.xEnd + 1e-6);
    if (!seg) continue;
    const isPureLiquid = seg.kind === 'single' && seg.phases[0] === 'L';
    if (!isPureLiquid) {
      tLiquidusK = row.tempK;
      if (seg.kind === 'two') {
        const solidPhase = seg.phases.find((p) => p !== 'L');
        primaryLabel =
          solidPhase === 'alpha'
            ? 'Primary α'
            : solidPhase === 'beta'
              ? 'Primary β'
              : solidPhase === 'gamma'
                ? 'Primary AB'
                : 'Primary solid';
      }
      break;
    }
  }

  const arrestDurationSec = evaluateTammannArrest(
    safeX,
    tammannLeft,
    tammannApex,
    tammannRight,
    maxArrestSec
  );

  // Cooling rates (K/s): faster in single-phase, slower during latent-heat release
  const rateLiquid = 10.0;
  const ratePrimary = 4.5;
  const rateSolid = 8.5;

  const points: CoolingCurvePoint[] = [];
  let t = 0;
  let T = tMaxK;

  points.push({timeSec: t, tempK: T, stage: 'liquid'});

  const tStartPrimary =
    tLiquidusK !== null ? Math.max(tInvariantK, Math.min(tMaxK, tLiquidusK)) : tInvariantK;

  // 1. Liquid cooling down to liquidus
  if (tStartPrimary < T) {
    const dt = (T - tStartPrimary) / rateLiquid;
    for (let i = 1; i <= 6; i++) {
      const f = i / 6;
      points.push({
        timeSec: t + dt * f,
        tempK: T - (T - tStartPrimary) * f,
        stage: 'liquid',
      });
    }
    t += dt;
    T = tStartPrimary;
  }

  // 2. Primary crystallization slope change down to invariant temperature
  if (tInvariantK < T - 2 && arrestDurationSec > 0.5) {
    const dt = (T - tInvariantK) / ratePrimary;
    for (let i = 1; i <= 6; i++) {
      const f = i / 6;
      points.push({
        timeSec: t + dt * f,
        tempK: T - (T - tInvariantK) * f,
        stage: 'primary',
      });
    }
    t += dt;
    T = tInvariantK;
  } else if (arrestDurationSec <= 0.5 && tInvariantK < T) {
    // Outside Tammann range (e.g., terminal solid solution or pure compound): smooth cooling
    const dt = (T - tInvariantK) / ratePrimary;
    points.push({timeSec: t + dt, tempK: tInvariantK, stage: 'primary'});
    t += dt;
    T = tInvariantK;
  }

  // 3. Isothermal invariant arrest plateau (eutectic / peritectic)
  if (arrestDurationSec > 0.5) {
    t += arrestDurationSec;
    points.push({timeSec: t, tempK: T, stage: 'arrest'});
  }

  // 4. Final solid cooling down to tMinK
  if (tMinK < T) {
    const dt = (T - tMinK) / rateSolid;
    points.push({timeSec: t + dt, tempK: tMinK, stage: 'solid'});
  }

  return {
    points,
    tLiquidusK: tStartPrimary,
    tInvariantK,
    arrestDurationSec,
    primaryLabel,
  };
}
