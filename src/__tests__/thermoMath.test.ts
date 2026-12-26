import {describe, expect, it} from 'vitest';
import {
  computeBinaryPhaseDiagram,
  probeBinaryState,
} from '../math/binaryVle';
import {
  buildTangentLine,
  computeLeverRule,
  computeLowerConvexHull,
  interpolateHull,
} from '../math/convexHull';
import {
  analyzeGibbsLandscape,
  computeBinodalPoints,
  computeCriticalTemperature,
  computeSpinodalPoints,
  regularSolutionG,
} from '../math/gibbsLandscape';
import {
  buildSolidLiquidMap,
  computeSolidLiquidSnapshot,
} from '../math/solidLiquid';
import {
  baryToCart,
  cartToBary,
  clampToSimplex,
  computePerpendicularFeet,
  integrateResidueCurve,
  locateAlkemadeTriangle,
  ternaryVaporY,
} from '../math/ternary';

describe('convexHull utilities (Blue Pill & Red Pill)', () => {
  it('computes exact lower convex hull and ignores interior upper points', () => {
    const pts = [
      {x: 0, y: 2},
      {x: 0.5, y: 4}, // strictly above line (0,2)-(1,2)
      {x: 1, y: 2},
      {x: 0.25, y: 1}, // dips below
    ];
    const hull = computeLowerConvexHull(pts);
    expect(hull).toEqual([
      {x: 0, y: 2},
      {x: 0.25, y: 1},
      {x: 1, y: 2},
    ]);
  });

  it('extracts chemical potential intercepts accurately from tangent line', () => {
    const line = buildTangentLine(0.2, 1.4, 0.8, 2.6);
    expect(line.slope).toBeCloseTo(2.0, 8);
    expect(line.muA).toBeCloseTo(1.0, 8);
    expect(line.muB).toBeCloseTo(3.0, 8);
  });

  it('handles lever rule proportions cleanly inside two-phase interval', () => {
    const lever = computeLeverRule(0.35, 0.2, 0.8);
    expect(lever.inTwoPhase).toBe(true);
    expect(lever.fRight).toBeCloseTo(0.25, 8);
    expect(lever.fLeft).toBeCloseTo(0.75, 8);
  });

  it('Red Pill: handles empty, duplicate, NaN, and Infinity points safely', () => {
    expect(computeLowerConvexHull([])).toEqual([]);
    expect(
      computeLowerConvexHull([
        {x: Number.NaN, y: 1},
        {x: 0.5, y: Number.POSITIVE_INFINITY},
      ])
    ).toEqual([]);
    expect(interpolateHull([], 0.5)).toBeNull();
    expect(interpolateHull([{x: 0, y: 1}], Number.NaN)).toBeNull();

    const zeroSpan = computeLeverRule(0.5, 0.5, 0.5);
    expect(zeroSpan.inTwoPhase).toBe(false);

    const badLever = computeLeverRule(Number.NaN, 0.2, 0.8);
    expect(badLever.inTwoPhase).toBe(false);
  });
});

describe('gibbsLandscape regular solution model', () => {
  it('computes critical temperature Tc = Omega / (2R)', () => {
    const tc = computeCriticalTemperature(10.0);
    expect(tc).toBeCloseTo(601.36, 1);
  });

  it('keeps binodal compositions invariant under linear pure-component tilting', () => {
    const base = analyzeGibbsLandscape(480, 10.0, 0.0, 0.5);
    const tilted = analyzeGibbsLandscape(480, 10.0, 3.0, 0.5);

    expect(base.binodal).not.toBeNull();
    expect(tilted.binodal).not.toBeNull();
    expect(base.binodal![0]).toBeCloseTo(tilted.binodal![0], 4);
    expect(base.binodal![1]).toBeCloseTo(tilted.binodal![1], 4);
    // Intercept muB shifts up by exact tilt +3.0 kJ/mol
    expect(tilted.commonTangent!.muB - base.commonTangent!.muB).toBeCloseTo(3.0, 4);
  });

  it('classifies center point below Tc as spinodally unstable', () => {
    const analysis = analyzeGibbsLandscape(450, 10.0, 0.0, 0.5);
    expect(analysis.stabilityAtX0).toBe('unstable');
    expect(analysis.drivingForceKJ).toBeGreaterThan(0);
  });

  it('Red Pill: returns no binodal/spinodal above Tc or for ideal Omega <= 0', () => {
    expect(computeSpinodalPoints(700, 10.0)).toBeNull();
    expect(computeBinodalPoints(700, 10.0)).toBeNull();
    expect(computeSpinodalPoints(300, 0)).toBeNull();
    expect(computeCriticalTemperature(-5)).toBe(0);
    expect(Number.isFinite(regularSolutionG(-0.5, -10, 5))).toBe(true);
    expect(Number.isFinite(regularSolutionG(1.5, 400, 5))).toBe(true);
  });
});

