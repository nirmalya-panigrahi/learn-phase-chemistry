export type SectionId =
  | 'overview'
  | 'pure_phase_boundaries'
  | 'solutions_activity'
  | 'gibbs_convex_hulls'
  | 'binary_projections'
  | 'solid_liquid_topologies'
  | 'ternary_triangles';

export type PurePhaseMode = 'normal' | 'water_anomaly';

export type BinaryMode =
  | 'ideal'
  | 'pos_azeo'
  | 'neg_azeo'
  | 'hetero_azeo';

export type SolidLiquidMode =
  | 'eutectic'
  | 'congruent'
  | 'peritectic';

export type TernaryMode =
  | 'binodal_tielines'
  | 'alkemade_triangles'
  | 'distillation_boundary';

export interface Point2D {
  x: number;
  y: number;
}

export interface TernaryCoord {
  /** Mole fraction of component A (top vertex) */
  a: number;
  /** Mole fraction of component B (bottom-left vertex) */
  b: number;
  /** Mole fraction of component C (bottom-right vertex) */
  c: number;
}

export interface SharedThermoState {
  activeSection: SectionId;
  /** Temperature in Kelvin (shared across Gibbs & Binary views) */
  temperatureK: number;
  /** System pressure in bar (drives Antoine boiling points & azeotrope shifts) */
  pressureBar: number;
  /** Binary bulk mole fraction of component B (0 to 1) */
  compositionX: number;
  /** Regular solution interaction parameter Omega in kJ/mol */
  omegaKJ: number;
  /** Pure-component free-energy asymmetry (mu_B° - mu_A°) in kJ/mol */
  asymmetryKJ: number;
  /** Pure single-component phase diagram substance behavior */
  purePhaseMode: PurePhaseMode;
  /** Binary non-ideality regime */
  binaryMode: BinaryMode;
  /** Solid-liquid topology mode */
  solidLiquidMode: SolidLiquidMode;
  /** Solid-liquid diagram temperature in Kelvin */
  solidTempK: number;
  /** Ternary visualization mode */
  ternaryMode: TernaryMode;
  /** Ternary bulk composition vector (a + b + c = 1) */
  ternaryCoord: TernaryCoord;
  /** Show metastable/unstable curves in Gibbs & binary overlays */
  showSpinodal: boolean;
}

export interface LeverResult {
  inTwoPhase: boolean;
  xLeft: number;
  xRight: number;
  fLeft: number;
  fRight: number;
}
