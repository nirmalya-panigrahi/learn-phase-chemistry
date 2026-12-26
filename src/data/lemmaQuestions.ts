export interface LemmaQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/**
 * Primary and bonus Olympiad-level interactive questions for every single
 * one of the 14 lemmas across Chapters 01–06 (28 questions total).
 */
export const LEMMA_QUESTIONS: Record<string, LemmaQuestion> = {
  // Chapter 01 — Phase Rule, Pure Phases & Clapeyron
  gibbs_phase_rule: {
    prompt:
      'When solid $\\text{CaCO}_3$ decomposes reversibly in a closed vessel ($\\text{CaCO}_3\\text{(s)} \\rightleftharpoons \\text{CaO(s)} + \\text{CO}_2\\text{(g)}$), what are the independent components $C$, phases $P$, and degrees of freedom $F$?',
    options: [
      '$C = 3,\\; P = 3,\\; F = 2$',
      '$C = 2,\\; P = 3,\\; F = 1$',
      '$C = 2,\\; P = 2,\\; F = 2$',
      '$C = 1,\\; P = 3,\\; F = 0$',
    ],
    correctIndex: 1,
    explanation:
      'There are $N = 3$ species and $R = 1$ independent reaction, so $C = 3 - 1 = 2$. Solid $\\text{CaCO}_3$, solid $\\text{CaO}$, and gaseous $\\text{CO}_2$ form $P = 3$ distinct phases. Hence $F = C - P + 2 = 2 - 3 + 2 = 1$: fixing $T$ uniquely locks $P_{\\text{CO}_2}$.',
  },
  chemical_potential_slopes: {
    prompt:
      'For a pure substance at constant pressure, why does the chemical potential curve $\\mu(T)$ bend concave downward as temperature rises?',
    options: [
      'Because molar volume $V_m$ is strictly positive',
      'Because $(\\partial^2\\mu/\\partial T^2)_P = -C_{p,m}/T < 0$ for all stable phases',
      'Because molar entropy $S_m$ decreases with rising temperature',
      'Because pressure rises automatically inside an open vessel',
    ],
    correctIndex: 1,
    explanation:
      'Since $(\\partial\\mu/\\partial T)_P = -S_m$, differentiating again yields $(\\partial^2\\mu/\\partial T^2)_P = -(\\partial S_m/\\partial T)_P = -C_{p,m}/T < 0$ because thermal stability demands $C_{p,m} > 0$.',
  },
  clapeyron_clausius: {
    prompt:
      'Near the triple point of a pure substance, how do the slopes $d\\ln P/d(1/T)$ of the sublimation and vaporization curves compare?',
    options: [
      'Vaporization is steeper because liquid is denser than solid',
      'Sublimation is strictly steeper because $\\Delta_{\\text{sub}}H = \\Delta_{\\text{fus}}H + \\Delta_{\\text{vap}}H > \\Delta_{\\text{vap}}H$',
      'Both curves have identical slope because both produce the same vapor',
      'Sublimation has a positive slope while vaporization is negative',
    ],
    correctIndex: 1,
    explanation:
      'By Clausius–Clapeyron, $d\\ln P/d(1/T) = -\\Delta H_m/R$. Because $\\Delta_{\\text{fus}}H_m > 0$, Hess’s law forces $\\Delta_{\\text{sub}}H_m > \\Delta_{\\text{vap}}H_m$, giving sublimation the steeper negative slope on a $\\ln P$ vs. $1/T$ plot.',
  },

  // Chapter 02 — Solutions, Activity & Colligative Laws
  raoult_henry_standard_states: {
    prompt:
      'A binary mixture exhibits strong positive deviations from Raoult’s law ($\\Omega > 0$). How does the solute’s Henry’s law constant $k_{H,1}$ compare with its pure vapor pressure $p_1^*$?',
    options: [
      '$k_{H,1} < p_1^*$ because $\\gamma_1^{\\infty,R} < 1$',
      '$k_{H,1} = p_1^*$ at all temperatures',
      '$k_{H,1} > p_1^*$ because $k_{H,1} = \\gamma_1^{\\infty,R} p_1^*$ with $\\gamma_1^{\\infty,R} = e^{\\Omega/RT} > 1$',
      'The sign of $k_{H,1} - p_1^*$ depends on whether $p_1^* > p_2^*$',
    ],
    correctIndex: 2,
    explanation:
      'In a regular solution, $\\ln\\gamma_1^R = (\\Omega/RT)(1 - x_1)^2$. At infinite dilution ($x_1 \\to 0$), $\\gamma_1^{\\infty,R} = e^{\\Omega/RT} > 1$, pushing the initial tangent slope $k_{H,1} = \\gamma_1^{\\infty,R} p_1^*$ strictly above $p_1^*$.',
  },
  gas_solubility_supercritical: {
    prompt:
      'For a sparingly soluble gas dissolving exothermically in water ($\\Delta_{\\text{sol}}H < 0$), how does its equilibrium concentration change when you double partial pressure $p_g$ and warm the water?',
    options: [
      'Doubles with $2p_g$, and increases with rising $T$',
      'Doubles with $2p_g$, and decreases with rising $T$',
      'Halves with $2p_g$, and decreases with rising $T$',
      'Remains independent of $T$ as long as $p_g$ is constant',
    ],
    correctIndex: 1,
    explanation:
      'By Henry’s law ($c_g = k_H(T) p_g$), doubling $p_g$ doubles $c_g$ at constant $T$. Because $\\Delta_{\\text{sol}}H < 0$, Le Chatelier’s principle and the van ’t Hoff equation force $k_H(T)$ to fall exponentially as $T$ rises.',
  },
  colligative_properties_molar_mass: {
    prompt:
      'Benzoic acid dimerizes in benzene ($2\\text{A} \\rightleftharpoons \\text{A}_2$) with degree of association $\\alpha = 0.80$. What is its van ’t Hoff factor $i$ and how does $M_{\\text{obs}}$ compare with $M_{\\text{true}}$?',
    options: [
      '$i = 1.80$, so $M_{\\text{obs}} < M_{\\text{true}}$',
      '$i = 0.60$, so $M_{\\text{obs}} = M_{\\text{true}}/0.60 > M_{\\text{true}}$',
      '$i = 0.40$, so $M_{\\text{obs}} = 0.40\\,M_{\\text{true}}$',
      '$i = 0.80$, so $M_{\\text{obs}} = M_{\\text{true}}/0.80$',
    ],
    correctIndex: 1,
    explanation:
      'For dimerization ($n = 2$), $i = 1 - (1 - 1/2)\\alpha = 1 - 0.40 = 0.60$. Fewer independent solute particles produce a smaller $\\Delta T_f$, making the apparent molar mass $M_{\\text{obs}} = M_{\\text{true}}/0.60 \\approx 1.67\\,M_{\\text{true}}$.',
  },
  colligative_excess_functions: {
    prompt:
      'An experimental mixture obeys $G_m^E = x_1 x_2(a - bT)$ with $a, b > 0$. What are its excess entropy $S_m^E$ and excess enthalpy $H_m^E$?',
    options: [
      '$S_m^E = -b x_1 x_2$ and $H_m^E = a x_1 x_2$',
      '$S_m^E = +b x_1 x_2$ and $H_m^E = a x_1 x_2$',
      '$S_m^E = 0$ and $H_m^E = (a - bT) x_1 x_2$',
      '$S_m^E = +b x_1 x_2$ and $H_m^E = (a - 2bT) x_1 x_2$',
    ],
    correctIndex: 1,
    explanation:
      'From $S_m^E = -(\\partial G_m^E/\\partial T)_{P,x} = +b x_1 x_2$, we immediately recover $H_m^E = G_m^E + TS_m^E = (a - bT + bT)x_1 x_2 = a x_1 x_2$.',
  },

  nernst_distribution_extraction: {
    prompt:
      'A solute has partition coefficient $K_D = c_{\\text{org}}/c_{\\text{aq}} = 4.0$. Comparing one single extraction with $100\\,\\text{mL}$ ether versus two sequential extractions with $50\\,\\text{mL}$ each from $100\\,\\text{mL}$ aqueous solution, which extracts more?',
    options: [
      'Both extract exactly $80.0\\%$ because total ether volume is $100\\,\\text{mL}$',
      'Single $100\\,\\text{mL}$ extracts $88.9\\%$ vs. $80.0\\%$ for two portions',
      'Two $50\\,\\text{mL}$ portions extract $88.9\\%$ vs. $80.0\\%$ for one $100\\,\\text{mL}$ wash',
      'Two $50\\,\\text{mL}$ portions extract $96.0\\%$ vs. $80.0\\%$ for one wash',
    ],
    correctIndex: 2,
    explanation:
      'Single wash: $f_1 = 100/(100 + 4\\times 100) = 0.200$ ($80.0\\%$ extracted). Two washes: $f_2 = [100/(100 + 4\\times 50)]^2 = (1/3)^2 = 0.111$ ($88.9\\%$ extracted).',
  },

  // Chapter 03 — Gibbs Landscapes & Convex Hulls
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

  // Chapter 04 — Binary Projections & Non-Ideal Extremes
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
  theoretical_plates_mccabe_thiele: {
    prompt:
      'On a McCabe–Thiele $y$–$x$ diagram, how does switching from total reflux ($R = \\infty$) to a finite reflux ratio ($R = 2.0$) change the number of theoretical plates needed for the same separation?',
    options: [
      'Decreases the plates needed because the operating line gets steeper',
      'Increases the plates needed because the operating line moves closer to the equilibrium curve',
      'Leaves the plate count identical because $\\alpha$ is unchanged',
      'Allows the distillation to cross a minimum-boiling azeotrope',
    ],
    correctIndex: 1,
    explanation:
      'Total reflux ($y = x$) gives the widest possible vertical gap between operating line and equilibrium curve, achieving the Fenske minimum $N_{\\min}$. Finite $R$ raises the operating line toward $y_{\\text{eq}}(x)$, shrinking each step and requiring more plates.',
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

  // Chapter 05 — Solid-Liquid Topologies & Compounds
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

  // Chapter 06 — Ternary Gibbs Triangles & Tie-Simplices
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

/**
 * Second Olympiad-level practice question for every lemma so learners can
 * drill multiple angles of each concept (total 28 interactive MCQs).
 */
export const LEMMA_BONUS_QUESTIONS: Record<string, LemmaQuestion> = {
  gibbs_phase_rule: {
    prompt:
      'On a constant-pressure binary $T$–$x$ phase diagram ($C = 2$), how many degrees of freedom remain at a three-phase eutectic horizontal line?',
    options: ['$F_{\\text{cond}} = 2$', '$F_{\\text{cond}} = 1$', '$F_{\\text{cond}} = 0$ (isothermal)', '$F_{\\text{cond}} = -1$'],
    correctIndex: 2,
    explanation:
      'With pressure already fixed, the condensed phase rule is $F_{\\text{cond}} = C - P + 1 = 2 - 3 + 1 = 0$. Temperature and all three phase compositions are locked until one phase disappears.',
  },
  chemical_potential_slopes: {
    prompt:
      'For a substance whose solid is less dense than its liquid ($V_s > V_\\ell$), raising pressure at fixed temperature near $T_m$ causes:',
    options: [
      '$\\mu_s$ to rise more than $\\mu_\\ell$, favoring melting',
      '$\\mu_\\ell$ to rise more than $\\mu_s$, favoring freezing',
      'Both $\\mu_s$ and $\\mu_\\ell$ to drop equally',
      'No change in $\\mu_s - \\mu_\\ell$ because both are condensed phases',
    ],
    correctIndex: 0,
    explanation:
      'From $(\\partial\\mu/\\partial P)_T = V_m$, the phase with larger molar volume rises faster under compression. Because $V_s > V_\\ell$, $\\mu_s$ rises above $\\mu_\\ell$, stabilizing the liquid and lowering $T_m$.',
  },
  clapeyron_clausius: {
    prompt:
      'By how much does pressure affect the boiling temperature compared to the melting temperature of a typical molecular liquid?',
    options: [
      'Roughly identically because both involve similar $\\Delta S_m$',
      'Melting shifts much more strongly because $\\Delta_{\\text{fus}}H < \\Delta_{\\text{vap}}H$',
      'Boiling shifts orders of magnitude more strongly because $\\Delta_{\\text{vap}}V \\gg \\Delta_{\\text{fus}}V$',
      'Neither shifts above the triple point',
    ],
    correctIndex: 2,
    explanation:
      'By the inverted Clapeyron law $dT/dP = T\\Delta V_m/\\Delta H_m$, vapor occupies $\\sim 10^3\\times$ more volume per mole than liquid or solid, making $dT_b/dP$ roughly three orders of magnitude larger than $dT_m/dP$.',
  },
  raoult_henry_standard_states: {
    prompt:
      'When switching a solute’s reference state from Raoult to Henry, what happens to the actual partial pressure $p_1$ and chemical potential $\\mu_1$ of a real mixture at $x_1 = 0.25$?',
    options: [
      'Both increase by a factor of $\\gamma_1^{\\infty,R}$',
      'Both remain strictly identical; only $\\gamma_1$ and $\\mu_1^\\circ$ rescale inversely',
      '$\\mu_1$ stays identical while $p_1$ scales by $k_{H,1}/p_1^*$',
      'They match only when $\\Omega = 0$',
    ],
    correctIndex: 1,
    explanation:
      'Reference states are mathematical bookkeeping choices. Shifting $\\mu_1^\\circ$ upward by $+RT\\ln\\gamma_1^{\\infty,R}$ divides $\\gamma_1$ by $\\gamma_1^{\\infty,R}$ so that $\\mu_1 = \\mu_1^\\circ + RT\\ln(\\gamma_1 x_1)$ and $p_1$ stay invariant.',
  },
  gas_solubility_supercritical: {
    prompt:
      'Which statement correctly describes a pure substance held strictly above both its critical temperature $T_c$ and critical pressure $P_c$?',
    options: [
      'Liquid and gas coexist in equilibrium across a flat horizontal meniscus',
      'Only one homogeneous supercritical fluid exists; $\\Delta_{\\text{vap}}H = 0$ and $\\Delta_{\\text{vap}}V = 0$',
      'Raising pressure above $P_c$ always condenses the vapor by boiling',
      'The Clausius–Clapeyron equation becomes exact above $T_c$',
    ],
    correctIndex: 1,
    explanation:
      'The vaporization curve terminates at $(T_c, P_c)$. Beyond both critical coordinates, no phase boundary separates liquid and gas; density varies smoothly without boiling.',
  },
  colligative_properties_molar_mass: {
    prompt:
      'Why is osmotic pressure $\\Pi$ strongly preferred over freezing-point depression $\\Delta T_f$ when determining the molar mass of a protein ($M \\approx 50\\,\\text{kg/mol}$)?',
    options: [
      'Because proteins dissociate into thousands of ions in water',
      'Because even a tiny $10^{-4}\\,\\text{mol/L}$ solution gives a measurable $\\Pi$ of several millibar, whereas $\\Delta T_f < 0.001\\,\\text{K}$',
      'Because $\\Pi$ depends on mass concentration independent of $M$',
      'Because $K_f$ becomes negative for macromolecules',
    ],
    correctIndex: 1,
    explanation:
      'At $298\\,\\text{K}$, $10^{-4}\\,\\text{mol/L}$ gives $\\Pi \\approx 2.5\\,\\text{mbar}$ (about $2.5\\,\\text{cm}$ of water column, easily measured), while $\\Delta T_f \\approx 0.00019\\,\\text{K}$ is buried in thermometer noise.',
  },
  colligative_excess_functions: {
    prompt:
      'A solution contains $0.10\\,\\text{mol/kg}$ of a weak binary electrolyte $AB$ that is $50\\%$ dissociated in water. What is its effective van ’t Hoff factor $i$?',
    options: ['$1.00$', '$1.25$', '$1.50$', '$2.00$'],
    correctIndex: 2,
    explanation:
      'For $AB \\rightleftharpoons A^+ + B^-$ ($\\nu = 2$) with degree of dissociation $\\alpha = 0.50$, $i = 1 + (\\nu - 1)\\alpha = 1 + (1)(0.50) = 1.50$.',
  },
  nernst_distribution_extraction: {
    prompt:
      'A weak monoprotic acid $\\text{HA}$ ($\\text{p}K_a = 4.2$) extracts into ether as neutral $\\text{HA}$ with $K_D = 10$. What happens to the effective distribution ratio $D = c_{\\text{tot,org}}/c_{\\text{tot,aq}}$ if the aqueous phase is buffered at $\\text{pH} = 6.2$?',
    options: [
      '$D$ rises to $100$ because $\\text{A}^-$ extracts faster',
      '$D$ stays equal to $10$',
      '$D$ drops sharply to $10 / (1 + 10^{6.2-4.2}) \\approx 0.099$',
      '$D$ drops identically to zero',
    ],
    correctIndex: 2,
    explanation:
      'At $\\text{pH} = \\text{p}K_a + 2$, $99\\%$ of the acid is ionized as $\\text{A}^-$ in water. Only neutral $\\text{HA}$ partitions into ether, slashing $D$ to $K_D/(1 + 10^2) = 10/101 \\approx 0.099$.',
  },
  common_tangent_equality: {
    prompt:
      'When two phases coexist on a $G_m(x_B)$ curve, why does the chemical potential condition forbid simply setting $G_m^\\alpha(x_\\alpha) = G_m^\\beta(x_\\beta)$?',
    options: [
      'Because $G_m$ can be negative for only one of the phases',
      'Because equal heights only guarantee zero slope, which fails whenever pure-component $\\mu_A^\\circ \\neq \\mu_B^\\circ$',
      'Because molar Gibbs energy cannot be defined for mixtures',
      'Because $x_\\alpha + x_\\beta$ must equal $1$',
    ],
    correctIndex: 1,
    explanation:
      'Equilibrium requires equal *tangent slopes* and equal *axis intercepts* ($\\mu_A^\\alpha = \\mu_A^\\beta$ and $\\mu_B^\\alpha = \\mu_B^\\beta$). Equal curve heights ignore slope matching and fail for any asymmetric system.',
  },
  spinodal_binodal_decomposition: {
    prompt:
      'At an upper critical solution temperature (UCST) of a binary mixture, which pair of derivatives vanishes simultaneously?',
    options: [
      '$G_m\' = 0$ and $G_m\'\' = 0$',
      '$G_m\'\' = 0$ and $G_m\'\'\' = 0$ (with $G_m^{(4)} > 0$)',
      '$G_m\'\' = 0$ and $G_m\'\'\' < 0$',
      '$H_m^E = 0$ and $S_m^E = 0$',
    ],
    correctIndex: 1,
    explanation:
      'At the critical consolute point, the two spinodal inflection roots ($G_m\'\' = 0$) coalesce at a local minimum of $G_m\'\'$, forcing $G_m\'\'\' = 0$ and $G_m^{(4)} > 0$ for stability.',
  },
  gibbs_duhem_slope_constraint: {
    prompt:
      'For an experimental VLE dataset to pass the Redlich–Kister area test at constant $T$, the integral $\\int_0^1 \\ln(\\gamma_1/\\gamma_2)\\,dx_1$ must equal:',
    options: ['$+1$', '$\\Omega/(RT)$', '$0$', '$\\ln(p_1^*/p_2^*)$'],
    correctIndex: 2,
    explanation:
      'Since $d(G_m^E/RT)/dx_1 = \\ln(\\gamma_1/\\gamma_2)$ and pure components have $G_m^E(0) = G_m^E(1) = 0$, the fundamental theorem of calculus forces the integral to equal identically $0$.',
  },
  tie_line_lever_rule: {
    prompt:
      'A weight-percent (wt%) binary diagram shows $z = 30\\,\\text{wt\\%}\\,B$, with equilibrium tie endpoints $x_\\alpha = 10\\,\\text{wt\\%}$ and $x_\\beta = 60\\,\\text{wt\\%}$. The lever rule gives:',
    options: [
      '40 mol% $\\beta$ and 60 mol% $\\alpha$',
      '40 wt% $\\beta$ and 60 wt% $\\alpha$',
      '60 wt% $\\beta$ and 40 wt% $\\alpha$',
      'Equal masses of $\\alpha$ and $\\beta$',
    ],
    correctIndex: 1,
    explanation:
      'Using weight-percent axes gives *mass* fractions: $w_\\beta = (30 - 10)/(60 - 10) = 20/50 = 0.40$ (40 wt%) and $w_\\alpha = 60\\,\\text{wt\\%}$.',
  },
  azeotrope_extremum_condition: {
    prompt:
      'In a steam distillation of immiscible chlorobenzene ($112.6\\,\\text{g/mol}$, $p_2^* = 0.290\\,\\text{bar}$ at $90.8\\,^\\circ\\text{C}$) with water ($18.0\\,\\text{g/mol}$, $p_1^* = 0.723\\,\\text{bar}$ at $90.8\\,^\\circ\\text{C}$), the distillate boils at a temperature:',
    options: [
      'Strictly between the normal boiling points of water and the organic liquid',
      'Higher than both pure liquids because total pressure adds',
      'Strictly lower than the normal boiling points of both pure liquids',
      'Equal to $373.15\\,\\text{K}$ regardless of $p_2^*$',
    ],
    correctIndex: 2,
    explanation:
      'Because immiscible liquids exert their full pure vapor pressures independently, $P_{\\text{tot}} = p_1^*(T) + p_2^*(T)$ reaches $1.013\\,\\text{bar}$ before either pure liquid reaches $1.013\\,\\text{bar}$ alone.',
  },
  theoretical_plates_mccabe_thiele: {
    prompt:
      'An ideal mixture ($\\alpha = 2.50$) is distilled at total reflux from $x_B = 0.20$ to $x_D = 0.90$. What does the Fenske equation give for $N_{\\min}$ (including reboiler)?',
    options: ['$1.95$ stages', '$2.91$ stages', '$3.91$ stages ($4$ whole stages)', '$6.25$ stages'],
    correctIndex: 2,
    explanation:
      '$N_{\\min} = \\ln[(0.90/0.10)(0.80/0.20)] / \\ln(2.50) = \\ln(36)/0.9163 = 3.91$, meaning $4$ whole theoretical stages (3 column plates plus the reboiler).',
  },
  rayleigh_differential_distillation: {
    prompt:
      'Starting from a liquid composition slightly richer in component 1 than a *minimum-boiling* azeotrope ($x_1 > x_{\\text{az}}$), where does the still residue move during simple distillation?',
    options: [
      'Toward $x_{\\text{az}}$, stopping exactly at the azeotrope',
      'Away from $x_{\\text{az}}$ toward pure component 1',
      'Across $x_{\\text{az}}$ toward pure component 2',
      'It remains fixed because $y_1 = x_1$',
    ],
    correctIndex: 1,
    explanation:
      'The vapor is always closer to the minimum-boiling azeotrope than the liquid; removing it continuously pushes the remaining liquid *away* from $x_{\\text{az}}$ toward the higher-boiling pure limit ($x_1 \\to 1$).',
  },
  schroder_van_laar_liquidus: {
    prompt:
      'A real binary mixture forms pure solids with no solid solution, yet its measured eutectic temperature lies *below* the Schröder–van Laar prediction. This indicates:',
    options: [
      'Strong negative deviations from Raoult’s law ($\\gamma_i < 1$, attractive $A$–$B$ interactions)',
      'Strong positive deviations from Raoult’s law ($\\gamma_i > 1$, repulsive $A$–$B$ interactions)',
      'An error in $\\Delta_{\\text{fus}}H_A$ unit conversion',
      'Complete solid solubility',
    ],
    correctIndex: 0,
    explanation:
      'From $\\ln(\\gamma_i x_i) = -\\frac{\\Delta_{\\text{fus}}H_i}{R}(1/T - 1/T_{m,i})$, when $\\gamma_i < 1$ a larger liquid mole fraction $x_i$ is needed at any $T$, pushing both liquidus branches downward and lowering $T_E$.',
  },
  eutectic_peritectic_tammann: {
    prompt:
      'What does the apex composition of a Tammann thermal-arrest triangle identify in a *peritectic* reaction $L(x_P) + \\beta(x_\\beta) \\to AB(x_{AB})$?',
    options: [
      'The peritectic liquid composition $x_P$',
      'The terminal solid solubility limit $x_\\beta$',
      'The stoichiometry of the newly formed compound $x_{AB}$',
      'The midpoint $\\frac{1}{2}(x_P + x_\\beta)$',
    ],
    correctIndex: 2,
    explanation:
      'The maximum amount of peritectic reaction occurs when neither $L(x_P)$ nor $\\beta(x_\\beta)$ is left in excess—meaning the overall composition equals the exact product stoichiometry $x_{AB}$.',
  },
  congruent_vs_incongruent_melting: {
    prompt:
      'A binary system $A$–$B$ contains a single *congruently* melting compound $AB$. How many eutectic invariant points appear in the full $T$–$x$ diagram (assuming no solid-state decomposition)?',
    options: ['Zero', 'One', 'Two (one in $A$–$AB$ and one in $AB$–$B$)', 'Three'],
    correctIndex: 2,
    explanation:
      'A congruently melting compound acts like a pure vertical component line, splitting the diagram cleanly into two independent binary eutectic sub-diagrams: $A$–$AB$ and $AB$–$B$.',
  },
  ternary_tie_simplices_alkemade: {
    prompt:
      'In a ternary tie-triangle with vertices $\\mathbf{p}_1, \\mathbf{p}_2, \\mathbf{p}_3$, a mixture $\\mathbf{z}$ lies right along the edge connecting $\\mathbf{p}_1$ and $\\mathbf{p}_2$. What is the phase fraction $f_3$?',
    options: ['$f_3 = 1/3$', '$f_3 = 0$', '$f_3 = 1/2$', 'Indeterminate'],
    correctIndex: 1,
    explanation:
      'By the area lever rule $f_3 = \\operatorname{Area}(\\mathbf{z}, \\mathbf{p}_1, \\mathbf{p}_2)/\\operatorname{Area}(\\mathbf{p}_1, \\mathbf{p}_2, \\mathbf{p}_3)$, collinearity collapses the opposite sub-triangle area to zero, giving $f_3 = 0$.',
  },
};