describe('binaryVle phase projection engine', () => {
  it('produces ideal monotonic curve with no azeotrope', () => {
    const diag = computeBinaryPhaseDiagram('ideal', 1.0);
    expect(diag.azeotrope).toBeNull();
    expect(diag.tSatB).toBeGreaterThan(diag.tSatA);
  });

  it('detects min/max azeotropes and shifts x_az with pressure', () => {
    const lowP = computeBinaryPhaseDiagram('pos_azeo', 0.5);
    const highP = computeBinaryPhaseDiagram('pos_azeo', 4.0);
    expect(lowP.azeotrope?.type).toBe('min');
    expect(highP.azeotrope?.type).toBe('min');
    expect(lowP.azeotrope!.x).not.toBeCloseTo(highP.azeotrope!.x, 2);

    const maxAz = computeBinaryPhaseDiagram('neg_azeo', 1.0);
    expect(maxAz.azeotrope?.type).toBe('max');
  });

  it('detects three-phase invariant line for hetero-azeotrope', () => {
    const het = computeBinaryPhaseDiagram('hetero_azeo', 1.0);
    expect(het.heteroLine).not.toBeNull();
    expect(het.heteroLine!.xL2).toBeGreaterThan(het.heteroLine!.xL1);

    const midProbe = probeBinaryState(het, 0.5, het.heteroLine!.tempK);
    expect(midProbe.region).toBe('hetero_three_phase');
  });

  it('Red Pill: clamps extreme pressure inputs without NaN', () => {
    const low = computeBinaryPhaseDiagram('pos_azeo', -10);
    const high = computeBinaryPhaseDiagram('pos_azeo', 999);
    expect(Number.isFinite(low.tSatA)).toBe(true);
    expect(Number.isFinite(high.tSatB)).toBe(true);
  });
});

describe('solidLiquid multi-phase convex hull engine', () => {
  it('includes compound AB on convex hull for congruent mode at low T', () => {
    const snap = computeSolidLiquidSnapshot('congruent', 720, 0.5);
    const hasGamma = snap.hull.some((pt) => pt.meta === 'gamma');
    expect(hasGamma).toBe(true);
  });

  it('builds complete phase diagram slices across temperature', () => {
    const map = buildSolidLiquidMap('eutectic', 24);
    expect(map.rows.length).toBe(25);
    expect(map.rows[0].segments.length).toBeGreaterThan(0);
  });

  it('excludes compound AB in simple eutectic mode', () => {
    const snap = computeSolidLiquidSnapshot('eutectic', 700, 0.5);
    expect(snap.gamma.length).toBe(0);
  });
});

