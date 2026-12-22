import {computeLowerConvexHull, type HullVertex} from './convexHull';
import {R_KJ} from './gibbsLandscape';
import type {SolidLiquidMode} from '../types/thermo';

export type PhaseLabel = 'L' | 'alpha' | 'beta' | 'gamma';

export interface PhaseCurveSample {
  x: number;
  g: number;
  phase: PhaseLabel;
}

export interface PhaseSegment {
  xStart: number;
  xEnd: number;
  kind: 'single' | 'two';
  phases: PhaseLabel[];
}

export interface SolidLiquidSnapshot {
  tempK: number;
  liquid: PhaseCurveSample[];
  alpha: PhaseCurveSample[];
  beta: PhaseCurveSample[];
  gamma: PhaseCurveSample[];
  hull: HullVertex<PhaseLabel>[];
  segments: PhaseSegment[];
  phaseAtX0: PhaseSegment;
  yRange: [number, number];
}

export interface SolidLiquidMapRow {
  tempK: number;
  segments: PhaseSegment[];
}

export interface SolidLiquidMetadata {
  mode: SolidLiquidMode;
  tMinK: number;
  tMaxK: number;
  tMeltA: number;
  tMeltB: number;
  tInvariantK: number;
  tCompoundK: number | null;
  xInvariant: number;
  invariantLabel: string;
}

function xLnX(x: number): number {
  return x <= 0 ? 0 : x * Math.log(x);
}

/**
 * Computes thermodynamic parameters for each solid-liquid topology.
 * All energies are referenced to the pure solid enthalpies at 0 K.
 */
export function getSolidLiquidMetadata(
  mode: SolidLiquidMode
): SolidLiquidMetadata {
  switch (mode) {
    case 'eutectic':
      return {
        mode,
        tMinK: 520,
        tMaxK: 1120,
        tMeltA: 940,
        tMeltB: 1060,
        tInvariantK: 695,
        tCompoundK: null,
        xInvariant: 0.42,
        invariantLabel: 'Eutectic: L ⇌ α + β',
      };
    case 'congruent':
      return {
        mode,
        tMinK: 560,
        tMaxK: 1160,
        tMeltA: 940,
        tMeltB: 1020,
        tInvariantK: 760,
        tCompoundK: 1045,
        xInvariant: 0.5,
        invariantLabel: 'Congruent compound: AB(s) ⇌ L',
      };
    case 'peritectic':
      return {
        mode,
        tMinK: 560,
        tMaxK: 1160,
        tMeltA: 900,
        tMeltB: 1080,
        tInvariantK: 830,
        tCompoundK: null,
        xInvariant: 0.5,
        invariantLabel: 'Peritectic: L + β ⇌ AB',
      };
  }
}

/**
 * Liquid phase free energy G_L(x, T) in kJ/mol.
 */
export function gLiquid(
  x: number,
  tempK: number,
  mode: SolidLiquidMode
): number {
  const xc = Math.max(0, Math.min(1, x));
  const ds = 0.011; // kJ / (mol * K) fusion entropy
  const tmA = mode === 'peritectic' ? 900 : 940;
  const tmB =
    mode === 'eutectic' ? 1060 : mode === 'congruent' ? 1020 : 1080;
  const omegaL = mode === 'congruent' ? -3.2 : 1.8;

  const gPureA = ds * (tmA - tempK);
  const gPureB = ds * (tmB - tempK);
  const idealMix = R_KJ * tempK * (xLnX(xc) + xLnX(1 - xc));

  return (1 - xc) * gPureA + xc * gPureB + omegaL * xc * (1 - xc) + idealMix;
}

/**
 * Terminal solid solution alpha (A-rich) free energy G_alpha(x, T).
 */
export function gAlpha(x: number, tempK: number): number {
  const xc = Math.max(0, Math.min(1, x));
  const idealMix = R_KJ * tempK * (xLnX(xc) + xLnX(1 - xc));
  return 28.0 * xc * xc + 12.0 * xc + idealMix - 0.15;
}

/**
 * Terminal solid solution beta (B-rich) free energy G_beta(x, T).
 */
export function gBeta(x: number, tempK: number): number {
  const xc = Math.max(0, Math.min(1, x));
  const u = 1 - xc;
  const idealMix = R_KJ * tempK * (xLnX(xc) + xLnX(1 - xc));
  return 30.0 * u * u + 12.0 * u + idealMix - 0.15;
}

/**
 * Intermediate stoichiometric compound gamma (AB centered at x = 0.5).
 * Returns sharp parabolic well so it behaves like a nearly line compound.
 */
export function gGamma(
  x: number,
  tempK: number,
  mode: SolidLiquidMode,
  compoundOffsetKJ = 0
): number | null {
  if (mode === 'eutectic') return null;

  const dx = x - 0.5;
  // Congruent: deep formation enthalpy keeps AB stable above adjacent eutectics.
  // Peritectic: shallower enthalpy so AB destabilizes into L + beta above T_p.
  const gBase =
    (mode === 'congruent'
      ? -8.25 + 0.002 * (tempK - 800)
      : -4.25 + 0.0032 * (tempK - 760)) + compoundOffsetKJ;

  return gBase + 260 * dx * dx;
}

