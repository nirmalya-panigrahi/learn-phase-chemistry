export interface PhaseRuleInput {
  /** Number of chemically distinct species N (or C directly if reactions = 0) */
  species: number;
  /** Number of coexisting phases P */
  phases: number;
  /** Number of independent chemical equilibrium reactions R */
  reactions: number;
  /** Additional stoichiometric constraints S (e.g., charge neutrality or equal gas products) */
  constraints: number;
  /** Intensive variables held fixed (0 = full T, P; 1 = condensed/fixed P; 2 = fixed T and P) */
  fixedVariables: number;
}

export interface PhaseRuleResult {
  components: number;
  degreesOfFreedom: number;
  regime:
    | 'invariant'
    | 'univariant'
    | 'bivariant'
    | 'multivariant'
    | 'impossible';
  label: string;
}

/**
 * Evaluates the general Gibbs phase rule:
 *   C = N - R - S
 *   F = C - P + (2 - fixedVariables)
 */
export function computePhaseRule(input: PhaseRuleInput): PhaseRuleResult {
  const safeN = Math.max(1, Math.round(input.species));
  const safeP = Math.max(1, Math.round(input.phases));
  const safeR = Math.max(0, Math.round(input.reactions));
  const safeS = Math.max(0, Math.round(input.constraints));
  const safeFixed = Math.max(0, Math.min(2, Math.round(input.fixedVariables)));

  const components = Math.max(1, safeN - safeR - safeS);
  const degreesOfFreedom = components - safeP + (2 - safeFixed);

  let regime: PhaseRuleResult['regime'];
  let label: string;

  if (degreesOfFreedom < 0) {
    regime = 'impossible';
    label = 'Over-constrained (cannot coexist at equilibrium)';
  } else if (degreesOfFreedom === 0) {
    regime = 'invariant';
    label = 'Invariant point (T, P, compositions all fixed)';
  } else if (degreesOfFreedom === 1) {
    regime = 'univariant';
    label = 'Univariant curve (1 variable free)';
  } else if (degreesOfFreedom === 2) {
    regime = 'bivariant';
    label = 'Bivariant region (2 variables free)';
  } else {
    regime = 'multivariant';
    label = `Multivariant (${degreesOfFreedom} variables free)`;
  }

  return {components, degreesOfFreedom, regime, label};
}