describe('ternary barycentric and simplex engine', () => {
  it('round-trips barycentric <-> Cartesian transforms accurately', () => {
    const original = {a: 0.25, b: 0.45, c: 0.3};
    const cart = baryToCart(original);
    const back = cartToBary(cart.x, cart.y);
    expect(back.a).toBeCloseTo(original.a, 6);
    expect(back.b).toBeCloseTo(original.b, 6);
    expect(back.c).toBeCloseTo(original.c, 6);
  });

  it('verifies Viviani perpendicular feet lie on triangle edges', () => {
    const feet = computePerpendicularFeet({a: 0.3, b: 0.4, c: 0.3});
    expect(feet.onBC.y).toBeCloseTo(Math.sqrt(3) / 2, 6);
  });

  it('resolves enclosing Alkemade sub-triangle with fractions summing to 1', () => {
    const result = locateAlkemadeTriangle({a: 0.6, b: 0.3, c: 0.1});
    const sum = result.fractions[0] + result.fractions[1] + result.fractions[2];
    expect(sum).toBeCloseTo(1, 6);
    expect(result.triangle.id).toBe('A-B-T');
  });

  it('keeps RK4 residue trajectories strictly inside the simplex', () => {
    const y = ternaryVaporY({a: 0.3, b: 0.4, c: 0.3});
    expect(y.a + y.b + y.c).toBeCloseTo(1, 6);

    const path = integrateResidueCurve({a: 0.4, b: 0.45, c: 0.15}, 1, 30, 0.08);
    expect(path.length).toBeGreaterThan(2);
    for (const pt of path) {
      expect(pt.a).toBeGreaterThanOrEqual(-1e-8);
      expect(pt.b).toBeGreaterThanOrEqual(-1e-8);
      expect(pt.c).toBeGreaterThanOrEqual(-1e-8);
      expect(pt.a + pt.b + pt.c).toBeCloseTo(1, 6);
    }
  });

  it('Red Pill: clamps negative, zero-sum, and NaN ternary vectors safely', () => {
    expect(clampToSimplex({a: 0, b: 0, c: 0})).toEqual({
      a: 1 / 3,
      b: 1 / 3,
      c: 1 / 3,
    });
    const clamped = clampToSimplex({a: -2, b: Number.NaN, c: 5});
    expect(clamped.a).toBe(0);
    expect(clamped.b).toBe(0);
    expect(clamped.c).toBe(1);
  });
});

import {computeMargulesGibbsDuhem} from '../math/gibbsDuhem';
import {computeRayleighPath} from '../math/rayleigh';
import {
  computeSchroderVanLaar,
  evaluateTammannArrest,
} from '../math/schroderVanLaar';

describe('IChO extended math modules', () => {
  it('verifies Gibbs-Duhem signed area integral equals zero for asymmetric Margules', () => {
    const res = computeMargulesGibbsDuhem(1.8, 0.5, 200);
    expect(Math.abs(res.signedArea)).toBeLessThan(0.01);
  });

  it('tracks Rayleigh distillation depletion smoothly within [0, 1]', () => {
    const ray = computeRayleighPath(0.5, 1.0, 0, 0.5, 60);
    expect(ray.current.xLiquid).toBeGreaterThan(0);
    expect(ray.current.xLiquid).toBeLessThan(1);
    expect(ray.points.length).toBe(61);
  });

  it('solves Schroder-van Laar ideal eutectic (x_A ≈ 0.416, T_E ≈ 309.64 K)', () => {
    const curve = computeSchroderVanLaar(400, 10, 350, 12);
    expect(curve.eutecticT).toBeCloseTo(309.64, 1);
    expect(1 - curve.eutecticX).toBeCloseTo(0.416, 2);
  });

  it('evaluates Tammann arrest triangle peaking at apex and zero outside solubility limits', () => {
    expect(evaluateTammannArrest(0.1, 0.1, 0.3, 0.9, 40)).toBe(0);
    expect(evaluateTammannArrest(0.3, 0.1, 0.3, 0.9, 40)).toBeCloseTo(40, 6);
    expect(evaluateTammannArrest(0.95, 0.1, 0.3, 0.9, 40)).toBe(0);
  });
});

import {
  PURE_SUBSTANCES,
  analyzePurePhaseState,
  computeBoilingTempK,
  generateMuVsTempCurves,
} from '../math/purePhases';
import {
  computeColligativeShifts,
  computeSolutionActivity,
} from '../math/solutionsActivity';

describe('purePhases Clapeyron & Clausius-Clapeyron engine', () => {
  it('gives negative Clapeyron slope for water anomaly and positive for normal substance', () => {
    const water = analyzePurePhaseState('water_anomaly', 290, 1.0);
    const normal = analyzePurePhaseState('normal', 300, 1.0);
    expect(water.clapeyronSlopeBarPerK).toBeLessThan(0);
    expect(normal.clapeyronSlopeBarPerK).toBeGreaterThan(0);
  });

  it('detects sublimation-only regime below triple-point pressure', () => {
    const lowP = analyzePurePhaseState('normal', 250, 0.01);
    expect(lowP.sublimationOnly).toBe(true);
    expect(lowP.stablePhase).toBe('Solid');
  });

  it('shifts boiling point strongly with pressure via Clausius-Clapeyron', () => {
    const tbLow = computeBoilingTempK(PURE_SUBSTANCES.water_anomaly, 0.5);
    const tbHigh = computeBoilingTempK(PURE_SUBSTANCES.water_anomaly, 2.0);
    expect(tbHigh).toBeGreaterThan(tbLow + 30);

    const mu = generateMuVsTempCurves('water_anomaly', 1.0);
    expect(mu.samples.length).toBeGreaterThan(10);
  });
});