/**
 * Computes the multi-phase lower convex hull across L, alpha, beta, and
 * (if active) gamma at temperature T, returning single-phase and two-phase regions.
 */
export function computeSolidLiquidSnapshot(
  mode: SolidLiquidMode,
  tempK: number,
  x0 = 0.5,
  samplesPerPhase = 90,
  compoundOffsetKJ = 0
): SolidLiquidSnapshot {
  const liquid: PhaseCurveSample[] = [];
  const alpha: PhaseCurveSample[] = [];
  const beta: PhaseCurveSample[] = [];
  const gamma: PhaseCurveSample[] = [];
  const allPoints: HullVertex<PhaseLabel>[] = [];

  for (let i = 0; i <= samplesPerPhase; i++) {
    const x = i / samplesPerPhase;

    const gl = gLiquid(x, tempK, mode);
    liquid.push({x, g: gl, phase: 'L'});
    allPoints.push({x, y: gl, meta: 'L'});

    if (x <= 0.36) {
      const ga = gAlpha(x, tempK);
      alpha.push({x, g: ga, phase: 'alpha'});
      allPoints.push({x, y: ga, meta: 'alpha'});
    }

    if (x >= 0.64) {
      const gb = gBeta(x, tempK);
      beta.push({x, g: gb, phase: 'beta'});
      allPoints.push({x, y: gb, meta: 'beta'});
    }

    if (mode !== 'eutectic' && x >= 0.42 && x <= 0.58) {
      const gg = gGamma(x, tempK, mode, compoundOffsetKJ);
      if (gg !== null) {
        gamma.push({x, g: gg, phase: 'gamma'});
        allPoints.push({x, y: gg, meta: 'gamma'});
      }
    }
  }

  const hull = computeLowerConvexHull(allPoints);

  // Merge consecutive hull segments into single-phase vs two-phase intervals
  const rawSegments: PhaseSegment[] = [];
  for (let i = 0; i < hull.length - 1; i++) {
    const a = hull[i];
    const b = hull[i + 1];
    const pa = a.meta ?? 'L';
    const pb = b.meta ?? 'L';
    const isSame = pa === pb;
    const isJump = b.x - a.x > 0.025 && !isSame;

    if (isSame || !isJump) {
      const phase = pa;
      const prev = rawSegments[rawSegments.length - 1];
      if (prev && prev.kind === 'single' && prev.phases[0] === phase) {
        prev.xEnd = b.x;
      } else {
        rawSegments.push({
          xStart: a.x,
          xEnd: b.x,
          kind: 'single',
          phases: [phase],
        });
      }
    } else {
      const ordered: PhaseLabel[] = [pa, pb];
      rawSegments.push({
        xStart: a.x,
        xEnd: b.x,
        kind: 'two',
        phases: ordered,
      });
    }
  }

  // Merge adjacent tiny single-phase artifacts of width < 0.015 into neighbor
  const segments = rawSegments.filter((s) => s.xEnd - s.xStart > 1e-4);
  const clampedX0 = Math.max(0.01, Math.min(0.99, x0));
  const phaseAtX0 =
    segments.find((s) => clampedX0 >= s.xStart - 1e-6 && clampedX0 <= s.xEnd + 1e-6) ??
    segments[0] ?? {xStart: 0, xEnd: 1, kind: 'single', phases: ['L']};

  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of hull) {
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }
  // Keep vertical window focused on the hull and nearby competing curves
  for (const s of liquid) {
    if (s.g < minY) minY = s.g;
    if (s.g > maxY) maxY = s.g;
  }
  const pad = Math.max(1.2, (maxY - minY) * 0.14);

  return {
    tempK,
    liquid,
    alpha,
    beta,
    gamma,
    hull,
    segments,
    phaseAtX0,
    yRange: [minY - pad, maxY + pad],
  };
}

/**
 * Generates the entire 2D T-x phase diagram directly by slicing the
 * multi-phase lower convex hull across temperature!
 */
export function buildSolidLiquidMap(
  mode: SolidLiquidMode,
  tempSteps = 60,
  compoundOffsetKJ = 0
): {rows: SolidLiquidMapRow[]; meta: SolidLiquidMetadata} {
  const meta = getSolidLiquidMetadata(mode);
  const rows: SolidLiquidMapRow[] = [];

  for (let i = 0; i <= tempSteps; i++) {
    const tempK =
      meta.tMinK + ((meta.tMaxK - meta.tMinK) * i) / tempSteps;
    const snap = computeSolidLiquidSnapshot(
      mode,
      tempK,
      0.5,
      72,
      compoundOffsetKJ
    );
    rows.push({tempK, segments: snap.segments});
  }

  return {rows, meta};
}

export function formatPhaseLabel(phase: PhaseLabel): string {
  switch (phase) {
    case 'L':
      return 'L';
    case 'alpha':
      return 'α';
    case 'beta':
      return 'β';
    case 'gamma':
      return 'AB';
  }
}
