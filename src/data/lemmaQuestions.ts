export interface LemmaQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/**
 * One Olympiad-level interactive question for each of the 10 lemmas
 * across all four chapters of the IChO Phase Equilibria specification.
 */
export const LEMMA_QUESTIONS: Record<string, LemmaQuestion> = {
  // Chapter 01 — Gibbs Landscapes & Convex Hulls
  common_tangent_equality: {
    prompt:
      'For a symmetric regular solution below $T_c$, adding a linear pure-component tilt $+3.0\\,\\text{kJ/mol}\\cdot x_B$ to $G_m(x_B)$ causes the equilibrium binodal compositions $x_\\alpha, x_\\beta$ to:',
    options: [
      'Shift sharply toward pure A to keep $G_m(x_\\alpha) = G_m(x_\\beta)$',
      'Remain completely unchanged while $\\mu_B$ shifts by $+3.0\\,\\text{kJ/mol}$',
      'Collapse into a single homogeneous phase above $\\Delta\\mu^\\circ = 2$',
      'Shift symmetrically closer to $x_B = 0.50$',
    ],
    correctIndex: 1,
    explanation:
      'Adding a linear term $c x_B$ adds a constant $c$ to $dG_m/dx_B$ everywhere without altering $d^2G_m/dx_B^2$ or the common-tangency condition. Thus $x_\\alpha$ and $x_\\beta$ are invariant, while the $x_B=1$ intercept $\\mu_B$ shifts by $+3.0\\,\\text{kJ/mol}$.',
  },
  spinodal_binodal_decomposition: {
    prompt:
      'A symmetric regular solution has $\\Omega/(RT) = 3.0$. What is the local stability regime of a freshly quenched mixture at $x_B = 0.35$?',
    options: [
      'Globally stable single phase outside the binodal',
      'Metastable between binodal and spinodal (requires nucleation)',
      'Locally unstable inside the spinodal ($D_{\\text{eff}} < 0$)',
      'Exactly at the critical consolute point',
    ],
    correctIndex: 2,
    explanation:
      'The spinodal boundaries sit at $x_{\\text{spin}} = \\frac{1}{2}\\left(1 \\pm \\sqrt{1 - 2/3}\\right) \\approx 0.211$ and $0.789$. Because $0.211 < 0.35 < 0.789$, $d^2G_m/dx_B^2 < 0$ and the mixture decomposes spontaneously without a nucleation barrier.',
  },
  gibbs_duhem_slope_constraint: {
    prompt:
      'At constant $T$ and $P$, experimental data show $\\ln\\gamma_1$ increases with $x_1$ across $x_1 \\in (0.2, 0.4)$. By Gibbs–Duhem, what must $\\ln\\gamma_2$ do over the same interval?',
    options: [
      'Increase at the same rate so $\\ln(\\gamma_1/\\gamma_2)$ stays constant',
      'Strictly decrease with $x_1$',
      'Remain constant until $x_1 = 0.5$',
      'Switch sign from positive to negative at $x_1 = 0.3$',
    ],
    correctIndex: 1,
    explanation:
      'From $x_1 \\frac{d\\ln\\gamma_1}{dx_1} + x_2 \\frac{d\\ln\\gamma_2}{dx_1} = 0$ with $x_1, x_2 > 0$, the two derivatives must always have opposite signs. Whenever $\\ln\\gamma_1$ rises, $\\ln\\gamma_2$ must fall.',
  },

  // Chapter 02 — Binary Projections & Non-Ideal Extremes
  tie_line_lever_rule: {
    prompt:
      'A flash drum holds $n_{\\text{total}} = 2.0\\,\\text{mol}$ at $z_B = 0.40$, splitting into liquid $x_B = 0.25$ and vapor $y_B = 0.65$. How many moles of vapor $n_V$ exist?',
    options: [
      '$1.25\\,\\text{mol}$',
      '$1.00\\,\\text{mol}$',
      '$0.75\\,\\text{mol}$',
      '$0.50\\,\\text{mol}$',
    ],
    correctIndex: 2,
    explanation:
      'By the inverse-arm lever rule, $n_V = n_{\\text{total}}\\frac{z_B - x_B}{y_B - x_B} = 2.0\\times\\frac{0.40 - 0.25}{0.65 - 0.25} = 0.75\\,\\text{mol}$, leaving $n_L = 1.25\\,\\text{mol}$.',
  },
  azeotrope_extremum_condition: {
    prompt:
      'Two liquids have $p_1^* = 1.0\\,\\text{bar}$ and $p_2^* = 0.5\\,\\text{bar}$ in a symmetric regular solution. What minimum $\\Omega/(RT)$ guarantees a homogeneous azeotrope?',
    options: [
      '$\\Omega/(RT) > 0.500$',
      '$\\Omega/(RT) > \\ln 2 \\approx 0.693$',
      '$\\Omega/(RT) > 1.000$',
      '$\\Omega/(RT) > 2.000$',
    ],
    correctIndex: 1,
    explanation:
      'At an azeotrope, $\\alpha_{12} = (\\gamma_1 p_1^*)/(\\gamma_2 p_2^*) = 1$. Its extreme ratio occurs as $x_1 \\to 0$ (or $1$), where $\\gamma_1/\\gamma_2 = e^{\\Omega/RT}$, requiring $\\Omega/(RT) > |\\ln(p_1^*/p_2^*)| = \\ln 2 \\approx 0.693$.',
  },
  rayleigh_differential_distillation: {
    prompt:
      'An ideal mixture ($\\alpha_{12} = 2.0$, $x_{1,0} = 0.50$) is boiled without reflux until half the liquid remains ($L/L_0 = 0.50$). Which ordering holds between residue $x_1$, instantaneous vapor $y_1$, and cumulative distillate $\\bar{y}_1$?',
    options: [
      '$y_1 < x_1 < \\bar{y}_1$',
      '$x_1 < \\bar{y}_1 < y_1$',
      '$x_1 < y_1 < \\bar{y}_1$',
      '$\\bar{y}_1 = y_1 > x_1$',
    ],
    correctIndex: 2,
    explanation:
      'Solving the Rayleigh equation gives residue $x_1 \\approx 0.382$. At that moment the instantaneous vapor is $y_1 = \\frac{2(0.382)}{1+0.382} \\approx 0.553$, whereas the cumulative distillate collected since $t=0$ is richer: $\\bar{y}_1 = \\frac{0.50 - 0.50(0.382)}{0.50} \\approx 0.618$.',
  },

  // Chapter 03 — Solid-Liquid Topologies & Compounds
  schroder_van_laar_liquidus: {
    prompt:
      'If pure component $A$ has the same melting point $T_{m,A}$ but twice the enthalpy of fusion $\\Delta_{\\text{fus}} H_A$, its ideal liquidus slope magnitude $|dT/dx_B|$ as $x_B \\to 0$ will:',
    options: [
      'Double (steeper freezing-point depression)',
      'Be cut in half (flatter freezing-point depression)',
      'Stay unchanged because slope depends only on $T_{m,A}$',
      'Shift to depend on the solute enthalpy $\\Delta_{\\text{fus}} H_B$',
    ],
    correctIndex: 1,
    explanation:
      'Differentiating $\\ln(1 - x_B) = -\\frac{\\Delta_{\\text{fus}}H_A}{R}(1/T - 1/T_{m,A})$ as $x_B \\to 0$ yields $\\left|\\frac{dT}{dx_B}\\right|_{0} = \\frac{RT_{m,A}^2}{\\Delta_{\\text{fus}}H_A}$, which is inversely proportional to $\\Delta_{\\text{fus}}H_A$.',
  },
  eutectic_peritectic_tammann: {
    prompt:
      'Isothermal arrest times at $T_E = 500\\,\\text{K}$ are $0\\,\\text{s}$ at $x_B = 0.10$, peak at $40\\,\\text{s}$ at $x_B = 0.30$, and return to $0\\,\\text{s}$ at $x_B = 0.90$. What are the phase limits?',
    options: [
      'Pure solids ($x_\\alpha = 0, x_\\beta = 1$) and $x_E = 0.30$',
      '$x_\\alpha = 0.10$, $x_E = 0.30$, and $x_\\beta = 0.90$',
      '$x_\\alpha = 0.30$, $x_E = 0.50$, and $x_\\beta = 0.90$',
      'Cannot determine $x_\\alpha$ or $x_\\beta$ from arrest times alone',
    ],
    correctIndex: 1,
    explanation:
      'The Tammann triangle reaches zero arrest duration exactly where the invariant horizontal tie-line ends (the solid-solution solvus limits $x_\\alpha = 0.10$ and $x_\\beta = 0.90$) and peaks at the eutectic composition $x_E = 0.30$.',
  },
  congruent_vs_incongruent_melting: {
    prompt:
      'Compound $AB_2$ ($x_B = 0.667$) melts incongruently at $600\\,\\text{K}$ into solid $B$ and liquid $L(x_B = 0.45)$. If an alloy at $x_B = 0.60$ cools just below $600\\,\\text{K}$, which phases coexist?',
    options: [
      'Pure solid $AB_2$ only',
      'Solid $B$ and solid $AB_2$',
      'Liquid $L(0.45)$ and solid $AB_2(0.667)$',
      'Liquid $L(0.45)$ and solid $B$',
    ],
    correctIndex: 2,
    explanation:
      'Since $0.45 < 0.60 < 0.667$, the overall composition lies strictly between $L(0.45)$ and $AB_2(0.667)$. During the peritectic reaction $L + B \\to AB_2$, solid $B$ is consumed first, leaving $L + AB_2$.',
  },

  // Chapter 04 — Ternary Gibbs Triangles & Tie-Simplices
  ternary_tie_simplices_alkemade: {
    prompt:
      'In an aqueous ternary system $\\text{H}_2\\text{O}$–$A$–$B$, evaporating water isothermally from an unsaturated feed $\\mathbf{z}$ moves the liquid composition along which path until hitting the saturation curve?',
    options: [
      'Straight toward the pure $\\text{H}_2\\text{O}$ vertex',
      'Directly away from the pure $\\text{H}_2\\text{O}$ vertex (constant $m_A / m_B$)',
      'Parallel to the $A$–$B$ edge at constant water fraction',
      'Curving around the nearest Alkemade line toward the plait point',
    ],
    correctIndex: 1,
    explanation:
      'Removing pure $\\text{H}_2\\text{O}$ leaves the ratio of the two non-volatile solutes $m_A/m_B$ unchanged. Every composition with constant $m_A/m_B$ lies on the straight ray extending from the $\\text{H}_2\\text{O}$ apex away from it through $\\mathbf{z}$.',
  },
};