describe('solutionsActivity Raoult, Henry & colligative engine', () => {
  it('reduces to ideal Raoult = Henry law when Omega = 0', () => {
    const ideal = computeSolutionActivity(300, 0, 1.0, 0.6);
    expect(ideal.kHenry1).toBeCloseTo(1.0, 6);
    expect(ideal.gamma1InfR).toBeCloseTo(1.0, 6);
    expect(ideal.standardStateShiftKJ).toBeCloseTo(0, 6);
  });

  it('preserves exact Raoult/Henry activity ratio gammaR / gammaH = kH / p1*', () => {
    const real = computeSolutionActivity(300, 2.5, 1.0, 0.6);
    const mid = real.samples[20];
    expect(mid.gamma1R / mid.gamma1H).toBeCloseTo(real.kHenry1 / real.p1Star, 6);
  });

  it('computes aqueous colligative depression, elevation, and osmotic pressure accurately', () => {
    const res = computeColligativeShifts(0.05, 2.6, 298.15);
    expect(res.deltaTfK).toBeCloseTo(0.2418, 3);
    expect(res.deltaTbK).toBeCloseTo(0.06656, 3);
    expect(res.osmoticBar).toBeCloseTo(3.2226, 2);
  });

  it('handles van t Hoff dissociation, association, and apparent molar mass', () => {
    expect(vantHoffDissociation(2, 0.8)).toBeCloseTo(1.8, 6);
    expect(vantHoffDissociation(3, 1.0)).toBeCloseTo(3.0, 6);
    expect(vantHoffAssociation(2, 0.901)).toBeCloseTo(0.5495, 4);
    expect(apparentMolarMassFromTf(5.12, 2.44, 100, 0.562)).toBeCloseTo(222.29, 1);
    // Colligative shifts allow i < 1 for association
    const assoc = computeColligativeShifts(0.2, 0.5, 298.15);
    expect(assoc.deltaTfK).toBeCloseTo(0.186, 3);
  });
});

import {shuffleOptionIndices} from '../components/LemmaQuiz';
import {computeCoolingCurve} from '../math/coolingCurve';
import {
  computeFenskeMinPlates,
  computeMcCabeThiele,
} from '../math/distillationPlates';
import {
  acidDistributionRatio,
  computeExtractionSummary,
  dimerizingDistributionRatio,
  fractionRemainingAfterN,
} from '../math/extraction';
import {
  GAS_HENRY_DATA,
  gasSolubilityMolality,
  generateGasSolubilityCurve,
  henryConstantAtT,
} from '../math/gasSolubility';
import {computePhaseRule} from '../math/phaseRule';
import {
  apparentMolarMassFromTf,
  vantHoffAssociation,
  vantHoffDissociation,
} from '../math/solutionsActivity';

describe('Stage 2 math engines (Blue Pill & Red Pill)', () => {
  it('computes Gibbs phase rule components and variance accurately', () => {
    // Water triple point: N=1, P=3 => F=0
    const tp = computePhaseRule({species: 1, phases: 3, reactions: 0, constraints: 0, fixedVariables: 0});
    expect(tp.components).toBe(1);
    expect(tp.degreesOfFreedom).toBe(0);
    expect(tp.regime).toBe('invariant');

    // CaCO3 decomposition: N=3, R=1, P=3 => C=2, F=1
    const caco3 = computePhaseRule({species: 3, phases: 3, reactions: 1, constraints: 0, fixedVariables: 0});
    expect(caco3.components).toBe(2);
    expect(caco3.degreesOfFreedom).toBe(1);

    // Red Pill: impossible negative variance when P is too large
    const imp = computePhaseRule({species: 1, phases: 4, reactions: 0, constraints: 0, fixedVariables: 0});
    expect(imp.degreesOfFreedom).toBe(-1);
    expect(imp.regime).toBe('impossible');
  });

  it('models exothermic gas solubility decreasing with T and rising linearly with P', () => {
    const kCold = henryConstantAtT(GAS_HENRY_DATA.O2, 278.15);
    const kWarm = henryConstantAtT(GAS_HENRY_DATA.O2, 318.15);
    expect(kCold).toBeGreaterThan(kWarm);

    const s1 = gasSolubilityMolality('O2', 298.15, 0.21);
    const s2 = gasSolubilityMolality('O2', 298.15, 0.42);
    expect(s1 * 1000).toBeCloseTo(0.273, 3);
    expect(s2 / s1).toBeCloseTo(2.0, 6);

    const curve = generateGasSolubilityCurve('CO2', 1.0, 20);
    expect(curve.length).toBe(21);
    expect(curve[0].molality).toBeGreaterThan(curve[curve.length - 1].molality);
  });

  it('evaluates Nernst repeated extraction proving n small washes beat 1 large wash', () => {
    expect(fractionRemainingAfterN(4, 100, 100, 1)).toBeCloseTo(0.2, 6);
    expect(fractionRemainingAfterN(4, 100, 100, 2)).toBeCloseTo(1 / 9, 6);
    expect(fractionRemainingAfterN(4, 100, 100, 4)).toBeCloseTo(0.0625, 6);

    const sum = computeExtractionSummary(10, 4, 100, 100, 6, 4);
    expect(sum.selectedExtracted).toBeCloseTo(0.9375, 4);
    expect(sum.infiniteStageLimitExtracted).toBeCloseTo(1 - Math.exp(-4), 4);

    // Weak acid pH effect and dimerization: 2 * (1 + 2 * 5 * 2 * 0.5) = 22
    expect(acidDistributionRatio(10, 4, 4)).toBeCloseTo(5.0, 6);
    expect(dimerizingDistributionRatio(2, 5, 0.5)).toBeCloseTo(22, 6);

    // Red Pill: zero or negative volume yields 100% remaining
    expect(fractionRemainingAfterN(4, 100, 0, 3)).toBe(1);
    expect(fractionRemainingAfterN(-2, 100, 100, 2)).toBe(1);
  });

  it('computes Fenske N_min and McCabe-Thiele theoretical stages and detects azeotrope pinch', () => {
    const nMin = computeFenskeMinPlates(0.2, 0.9, 2.5);
    expect(nMin).toBeCloseTo(3.911, 2);

    // Red Pill: alpha <= 1 returns Infinity
    expect(computeFenskeMinPlates(0.2, 0.9, 1.0)).toBe(Infinity);

    const idealY = (x: number) => (2.5 * x) / (1 + 1.5 * x);
    const total = computeMcCabeThiele(0.2, 0.9, idealY, Infinity, 14);
    expect(total.reachedTarget).toBe(true);
    expect(total.wholeStages).toBe(4);

    // Pinch at diagonal y <= x (azeotrope)
    const pinch = computeMcCabeThiele(0.2, 0.9, (x) => Math.min(x, 0.5), Infinity, 14);
    expect(pinch.reachedTarget).toBe(false);
    expect(pinch.pinchReason).toBe('azeotrope');
  });

  it('builds cooling curves with monotonic time and invariant arrest plateau', () => {
    const map = buildSolidLiquidMap('eutectic', 24);
    const curve = computeCoolingCurve(map.rows, 0.5, 520, 1120, 690, 0.08, 0.45, 0.92, 40);
    expect(curve.arrestDurationSec).toBeGreaterThan(20);
    for (let i = 1; i < curve.points.length; i++) {
      expect(curve.points[i].timeSec).toBeGreaterThanOrEqual(curve.points[i - 1].timeSec);
    }
    expect(curve.points.some((p) => p.stage === 'arrest')).toBe(true);
  });

  it('shuffles quiz option indices as a valid permutation', () => {
    let seed = 0.37;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const perm = shuffleOptionIndices(4, rng);
    expect(perm.length).toBe(4);
    expect([...perm].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
    expect(shuffleOptionIndices(0)).toEqual([]);
  });
});
