import type {ChapterId} from './ichoSpec';

export interface SolutionStep {
  part: string;
  explanation: string;
  equation?: string;
  answer: string;
}

export interface SolvedProblem {
  id: string;
  code: string;
  title: string;
  level: 'Preparatory' | 'National Final' | 'IChO Gold';
  context: string;
  parts: string[];
  solutionSteps: SolutionStep[];
  examinerNote: string;
}

/**
 * Eighteen verified multi-part IChO-style phase equilibria problems
 * (three per chapter across Chapters 01–06).
 * All numerical values verified with R = 8.314462618 J/(mol·K).
 */
export const SOLVED_PROBLEMS: Record<ChapterId, SolvedProblem[]> = {
  pure_phase_boundaries: [
    {
      id: 'p01_phase_rule',
      code: 'Problem 1.0',
      title: 'Counting Components, Phases & Degrees of Freedom',
      level: 'Preparatory',
      context:
        'Apply the Gibbs phase rule $F = C - P + 2$ (with $C = N - R - S$) to three classic equilibrium systems in closed vessels.',
      parts: [
        'Pure water at its triple point (ice + liquid water + water vapor).',
        'Thermal decomposition of solid $\\text{CaCO}_3$ started from pure $\\text{CaCO}_3$: $\\text{CaCO}_3\\text{(s)} \\rightleftharpoons \\text{CaO(s)} + \\text{CO}_2\\text{(g)}$.',
        'Thermal decomposition of solid $\\text{NH}_4\\text{Cl}$ into an evacuated bulb: $\\text{NH}_4\\text{Cl(s)} \\rightleftharpoons \\text{NH}_3\\text{(g)} + \\text{HCl(g)}$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'One chemical species, no reactions, three coexisting phases.',
          equation: 'C = 1,\\quad P = 3 \\implies F = 1 - 3 + 2 = 0',
          answer: 'Invariant: both T = 273.16 K and P = 6.12 mbar are fixed uniquely',
        },
        {
          part: '(b)',
          explanation: 'Three species ($N = 3$), one reaction ($R = 1$), no extra intensive constraint ($S = 0$); two distinct solids plus one gas phase ($P = 3$).',
          equation: 'C = 3 - 1 = 2,\\quad P = 3 \\implies F = 2 - 3 + 2 = 1',
          answer: 'Univariant: fixing T uniquely determines the equilibrium CO₂ pressure',
        },
        {
          part: '(c)',
          explanation: 'Starting from pure $\\text{NH}_4\\text{Cl}$ in vacuum enforces equal gas mole fractions $p_{\\text{NH}_3} = p_{\\text{HCl}}$, adding $S = 1$.',
          equation: 'C = 3 - 1 - 1 = 1,\\quad P = 2 \\implies F = 1 - 2 + 2 = 1',
          answer: 'Univariant: acts like a one-component sublimation curve',
        },
      ],
      examinerNote:
        'Always check whether a solid decomposes into *one* gas (like $\\text{CO}_2$) or *two* gases in an evacuated container (like $\\text{NH}_3 + \\text{HCl}$): the extra stoichiometric equality $p_1 = p_2$ adds $S = 1$.',
    },
    {
      id: 'p01_ice_clapeyron',
      code: 'Problem 1.1',
      title: 'High-Pressure Melting Depression of Ice via Clapeyron',
      level: 'Preparatory',
      context:
        'At $T_m = 273.15\\text{ K}$ and $1.00\\text{ bar}$, water ($M = 18.015\\text{ g/mol}$) has $\\Delta_{\\text{fus}}H_m = 6.008\\text{ kJ/mol}$, ice density $\\rho_s = 0.9167\\text{ g/cm}^3$, and liquid density $\\rho_\\ell = 0.9998\\text{ g/cm}^3$.',
      parts: [
        'Calculate the molar volume change on melting $\\Delta_{\\text{fus}}V_m$ (in $\\text{cm}^3/\\text{mol}$).',
        'Determine the exact Clapeyron coexistence slope $dP/dT$ (in $\\text{bar/K}$) and its inverse $dT_m/dP$ (in $\\text{K/bar}$).',
        'Estimate the melting temperature of ice at $P = 100\\text{ bar}$, assuming constant $\\Delta H_m$ and $\\Delta V_m$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Convert densities to molar volumes via $V_m = M/\\rho$ and subtract solid from liquid.',
          equation:
            'V_s = \\frac{18.015}{0.9167} = 19.652\\,\\text{cm}^3/\\text{mol}, \\quad V_\\ell = \\frac{18.015}{0.9998} = 18.019\\,\\text{cm}^3/\\text{mol}',
          answer: 'Δ_fus V_m = −1.633 cm³/mol  (−1.633 × 10⁻⁶ m³/mol)',
        },
        {
          part: '(b)',
          explanation:
            'Substitute SI units ($\\text{J/mol}$, $\\text{m}^3/\\text{mol}$) into the exact Clapeyron relation, then convert $\\text{Pa}$ to $\\text{bar}$ ($1\\text{ bar} = 10^5\\text{ Pa}$).',
          equation:
            '\\frac{dP}{dT} = \\frac{6008}{273.15 \\times (-1.6334\\times 10^{-6})} = -1.347\\times 10^7\\,\\text{Pa/K} = -134.7\\,\\text{bar/K}',
          answer: 'dP/dT = −134.7 bar/K,  dT_m/dP = −0.00743 K/bar',
        },
        {
          part: '(c)',
          explanation:
            'Multiply $dT_m/dP$ by the pressure jump $\\Delta P = 100 - 1 = 99\\text{ bar}$.',
          equation:
            'T_m(100\\text{ bar}) = 273.15 + 99 \\times (-0.007426) = 272.41\\,\\text{K}',
          answer: 'T_m ≈ 272.41 K  (−0.74 °C)',
        },
      ],
      examinerNote:
        'A classic Olympiad misconception is that ice-skating melts ice purely by pressure: even $100\\text{ bar}$ shifts $T_m$ by less than $1\\text{ K}$! Frictional heating and quasi-liquid surface layers dominate.',
    },
    {
      id: 'p01_triple_point',
      code: 'Problem 1.2',
      title: 'Triple Point & Enthalpies from Vapor-Pressure Equations',
      level: 'National Final',
      context:
        'A pure molecular crystal obeys the empirical Clausius–Clapeyron vapor-pressure equations $\\ln(P/\\text{bar}) = 17.5 - 6100/T$ over the solid and $\\ln(P/\\text{bar}) = 13.8 - 5000/T$ over the liquid (with $T$ in kelvin).',
      parts: [
        'Find the triple-point temperature $T_{\\text{tp}}$ and pressure $P_{\\text{tp}}$.',
        'Calculate $\\Delta_{\\text{sub}}H_m$, $\\Delta_{\\text{vap}}H_m$, and $\\Delta_{\\text{fus}}H_m$ (in $\\text{kJ/mol}$).',
        'Predict whether the substance melts or sublimes when heated slowly at $P = 0.020\\text{ bar}$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'At the triple point both vapor-pressure curves share identical $(T, P)$; equate the two expressions for $\\ln P$.',
          equation:
            '17.5 - \\frac{6100}{T_{\\text{tp}}} = 13.8 - \\frac{5000}{T_{\\text{tp}}} \\implies T_{\\text{tp}} = \\frac{1100}{3.7} = 297.3\\,\\text{K}',
          answer: 'T_tp = 297.3 K,  P_tp = exp(17.5 − 6100/297.3) = 0.0489 bar',
        },
        {
          part: '(b)',
          explanation:
            'Match slopes $-\\Delta H_m/R$ and apply Hess’s law $\\Delta_{\\text{fus}}H_m = \\Delta_{\\text{sub}}H_m - \\Delta_{\\text{vap}}H_m$.',
          equation:
            '\\Delta_{\\text{sub}}H_m = 6100R = 50.72,\\quad \\Delta_{\\text{vap}}H_m = 5000R = 41.57\\,\\text{kJ/mol}',
          answer: 'Δ_sub H = 50.72,  Δ_vap H = 41.57,  Δ_fus H = 9.15 kJ/mol',
        },
        {
          part: '(c)',
          explanation:
            'Compare the applied pressure against $P_{\\text{tp}} = 0.0489\\text{ bar}$.',
          equation:
            '0.020\\,\\text{bar} < P_{\\text{tp}} = 0.0489\\,\\text{bar}',
          answer: 'The liquid phase is unstable at 0.020 bar — solid sublimes directly to gas',
        },
      ],
      examinerNote:
        'Check which equation is sublimation simply by comparing slopes: the steeper negative slope ($6100 > 5000$) must always belong to the solid–vapor branch.',
    },
    {
      id: 'p01_mu_crossings',
      code: 'Problem 1.3',
      title: 'Quantifying Asymmetric Pressure Shifts of μ(T) Planes',
      level: 'IChO Gold',
      context:
        'At $1.00\\text{ bar}$, a substance melts at $T_m = 300.0\\text{ K}$ and boils at $T_b = 400.0\\text{ K}$. Its molar entropies are $S_s = 40.0$, $S_\\ell = 70.0$, and $S_g = 170.0\\text{ J mol}^{-1}\\text{ K}^{-1}$; condensed molar volumes are $V_s = 20.0$ and $V_\\ell = 22.0\\text{ cm}^3/\\text{mol}$.',
      parts: [
        'Calculate $\\Delta_{\\text{fus}}H_m$ and $\\Delta_{\\text{vap}}H_m$ at $1.00\\text{ bar}$.',
        'Compute the new melting temperature $T_m$ when pressure increases to $10.0\\text{ bar}$.',
        'Compute the new boiling temperature $T_b$ at $10.0\\text{ bar}$ via Clausius–Clapeyron and contrast $|\\Delta T_b|$ with $|\\Delta T_m|$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Multiply each transition entropy change by its equilibrium temperature at $1.00\\text{ bar}$.',
          equation:
            '\\Delta_{\\text{fus}}H_m = 30.0 \\times 300 = 9.00\\,\\text{kJ/mol}, \\quad \\Delta_{\\text{vap}}H_m = 100.0 \\times 400 = 40.0\\,\\text{kJ/mol}',
          answer: 'Δ_fus H = 9.00 kJ/mol,  Δ_vap H = 40.0 kJ/mol',
        },
        {
          part: '(b)',
          explanation:
            'Apply the linear Clapeyron shift across $\\Delta P = +9.00\\text{ bar} = 9.00\\times 10^5\\text{ Pa}$.',
          equation:
            '\\Delta T_m = \\frac{\\Delta P\\,\\Delta_{\\text{fus}}V_m}{\\Delta_{\\text{fus}}S_m} = \\frac{9.00\\times 10^5 \\times 2.0\\times 10^{-6}}{30.0} = +0.060\\,\\text{K}',
          answer: 'T_m(10 bar) = 300.06 K  (shift: +0.06 K)',
        },
        {
          part: '(c)',
          explanation:
            'Solve Clausius–Clapeyron for $T_b$ at $P_2 = 10.0\\text{ bar}$.',
          equation:
            '\\frac{1}{T_b} = \\frac{1}{400} - \\frac{8.3145}{40000}\\ln(10) = 0.0020214\\,\\text{K}^{-1} \\implies T_b = 494.7\\,\\text{K}',
          answer: 'T_b(10 bar) = 494.7 K  (shift: +94.7 K, ~1580× larger than ΔT_m)',
        },
      ],
      examinerNote:
        'This exact calculation justifies why solid–liquid lines look nearly vertical on $P$–$T$ diagrams and why condensed-phase thermodynamics treats $\\mu_s, \\mu_\\ell$ as nearly pressure-independent below $\\sim 100\\text{ bar}$.',
    },
    {
      id: 'p01_supercritical_co2',
      code: 'Problem 1.4',
      title: 'Bypassing Boiling via the Supercritical Fluid Region',
      level: 'National Final',
      context:
        'Carbon dioxide has a triple point at $(216.6\\text{ K},\\; 5.18\\text{ bar})$ and a critical point at $(304.1\\text{ K},\\; 73.8\\text{ bar})$. Consider a sample initially stored as liquid $\\text{CO}_2$ at $(290\\text{ K},\\; 65\\text{ bar})$.',
      parts: [
        'Describe the phase transitions observed if you keep $P = 65\\text{ bar}$ constant and warm the sample to $320\\text{ K}$.',
        'Design a continuous 3-step path from $(290\\text{ K},\\; 65\\text{ bar})$ to gas at $(320\\text{ K},\\; 65\\text{ bar})$ that never crosses a boiling meniscus.',
        'Explain why $\\text{CO}_2$ cannot exist as a liquid at room temperature ($298\\text{ K}$) and atmospheric pressure ($1.0\\text{ bar}$).',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Because $P = 65\\text{ bar}$ sits strictly between $P_{\\text{tp}}$ and $P_c$, the horizontal warming path crosses the liquid–vapor coexistence line.',
          equation: 'P_{\\text{tp}} (5.18) < 65\\text{ bar} < P_c (73.8)',
          answer: 'Sharp boiling transition occurs with a visible meniscus and latent heat Δ_vap H > 0',
        },
        {
          part: '(b)',
          explanation: 'Route clockwise above $(T_c, P_c)$ through the homogeneous supercritical fluid (SCF) domain.',
          equation: '(290, 65) \\xrightarrow{\\text{compress}} (290, 85) \\xrightarrow{\\text{heat}} (320, 85) \\xrightarrow{\\text{depressurize}} (320, 65)',
          answer: 'Liquid converts smoothly to gas with zero meniscus and zero phase boundary crossing',
        },
        {
          part: '(c)',
          explanation: 'Compare $1.0\\text{ bar}$ against the triple-point pressure $P_{\\text{tp}} = 5.18\\text{ bar}$.',
          equation: '1.0\\text{ bar} < P_{\\text{tp}} = 5.18\\text{ bar}',
          answer: 'Liquid CO₂ is thermodynamically unstable below 5.18 bar; dry ice sublimes directly',
        },
      ],
      examinerNote:
        'Supercritical drying uses this exact clockwise detour around $(T_c, P_c)$ to evacuate liquid from delicate aerogels without capillary surface-tension collapse!',
    },
  ],

  solutions_activity: [
    {
      id: 'p02_benzoic_dimerization',
      code: 'Problem 2.0',
      title: 'Molar Mass & Dimerization from Freezing-Point Depression',
      level: 'Preparatory',
      context:
        'Dissolving $2.44\\text{ g}$ of benzoic acid ($M_{\\text{true}} = 122.12\\text{ g/mol}$) in $100.0\\text{ g}$ of pure benzene ($K_f = 5.12\\text{ K kg mol}^{-1}$) lowers the freezing point by $\\Delta T_f = 0.562\\text{ K}$.',
      parts: [
        'Calculate the apparent molar mass $M_{\\text{obs}}$ assuming no association or dissociation ($i = 1$).',
        'Determine the experimental van ’t Hoff factor $i$.',
        'Compute the degree of dimerization $\\alpha$ for $2\\text{C}_6\\text{H}_5\\text{COOH} \\rightleftharpoons (\\text{C}_6\\text{H}_5\\text{COOH})_2$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Rearrange $\\Delta T_f = K_f (w_2 / M_{\\text{obs}}) / w_1$ with $w_1 = 0.1000\\text{ kg}$.',
          equation: 'M_{\\text{obs}} = \\frac{5.12 \\times 2.44}{0.1000 \\times 0.562} = 222.3\\,\\text{g/mol}',
          answer: 'M_obs = 222.3 g/mol (nearly double the monomer mass)',
        },
        {
          part: '(b)',
          explanation: 'Take the ratio of true monomer molar mass to apparent molar mass.',
          equation: 'i = \\frac{M_{\\text{true}}}{M_{\\text{obs}}} = \\frac{122.12}{222.3} = 0.549',
          answer: 'i = 0.549 (< 1 confirms association)',
        },
        {
          part: '(c)',
          explanation: 'For dimerization ($n = 2$), solve $i = 1 - \\alpha/2$.',
          equation: '\\alpha = 2(1 - i) = 2(1 - 0.549) = 0.901',
          answer: 'α = 0.901 (about 90.1% of benzoic acid molecules are dimerized)',
        },
      ],
      examinerNote:
        'Check your sign mentally: association *reduces* particle count, which *reduces* $\\Delta T_f$, which *inflates* the measured molar mass ($222.3 > 122.12$).',
    },
    {
      id: 'p02_standard_states',
      code: 'Problem 2.1',
      title: 'Switching Between Raoult and Henry Reference States',
      level: 'Preparatory',
      context:
        'At $T = 298.15\\text{ K}$, volatile solute $1$ has pure vapor pressure $p_1^* = 1.00\\text{ bar}$ and Henry’s law constant $k_{H,1} = 2.40\\text{ bar}$ in solvent $2$. At composition $x_1 = 0.050$, the measured equilibrium partial pressure is $p_1 = 0.114\\text{ bar}$.',
      parts: [
        'Calculate the Raoult activity coefficient $\\gamma_1^R$ and the Henry activity coefficient $\\gamma_1^H$ at $x_1 = 0.050$.',
        'Determine the infinite-dilution Raoult activity coefficient $\\gamma_1^{\\infty,R}$ and the standard-state chemical potential difference $\\mu_1^{\\circ,H} - \\mu_1^{\\circ,R}$.',
        'Verify explicitly that both standard states predict the exact same chemical potential $\\mu_1 - \\mu_1^{\\circ,R}$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Divide measured partial pressure by each reference ideal pressure ($x_1 p_1^*$ vs. $x_1 k_{H,1}$).',
          equation:
            '\\gamma_1^R = \\frac{0.114}{0.050 \\times 1.00} = 2.28, \\qquad \\gamma_1^H = \\frac{0.114}{0.050 \\times 2.40} = 0.950',
          answer: 'γ₁^R = 2.28,  γ₁^H = 0.950',
        },
        {
          part: '(b)',
          explanation:
            'Take the limit $x_1 \\to 0$ to connect the two reference slopes.',
          equation:
            '\\gamma_1^{\\infty,R} = \\frac{k_{H,1}}{p_1^*} = 2.40, \\quad \\Delta\\mu_1^\\circ = RT\\ln(2.40) = +2.170\\,\\text{kJ/mol}',
          answer: 'γ₁^(∞,R) = 2.40,  μ₁°(H) − μ₁°(R) = +2.17 kJ/mol',
        },
        {
          part: '(c)',
          explanation:
            'Sum the reference offset and activity term in the Henry convention.',
          equation:
            '\\Delta\\mu_1^\\circ + RT\\ln(0.950\\times 0.050) = RT\\ln(2.40 \\times 0.950 \\times 0.050) = RT\\ln(2.28\\times 0.050)',
          answer: 'Both give μ₁ − μ₁°(R) = −5.38 kJ/mol identically',
        },
      ],
      examinerNote:
        'Always check $\\gamma_1^R / \\gamma_1^H = 2.28 / 0.950 = 2.40 = k_{H,1}/p_1^*$. That exact ratio proves zero arithmetic slip when switching conventions.',
    },
    {
      id: 'p02_colligative_cacl2',
      code: 'Problem 2.2',
      title: 'Dissociation & Osmotic Pressure of Aqueous CaCl₂',
      level: 'National Final',
      context:
        'A dilute aqueous solution of $\\text{CaCl}_2$ ($m = 0.050\\text{ mol/kg}$, molarity $c \\approx 0.050\\text{ mol/L}$) has an experimental van ’t Hoff factor $i = 2.60$ at $298.15\\text{ K}$. For water: $K_f = 1.86\\text{ K kg mol}^{-1}$ and $K_b = 0.512\\text{ K kg mol}^{-1}$.',
      parts: [
        'Calculate the apparent degree of dissociation $\\alpha$ of $\\text{CaCl}_2$.',
        'Predict the freezing-point depression $\\Delta T_f$ and boiling-point elevation $\\Delta T_b$.',
        'Compute the osmotic pressure $\\Pi$ (in $\\text{bar}$) at $298.15\\text{ K}$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            '$\\text{CaCl}_2 \\to \\text{Ca}^{2+} + 2\\text{Cl}^-$ produces $\\nu = 3$ ions per formula unit.',
          equation:
            'i = 1 + (\\nu - 1)\\alpha \\implies \\alpha = \\frac{2.60 - 1}{3 - 1} = 0.80',
          answer: 'α = 0.80  (80% apparent dissociation)',
        },
        {
          part: '(b)',
          explanation:
            'Multiply molality by $i$ and the cryoscopic/ebullioscopic constants.',
          equation:
            '\\Delta T_f = 2.60(1.86)(0.050) = 0.242\\,\\text{K}, \\qquad \\Delta T_b = 2.60(0.512)(0.050) = 0.067\\,\\text{K}',
          answer: 'ΔT_f = 0.242 K,  ΔT_b = 0.067 K',
        },
        {
          part: '(c)',
          explanation:
            'Use $\\Pi = icRT$ with $R = 0.083145\\text{ L bar mol}^{-1}\\text{ K}^{-1}$.',
          equation:
            '\\Pi = 2.60 \\times 0.050 \\times 0.083145 \\times 298.15 = 3.22\\,\\text{bar}',
          answer: 'Π = 3.22 bar',
        },
      ],
      examinerNote:
        'Osmotic pressure is far more sensitive than $\\Delta T_f$ or $\\Delta T_b$: a mere $0.24\\text{ K}$ freezing shift corresponds to over $3\\text{ atmospheres}$ of pressure—which is why osmometry dominates molar-mass measurement of polymers and proteins.',
    },
    {
      id: 'p02_excess_functions',
      code: 'Problem 2.3',
      title: 'Separating H^E and S^E from Temperature-Dependent Non-Ideality',
      level: 'IChO Gold',
      context:
        'A liquid binary mixture has molar excess Gibbs energy $G_m^E(T, x_1) = x_1(1 - x_1)(6000 - 10T)\\text{ J/mol}$ over $280\\text{–}450\\text{ K}$.',
      parts: [
        'Derive expressions for the molar excess entropy $S_m^E$ and molar excess enthalpy $H_m^E$.',
        'Evaluate $G_m^E$, $S_m^E$, and $H_m^E$ at $T = 300\\text{ K}$ and $x_1 = 0.50$.',
        'Find the temperature at which the mixture behaves ideally ($G_m^E = 0$), and explain why mixing is still non-athermal ($H_m^E \\neq 0$) there.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Differentiate $G_m^E$ with respect to $T$ at fixed $P, x_1$, then apply $H_m^E = G_m^E + TS_m^E$.',
          equation:
            'S_m^E = -\\left(\\frac{\\partial G_m^E}{\\partial T}\\right)_{P,x} = +10\\,x_1(1 - x_1)\\,\\text{J mol}^{-1}\\text{ K}^{-1}',
          answer: 'S_m^E = 10 x₁x₂ J/(mol·K),  H_m^E = 6000 x₁x₂ J/mol',
        },
        {
          part: '(b)',
          explanation:
            'Substitute $x_1(1 - x_1) = 0.25$ and $T = 300\\text{ K}$.',
          equation:
            'G_m^E = 0.25(3000) = 750\\,\\text{J/mol}, \\quad S_m^E = 2.50\\,\\text{J mol}^{-1}\\text{ K}^{-1}, \\quad H_m^E = 1500\\,\\text{J/mol}',
          answer: 'G_m^E = +750 J/mol,  S_m^E = +2.50 J/(mol·K),  H_m^E = +1500 J/mol',
        },
        {
          part: '(c)',
          explanation:
            'Set $6000 - 10T = 0$ to locate the enthalpy–entropy compensation temperature.',
          equation:
            'T = 600\\,\\text{K} \\implies H_m^E = T S_m^E = +1500\\,\\text{J/mol} \\neq 0',
          answer: 'Ideal at T = 600 K because endothermic H^E and positive S^E cancel exactly',
        },
      ],
      examinerNote:
        'A “pseudo-ideal” point where $\\gamma_i = 1$ does NOT imply zero heat of mixing unless $G_m^E = 0$ holds across an entire temperature interval.',
    },
    {
      id: 'p02_nernst_extraction',
      code: 'Problem 2.4',
      title: 'Single vs. Repeated Solvent Extraction via Nernst Law',
      level: 'Preparatory',
      context:
        'An organic solute ($w_0 = 1.00\\text{ g}$) is dissolved in $V_1 = 100.0\\text{ mL}$ of water. Its partition coefficient into diethyl ether is $K_D = c_{\\text{ether}}/c_{\\text{water}} = 4.00$. You have a total budget of $V_2 = 100.0\\text{ mL}$ of fresh ether.',
      parts: [
        'Calculate the mass remaining in water and percentage extracted using one single $100.0\\text{ mL}$ ether wash.',
        'Repeat for two sequential $50.0\\text{ mL}$ washes and four sequential $25.0\\text{ mL}$ washes.',
        'Compute the theoretical maximum percentage extractable as $n \\to \\infty$ with the same $100.0\\text{ mL}$ total ether.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Plug $n = 1$ into the Nernst repeated-extraction relation.',
          equation: 'f_1 = \\frac{100}{100 + 4.00(100)} = 0.2000',
          answer: '0.200 g left in water (80.0% extracted)',
        },
        {
          part: '(b)',
          explanation: 'Divide total ether volume $100.0\\text{ mL}$ equally across $n$ stages.',
          equation: 'f_2 = \\left(\\frac{100}{100 + 4.00(50)}\\right)^2 = \\frac{1}{9} = 0.1111, \\qquad f_4 = \\left(\\frac{100}{100 + 4.00(25)}\\right)^4 = \\frac{1}{16} = 0.0625',
          answer: '2 × 50 mL: 88.9% extracted (0.111 g left);  4 × 25 mL: 93.8% extracted (0.063 g left)',
        },
        {
          part: '(c)',
          explanation: 'Evaluate the exponential limit $\\lim_{n\\to\\infty}(1 + E/n)^{-n} = e^{-E}$ with $E = K_D V_2/V_1 = 4.00$.',
          equation: '1 - e^{-4.00} = 1 - 0.0183 = 0.9817',
          answer: 'Maximum possible recovery: 98.2% (cannot reach 100% with finite solvent)',
        },
      ],
      examinerNote:
        'Going from 1 wash to 2 washes recovers an extra $8.9\\%$; going from 2 to 4 recovers only an extra $4.9\\%$. That diminishing return explains why chemistry labs typically perform 3 extractions.',
    },
    {
      id: 'p02_gas_solubility_o2',
      code: 'Problem 2.5',
      title: 'Temperature & Pressure Effects on Aqueous Oxygen Solubility',
      level: 'National Final',
      context:
        'From the NIST Chemistry WebBook compilation (Sander), oxygen in water has Henry’s constant $k_H^\\circ = 1.30\\times 10^{-3}\\text{ mol kg}^{-1}\\text{ bar}^{-1}$ at $298.15\\text{ K}$ ($25\\,^\\circ\\text{C}$) and temperature parameter $d(\\ln k_H)/d(1/T) = 1500\\text{ K}$.',
      parts: [
        'Calculate the dissolved $\\text{O}_2$ molality and mass concentration (in $\\text{mg/kg}$) under air ($p_{\\text{O}_2} = 0.21\\text{ bar}$) at $25\\,^\\circ\\text{C}$.',
        'Determine the equilibrium $\\text{O}_2$ concentration at $5\\,^\\circ\\text{C}$ ($278.15\\text{ K}$) and at $45\\,^\\circ\\text{C}$ ($318.15\\text{ K}$).',
        'Calculate the molar enthalpy of dissolution $\\Delta_{\\text{sol}}H^\\circ$ for $\\text{O}_2$ in water.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Multiply $k_H^\\circ$ by $p_{\\text{O}_2} = 0.21\\text{ bar}$, then multiply by $M(\\text{O}_2) = 32.00\\text{ g/mol}$.',
          equation: 'm = 1.30\\times 10^{-3} \\times 0.21 = 2.73\\times 10^{-4}\\,\\text{mol/kg}',
          answer: '0.273 mmol/kg  (8.74 mg O₂ per kg water)',
        },
        {
          part: '(b)',
          explanation: 'Apply $k_H(T) = k_H^\\circ \\exp[1500(1/T - 1/298.15)]$ at both temperatures.',
          equation: 'k_H(278.15) = 1.867\\times 10^{-3}, \\qquad k_H(318.15) = 0.948\\times 10^{-3}\\,\\text{mol kg}^{-1}\\text{ bar}^{-1}',
          answer: '5 °C: 0.392 mmol/kg (12.54 mg/kg);  45 °C: 0.199 mmol/kg (6.37 mg/kg)',
        },
        {
          part: '(c)',
          explanation: 'Match $d(\\ln k_H)/d(1/T) = -\\Delta_{\\text{sol}}H^\\circ/R$.',
          equation: '\\Delta_{\\text{sol}}H^\\circ = -R \\times 1500 = -8.3145 \\times 1500 = -12.47\\,\\text{kJ/mol}',
          answer: 'Δ_sol H° = −12.5 kJ/mol (exothermic)',
        },
      ],
      examinerNote:
        'A $40\\,^\\circ\\text{C}$ warming nearly *halves* dissolved oxygen ($12.5 \\to 6.4\\text{ mg/kg}$), illustrating why thermal pollution stresses aquatic life even when atmospheric $p_{\\text{O}_2}$ is unchanged.',
    },
  ],

  gibbs_convex_hulls: [
    {
      id: 'p1_regular_lle',
      code: 'Problem 3.1',
      title: 'Extracting Interaction & Stability Limits from Coexisting Liquids',
      level: 'Preparatory',
      context:
        'Two partially miscible liquids $A$ and $B$ obey the symmetric regular-solution model $\\Delta_{\\text{mix}}G_m = RT(x_A\\ln x_A + x_B\\ln x_B) + \\Omega x_A x_B$. At $T = 320\\text{ K}$, analysis of the two separated equilibrium layers yields $x_B^\\alpha = 0.12$ and $x_B^\\beta = 0.88$. (Use $R = 8.3145\\text{ J mol}^{-1}\\text{ K}^{-1}$.)',
      parts: [
        'Calculate the dimensionless ratio $\\Omega/(RT)$ and the molar interaction parameter $\\Omega$ (in kJ/mol).',
        'Determine the upper critical solution temperature $T_c$ above which $A$ and $B$ become completely miscible.',
        'Compute the spinodal boundaries $x_{\\text{spin}}$ at $320\\text{ K}$, and classify a freshly prepared mixture at $x_B = 0.20$ as stable, metastable, or unstable.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'By symmetry of the regular-solution curve, the common tangent is horizontal ($dG_m/dx_B = 0$) at both binodal points $x_B = 0.12$ and $0.88$.',
          equation:
            '\\frac{\\Omega}{RT} = \\frac{\\ln\\!\\big((1 - x_B)/x_B\\big)}{1 - 2x_B} = \\frac{\\ln(0.88/0.12)}{1 - 0.24} = \\frac{1.9924}{0.76} = 2.6216',
          answer: 'Ω/(RT) = 2.622,  Ω = 6.975 kJ/mol',
        },
        {
          part: '(b)',
          explanation:
            'For a symmetric regular solution, binodal and spinodal merge when $\\Omega/(RT_c) = 2$ at $x_c = 0.50$.',
          equation:
            'T_c = \\frac{\\Omega}{2R} = \\frac{6975\\text{ J mol}^{-1}}{2 \\times 8.3145\\text{ J mol}^{-1}\\text{ K}^{-1}} = 419.5\\text{ K}',
          answer: 'T_c = 419.5 K',
        },
        {
          part: '(c)',
          explanation:
            'Set $d^2G_m/dx_B^2 = RT/[x(1-x)] - 2\\Omega = 0$ and solve the quadratic for $x_{\\text{spin}}$.',
          equation:
            'x_{\\text{spin}} = \\frac{1}{2}\\!\\left(1 \\pm \\sqrt{1 - \\frac{2}{2.6216}}\\right) = \\frac{1}{2}(1 \\pm 0.4870) = 0.257,\\; 0.743',
          answer: 'x_spin = 0.257 and 0.743; x_B = 0.20 is metastable',
        },
      ],
      examinerNote:
        'Always verify ordering: $x_\\alpha (0.12) < x_{\\text{spin},1} (0.257) < 0.50 < x_{\\text{spin},2} (0.743) < x_\\beta (0.88)$. A mixture at $x_B = 0.20$ wants to phase-separate globally, yet still has positive local curvature ($G_m\'\' > 0$) and requires nucleation.',
    },
    {
      id: 'p1_gibbs_duhem',
      code: 'Problem 3.2',
      title: 'Deriving a Conjugate Activity Curve via Gibbs–Duhem',
      level: 'National Final',
      context:
        'Experimental measurements on a binary liquid mixture at constant $T$ and $P$ yield the activity coefficient of component $1$ as $\\ln\\gamma_1 = 1.40\\,x_2^2 - 0.80\\,x_2^3$ (using the pure-liquid standard state).',
      parts: [
        'Use the Gibbs–Duhem equation to derive the exact expression for $\\ln\\gamma_2$ as a function of $x_1$.',
        'Verify thermodynamic consistency by evaluating the Redlich–Kister signed area $\\int_0^1 \\ln(\\gamma_1/\\gamma_2)\\,dx_1$.',
        'Find both infinite-dilution activity coefficients $\\gamma_1^\\infty$ and $\\gamma_2^\\infty$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Match the general 2-parameter Margules form $\\ln\\gamma_1 = A x_2^2 + B x_2^3$ with $A = 1.40$ and $B = -0.80$. Apply $d\\ln\\gamma_2 = -(x_1/x_2)\\,d\\ln\\gamma_1$ using $dx_2 = -dx_1$.',
          equation:
            '\\frac{d\\ln\\gamma_2}{dx_1} = \\frac{x_1}{x_2}(2Ax_2 + 3Bx_2^2) = x_1\\big[2A + 3B(1-x_1)\\big] = (2A+3B)x_1 - 3Bx_1^2',
          answer: 'ln γ₂ = 0.20 x₁² + 0.80 x₁³',
        },
        {
          part: '(b)',
          explanation:
            'Integrate both expressions separately over $[0,1]$ (note that $x_2$ sweeps symmetrically from $1$ to $0$).',
          equation:
            '\\int_0^1 \\ln\\gamma_1\\,dx_1 = \\frac{1.40}{3} - \\frac{0.80}{4} = 0.2667, \\quad \\int_0^1 \\ln\\gamma_2\\,dx_1 = \\frac{0.20}{3} + \\frac{0.80}{4} = 0.2667',
          answer: 'Signed area = 0.2667 − 0.2667 = 0 (exactly consistent)',
        },
        {
          part: '(c)',
          explanation:
            'Evaluate $\\ln\\gamma_1$ at $x_2 \\to 1$ ($x_1 \\to 0$) and $\\ln\\gamma_2$ at $x_1 \\to 1$ ($x_2 \\to 0$).',
          equation:
            '\\gamma_1^\\infty = e^{1.40 - 0.80} = e^{0.60} = 1.822, \\qquad \\gamma_2^\\infty = e^{0.20 + 0.80} = e^{1.00} = 2.718',
          answer: 'γ₁∞ = 1.822,  γ₂∞ = 2.718',
        },
      ],
      examinerNote:
        'A fast sign-check: when integrating from $x_1 = 0$ (where $\\ln\\gamma_2(0) = 0$) to $x_1$, the boundary condition fixes the integration constant to zero automatically. You can also test your answer visually on Chapter 03’s Margules plot.',
    },
    {
      id: 'p1_asymmetric_margules_spinodal',
      code: 'Problem 3.3',
      title: 'Asymmetric Margules Spinodal Skew & Stability Check',
      level: 'IChO Gold',
      context:
        'An asymmetric binary mixture obeys the 2-parameter Margules excess model $G_m^E/(RT) = x_1 x_2(A_{21} x_1 + A_{12} x_2)$ with $A_{12} = 2.80$ and $A_{21} = 2.00$.',
      parts: [
        'Derive the exact second derivative $\\frac{1}{RT}\\frac{d^2 G_m}{dx_1^2}$ as a function of $x_1$.',
        'Evaluate the curvature at $x_1 = 0.50$ and locate the spinodal instability interval.',
        'Explain qualitatively why the miscibility gap skews toward the component-1-lean side ($x_1 < 0.50$).',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Expand $f(x_1) = x_1(1 - x_1)[A_{12} + (A_{21} - A_{12})x_1]$ and differentiate twice alongside the ideal mixing term.',
          equation:
            '\\frac{1}{RT}\\frac{d^2G_m}{dx_1^2} = \\frac{1}{x_1(1 - x_1)} + 2(A_{21} - 2A_{12}) + 6(A_{12} - A_{21})x_1',
          answer: 'd²(G_m/RT)/dx₁² = 1/[x₁(1−x₁)] − 7.20 + 4.80 x₁',
        },
        {
          part: '(b)',
          explanation:
            'Plug in $x_1 = 0.50$ and solve numerically for the two zero-crossings.',
          equation:
            '\\left.\\frac{d^2(G_m/RT)}{dx_1^2}\\right|_{0.5} = 4 - 7.20 + 2.40 = -0.80 < 0',
          answer: 'Spinodal interval: 0.201 < x₁ < 0.618  (minimum curvature at x₁ = 0.370)',
        },
        {
          part: '(c)',
          explanation:
            'Compare the slope of the excess curvature term $+6(A_{12}-A_{21})x_1 = +4.80x_1$.',
          equation:
            'A_{12} > A_{21} \\implies \\text{stronger repulsion near } x_1 \\to 0',
          answer: 'Higher A₁₂ destabilizes the dilute-1 side, shifting both spinodal and x_c below 0.50',
        },
      ],
      examinerNote:
        'Check symmetry reduction: setting $A_{12} = A_{21} = \\Omega/(RT)$ collapses the formula cleanly to $1/[x_1(1-x_1)] - 2\\Omega/(RT)$.',
    },
  ],

  binary_projections: [
    {
      id: 'p2_fenske_plates',
      code: 'Problem 4.0',
      title: 'Counting Minimum Theoretical Plates via the Fenske Equation',
      level: 'Preparatory',
      context:
        'An ideal binary mixture of constant relative volatility $\\alpha_{12} = 2.50$ is fractionated at total reflux ($R = \\infty$) to produce bottoms $x_B = 0.20$ and overhead distillate $x_D = 0.90$.',
      parts: [
        'Use the Fenske equation to compute the minimum number of theoretical stages $N_{\\min}$ (including the reboiler).',
        'Verify the stage count numerically by stepping $y = \\alpha x/[1 + (\\alpha - 1)x]$ from $x_B = 0.20$ upward.',
        'State how many ideal *column plates* are needed above the reboiler.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Substitute $x_B = 0.20$, $x_D = 0.90$, and $\\alpha = 2.50$ into Fenske.',
          equation: 'N_{\\min} = \\frac{\\ln\\!\\left[\\dfrac{0.90}{0.10}\\times\\dfrac{0.80}{0.20}\\right]}{\\ln(2.50)} = \\frac{\\ln 36}{0.9163} = 3.91',
          answer: 'N_min = 3.91 ⇒ 4 whole theoretical stages (including reboiler)',
        },
        {
          part: '(b)',
          explanation: 'At total reflux, each vapor output equals the next plate’s liquid composition ($x_{n+1} = y_n$).',
          equation: '0.200 \\xrightarrow{1} 0.385 \\xrightarrow{2} 0.610 \\xrightarrow{3} 0.796 \\xrightarrow{4} 0.907',
          answer: 'Stage 4 reaches 0.907 ≥ 0.900 — confirming exactly 4 whole stages',
        },
        {
          part: '(c)',
          explanation: 'Subtract the reboiler stage from total theoretical stages.',
          equation: 'N_{\\text{plates}} = 4 - 1 = 3',
          answer: '3 ideal plates inside the column plus 1 equilibrium reboiler',
        },
      ],
      examinerNote:
        'Stepping manually takes seconds on an exam and catches any calculator slip in Fenske’s ratio $(x_D/(1-x_D))((1-x_B)/x_B)$.',
    },
    {
      id: 'p2_azeotrope',
      code: 'Problem 4.1',
      title: 'Azeotrope Existence, Composition & Pressure',
      level: 'Preparatory',
      context:
        'At $T = 350\\text{ K}$, pure liquids $1$ and $2$ have vapor pressures $p_1^* = 1.20\\text{ bar}$ and $p_2^* = 0.60\\text{ bar}$. Their liquid mixture obeys a symmetric regular solution with $\\Omega = 4.20\\text{ kJ/mol}$, and the vapor behaves ideally.',
      parts: [
        'Show quantitatively whether an azeotrope exists at $350\\text{ K}$ and state whether it is minimum- or maximum-boiling.',
        'Calculate the azeotropic mole fraction $x_1^{\\text{az}}$ and total azeotropic vapor pressure $P_{\\text{az}}$.',
        'Determine whether this azeotrope is homogeneous or heterogeneous (phase-splitting into $L_1 + L_2$).',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Compute $\\Omega/(RT)$ and compare against $|\\ln(p_1^*/p_2^*)|$. Positive $\\Omega$ implies positive deviations from Raoult’s law (maximum $P$, minimum $T$).',
          equation:
            '\\frac{\\Omega}{RT} = \\frac{4200}{8.3145 \\times 350} = 1.4433 > \\ln\\!\\left(\\frac{1.20}{0.60}\\right) = \\ln 2 = 0.6931',
          answer: 'Yes — minimum-boiling (maximum-pressure) azeotrope exists',
        },
        {
          part: '(b)',
          explanation:
            'At the azeotrope $y_1 = x_1$, so $\\gamma_1 p_1^* = \\gamma_2 p_2^* = P_{\\text{az}}$. Using $\\ln(\\gamma_1/\\gamma_2) = (\\Omega/RT)(1 - 2x_1)$:',
          equation:
            '1 - 2x_1^{\\text{az}} = -\\frac{0.6931}{1.4433} = -0.4803 \\implies x_1^{\\text{az}} = 0.740,\\quad \\gamma_1 = e^{1.4433(0.260)^2} = 1.1024',
          answer: 'x₁^az = 0.740,  x₂^az = 0.260,  P_az = 1.1024 × 1.20 = 1.323 bar',
        },
        {
          part: '(c)',
          explanation:
            'A symmetric regular liquid splits into two phases only if $\\Omega/(RT) > 2$.',
          equation: '\\frac{\\Omega}{RT} = 1.443 < 2.000',
          answer: 'Homogeneous azeotrope (single liquid phase)',
        },
      ],
      examinerNote:
        'Always cross-check $P_{\\text{az}}$ from the second component: $\\gamma_2 = e^{1.4433(0.740)^2} = 2.204$, giving $\\gamma_2 p_2^* = 2.204 \\times 0.60 = 1.323\\text{ bar}$. Identical values confirm your algebra.',
    },
    {
      id: 'p2_rayleigh',
      code: 'Problem 4.2',
      title: 'Simple Batch Distillation via the Rayleigh Equation',
      level: 'National Final',
      context:
        'A simple distillation flask initially holds $L_0 = 10.0\\text{ mol}$ of an ideal binary mixture with constant relative volatility $\\alpha_{12} = 2.40$ and feed mole fraction $x_{1,0} = 0.60$. Distillation continues until the liquid residue reaches $x_1 = 0.30$.',
      parts: [
        'Calculate the moles of liquid $L$ remaining in the flask and the moles of distillate $D$ collected.',
        'Find the cumulative average mole fraction $\\bar{y}_1$ of the collected distillate.',
        'Compare $\\bar{y}_1$ with the instantaneous vapor composition $y_1$ leaving the flask at the end of the run.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Apply the constant-$\\alpha$ integrated Rayleigh equation from $x_{1,0} = 0.60$ to $x_1 = 0.30$.',
          equation:
            '\\ln\\!\\left(\\frac{L}{L_0}\\right) = \\frac{1}{1.40}\\ln\\!\\left(\\frac{0.30}{0.60}\\right) + \\frac{2.40}{1.40}\\ln\\!\\left(\\frac{0.40}{0.70}\\right) = -0.4951 - 0.9593 = -1.4544',
          answer: 'L = 10.0 e^(−1.4544) = 2.34 mol,  D = 7.66 mol',
        },
        {
          part: '(b)',
          explanation:
            'Use overall component-1 mole conservation between initial charge, final residue, and pooled distillate.',
          equation:
            '\\bar{y}_1 = \\frac{L_0 x_{1,0} - L x_1}{D} = \\frac{10.0(0.60) - 2.335(0.30)}{7.665} = \\frac{5.299}{7.665} = 0.691',
          answer: 'ȳ₁ = 0.691',
        },
        {
          part: '(c)',
          explanation:
            'Evaluate the instantaneous vapor-liquid equilibrium relation at the final liquid composition $x_1 = 0.30$.',
          equation:
            'y_1 = \\frac{\\alpha x_1}{1 + (\\alpha - 1)x_1} = \\frac{2.40 \\times 0.30}{1 + 1.40 \\times 0.30} = \\frac{0.72}{1.42} = 0.507',
          answer: 'y₁(final) = 0.507  (substantially lower than ȳ₁ = 0.691)',
        },
      ],
      examinerNote:
        'A classic Olympiad trap is averaging the initial and final vapor compositions ($\\frac{1}{2}(0.783 + 0.507) = 0.645$). That fails because the boil-off rate is nonlinear with $x_1$ — always use the exact mass balance for $\\bar{y}_1$.',
    },
    {
      id: 'p2_steam_distillation',
      code: 'Problem 4.3',
      title: 'Hetero-Azeotropic Steam Distillation Yield',
      level: 'IChO Gold',
      context:
        'Water ($1$, $M_1 = 18.015\\text{ g/mol}$) and chlorobenzene ($2$, $M_2 = 112.56\\text{ g/mol}$) are virtually immiscible liquids. At $364.0\\text{ K}$ ($90.8\\,^\\circ\\text{C}$), their pure vapor pressures (from NIST Chemistry WebBook Antoine equations) are $p_1^* = 0.723\\text{ bar}$ and $p_2^* = 0.290\\text{ bar}$. (At $90.0\\,^\\circ\\text{C}$, $p_1^* = 0.701\\text{ bar}$ and $p_2^* = 0.282\\text{ bar}$, totaling only $0.983\\text{ bar}$.)',
      parts: [
        'Explain why this two-phase mixture boils at $90.8\\,^\\circ\\text{C}$ under $P = 1.013\\text{ bar}$.',
        'Calculate the mole fractions $y_1$ and $y_2$ in the hetero-azeotropic vapor.',
        'Compute the mass ratio $m_2/m_1$ and weight percent of chlorobenzene in the condensed distillate.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Because the two liquid layers are nearly pure and do not dilute each other, both exert their full pure-component vapor pressure simultaneously.',
          equation:
            'P_{\\text{tot}} = p_1^*(364.0\\text{ K}) + p_2^*(364.0\\text{ K}) = 0.723 + 0.290 = 1.013\\,\\text{bar}',
          answer: 'Boils at 90.8 °C, below both pure boiling points (100 °C and 131.7 °C)',
        },
        {
          part: '(b)',
          explanation:
            'Apply Dalton’s law to the ideal vapor above the three-phase $L_1$–$L_2$–$V$ invariant line.',
          equation:
            'y_1 = \\frac{0.723}{1.013} = 0.714, \\qquad y_2 = \\frac{0.290}{1.013} = 0.286',
          answer: 'y₁ = 0.714 (water),  y₂ = 0.286 (chlorobenzene)',
        },
        {
          part: '(c)',
          explanation:
            'Multiply mole ratio by molar mass ratio to obtain distillate mass ratio.',
          equation:
            '\\frac{m_2}{m_1} = \\frac{y_2 M_2}{y_1 M_1} = \\frac{0.286 \\times 112.56}{0.714 \\times 18.015} = 2.50',
          answer: 'm₂/m₁ = 2.50  ⇒  71.5 wt% chlorobenzene in distillate',
        },
      ],
      examinerNote:
        'Even though water makes up over $71\\text{ mol\\%}$ of the vapor, chlorobenzene dominates the mass collected ($71.5\\text{ wt\\%}$) because of its large molar mass ratio $M_2/M_1 = 6.25$. (Antoine constants from NIST WebBook: water $A=5.08354, B=1663.125, C=-45.622$; chlorobenzene $A=4.11083, B=1435.675, C=-55.124$, for $P$ in bar and $T$ in K.)',
    },
    {
      id: 'p2_finite_reflux',
      code: 'Problem 4.4',
      title: 'Stepping Theoretical Plates at Finite Reflux Ratio',
      level: 'National Final',
      context:
        'The same ideal binary mixture ($\\alpha = 2.50$) is now run in a rectifying column producing distillate $x_D = 0.90$ at a finite reflux ratio $R = L/D = 2.0$.',
      parts: [
        'Write the rectifying-section operating line $y_{n+1}(x_n)$.',
        'Starting from a plate liquid at $x_0 = 0.50$, step through the first two theoretical stages to find $y_0, x_1, y_1, x_2$.',
        'Explain why $x_1$ is smaller than the value you would obtain at total reflux ($R = \\infty$).',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'Substitute $R = 2.0$ and $x_D = 0.90$ into $y = \\frac{R}{R+1}x + \\frac{x_D}{R+1}$.',
          equation: 'y_{n+1} = \\frac{2}{3}x_n + 0.30',
          answer: 'y = (2/3)x + 0.30  (passes through (0.90, 0.90) with y-intercept 0.30)',
        },
        {
          part: '(b)',
          explanation: 'Alternate vertically to $y = 2.5x/(1+1.5x)$ and horizontally back to $x = (3y - 0.90)/2$.',
          equation: 'y_0 = 0.714 \\to x_1 = 0.621; \\qquad y_1 = 0.804 \\to x_2 = 0.756',
          answer: 'y₀ = 0.714,  x₁ = 0.621,  y₁ = 0.804,  x₂ = 0.756',
        },
        {
          part: '(c)',
          explanation: 'At total reflux, $x_1$ equals $y_0 = 0.714$. Removing distillate product ($D > 0$) means falling liquid is diluted relative to rising vapor.',
          equation: 'x_1(R=2) = 0.621 < x_1(R=\\infty) = 0.714',
          answer: 'Smaller horizontal jump per stage increases total plate count required',
        },
      ],
      examinerNote:
        'A quick graphical check: the operating line always pivots around $(x_D, x_D)$ on the $y = x$ diagonal as you vary $R$. Lowering $R$ raises the $y$-intercept $x_D/(R+1)$ closer to the equilibrium curve.',
    },
  ],

  solid_liquid_topologies: [
    {
      id: 'p3_cooling_curve',
      code: 'Problem 5.0',
      title: 'Reading a Cooling Curve to Find Alloy Composition',
      level: 'Preparatory',
      context:
        'A binary system $A$–$B$ forms a simple eutectic with pure solids $A$ and $B$ (no solid solubility) at $x_E = 0.30$ and $T_E = 600\\text{ K}$. Under constant heat-loss rate, a pure eutectic sample ($x_B = 0.30$) exhibits an isothermal plateau lasting $t_{\\max} = 40\\text{ s}$. An unknown alloy displays a cooling-rate break at $760\\text{ K}$ followed by an isothermal plateau at $600\\text{ K}$ lasting $24\\text{ s}$.',
      parts: [
        'Explain physically why the cooling curve changes slope at $760\\text{ K}$ and becomes completely horizontal at $600\\text{ K}$.',
        'Calculate the two possible overall compositions $x_B$ of the unknown alloy consistent with $t_{\\text{arrest}} = 24\\text{ s}$.',
        'Explain what additional single observation distinguishes the two candidate compositions.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation: 'At $760\\text{ K}$ the liquid hits the liquidus ($F_{\\text{cond}} = 1$): primary crystallization releases latent heat, slowing cooling. At $600\\text{ K}$ three phases coexist ($F_{\\text{cond}} = 0$), locking $T$ constant until all liquid freezes.',
          equation: 'F_{\\text{cond}}(L + S) = 1, \\qquad F_{\\text{cond}}(L + A + B) = 0',
          answer: 'Slope break = liquidus onset (F=1); flat arrest = invariant eutectic reaction (F=0)',
        },
        {
          part: '(b)',
          explanation: 'Use Tammann triangle proportionality on both sides of $x_E = 0.30$.',
          equation: 'x_{B,\\text{left}} = 0.30\\left(\\frac{24}{40}\\right) = 0.18, \\qquad x_{B,\\text{right}} = 1 - 0.70\\left(\\frac{24}{40}\\right) = 0.58',
          answer: 'Either x_B = 0.18 (hypo-eutectic) or x_B = 0.58 (hyper-eutectic)',
        },
        {
          part: '(c)',
          explanation: 'Compare the primary crystallization temperature $760\\text{ K}$ against both liquidus branches or identify the primary crystal phase.',
          equation: 'A\\text{ precipitates first} \\iff x_B = 0.18; \\qquad B\\text{ precipitates first} \\iff x_B = 0.58',
          answer: 'Check whether solid A or solid B crystallizes first (or compare T_liq against diagram)',
        },
      ],
      examinerNote:
        'A single Tammann arrest time always gives *two* mirror candidates on opposite sides of the apex. Never stop at the first root unless the problem specifies which primary solid forms!',
    },
    {
      id: 'p3_naphthalene_benzene',
      code: 'Problem 5.1',
      title: 'Predicting the Ideal Eutectic of Naphthalene and Benzene',
      level: 'Preparatory',
      context:
        'Naphthalene ($A$) and benzene ($B$) form a nearly ideal liquid solution with pure solid phases and negligible solid solubility. Pure-component constants: $T_{m,A} = 353\\text{ K}$, $\\Delta_{\\text{fus}}H_A = 19.0\\text{ kJ/mol}$; $T_{m,B} = 279\\text{ K}$, $\\Delta_{\\text{fus}}H_B = 9.9\\text{ kJ/mol}$.',
      parts: [
        'Write the Schröder–van Laar liquidus equations for $x_A(T)$ and $x_B(T)$.',
        'Verify that the eutectic temperature satisfies $T_E \\approx 269.8\\text{ K}$ by computing $x_A + x_B$ at $T = 269.8\\text{ K}$.',
        'State the composition of the first crystal formed when cooling a liquid of $x_A = 0.25$ and the temperature at which crystallization begins.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Convert enthalpies of fusion to $\\text{J/mol}$ before dividing by $R = 8.3145\\text{ J mol}^{-1}\\text{ K}^{-1}$.',
          equation:
            '\\ln x_A = -2285.2\\!\\left(\\frac{1}{T} - \\frac{1}{353}\\right), \\qquad \\ln x_B = -1190.7\\!\\left(\\frac{1}{T} - \\frac{1}{279}\\right)',
          answer: 'Both branches decrease monotonically as T falls below T_m,i',
        },
        {
          part: '(b)',
          explanation:
            'Substitute $T = 269.8\\text{ K}$ into both liquidus expressions and confirm their sum equals unity.',
          equation:
            'x_A = e^{-2285.2(0.0037064 - 0.0028329)} = 0.1359, \\quad x_B = e^{-1190.7(0.0037064 - 0.0035842)} = 0.8646',
          answer: 'x_A + x_B ≈ 1.000  ⇒  T_E = 269.8 K,  x_A^E = 0.136,  x_B^E = 0.864',
        },
        {
          part: '(c)',
          explanation:
            'Since $x_A = 0.25 > x_A^E = 0.136$, the cooling path hits the naphthalene liquidus branch first.',
          equation:
            '\\frac{1}{T} = \\frac{1}{353} - \\frac{\\ln(0.25)}{2285.2} = 0.0034396\\,\\text{K}^{-1} \\implies T = 290.7\\,\\text{K}',
          answer: 'Pure solid naphthalene (A) crystallizes first at 290.7 K',
        },
      ],
      examinerNote:
        'Notice that the eutectic sits very close to pure benzene ($x_B = 0.864$) partly because naphthalene has a much higher melting point ($353\\text{ K}$ vs. $279\\text{ K}$), and also because naphthalene’s larger $\\Delta_{\\text{fus}}H$ produces a steeper drop in $x_A(T)$ as the melt cools toward benzene’s freezing point.',
    },
    {
      id: 'p3_tammann_peritectic',
      code: 'Problem 5.2',
      title: 'Decoding a Peritectic Reaction from Tammann Arrest Times',
      level: 'National Final',
      context:
        'Differential thermal analysis of a binary alloy $A$–$B$ reveals a constant horizontal thermal arrest at $T_P = 680\\text{ K}$ across a range of compositions. The measured arrest duration $t_{\\text{arrest}}$ drops linearly to zero at $x_B = 0.12$ and $x_B = 0.60$, reaching a sharp maximum of $50\\text{ s}$ at $x_B = 0.50$. Below $680\\text{ K}$ there is no eutectic arrest above $x_B = 0.50$, and liquid exists above $680\\text{ K}$ for $x_B < 0.50$.',
      parts: [
        'Write the balanced isothermal invariant reaction on cooling at $T_P = 680\\text{ K}$, labeling the composition of every phase.',
        'Predict $t_{\\text{arrest}}$ and the exact phases (with mole fractions) present just below $680\\text{ K}$ for an alloy of $x_B = 0.31$.',
        'Determine the phases and fraction of compound $AB$ present just below $680\\text{ K}$ for an alloy of $x_B = 0.55$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'The three phases involved are the two zero-arrest endpoints ($x_B = 0.12$ liquid, $x_B = 0.60$ terminal solid $\\beta$) and the peak-arrest intermediate compound ($x_B = 0.50$, i.e. $AB$).',
          equation:
            'L(x_B = 0.12) + \\beta(x_B = 0.60) \\xrightarrow{680\\text{ K}} AB(x_B = 0.50)',
          answer: 'Peritectic reaction forming stoichiometric compound AB',
        },
        {
          part: '(b)',
          explanation:
            'At $x_B = 0.31$, the composition lies exactly halfway between $0.12$ and $0.50$. By linearity of the Tammann triangle, $t_{\\text{arrest}} = 50 \\times (0.31-0.12)/(0.50-0.12) = 25.0\\text{ s}$. Solid $\\beta$ is exhausted first, leaving $L + AB$.',
          equation:
            'f_{AB} = \\frac{0.31 - 0.12}{0.50 - 0.12} = 0.50, \\qquad f_L = 0.50',
          answer: 't_arrest = 25.0 s;  L(0.12) + AB(0.50) with f_AB = 0.50',
        },
        {
          part: '(c)',
          explanation:
            'At $x_B = 0.55$, the alloy lies between $AB(0.50)$ and $\\beta(0.60)$. Liquid is exhausted completely during cooling, leaving $AB + \\beta$.',
          equation:
            'f_{AB} = \\frac{0.60 - 0.55}{0.60 - 0.50} = 0.50, \\qquad f_\\beta = 0.50',
          answer: 'AB(0.50) + β(0.60) with f_AB = 0.50',
        },
      ],
      examinerNote:
        'A peritectic reaction behaves symmetrically on the Tammann plot: every alloy strictly between $x_P$ and $x_{AB}$ ends with excess liquid ($L + AB$), while every alloy strictly between $x_{AB}$ and $x_\\beta$ ends with excess primary solid ($AB + \\beta$).',
    },
    {
      id: 'p3_sub_eutectic_microstructure',
      code: 'Problem 5.3',
      title: 'Primary vs. Eutectic Microstructure in a Congruent System',
      level: 'IChO Gold',
      context:
        'Binary system $A$–$B$ forms a congruently melting compound $AB$ ($x_B = 0.50$). In the $A$–$AB$ sub-diagram, a simple eutectic $E_1$ occurs at $x_B = 0.25$ and $T_{E1} = 600\\text{ K}$ (pure $A$ and pure $AB$ solids). You slowly cool $2.00\\text{ mol}$ total atoms of melt with composition $x_B = 0.40$.',
      parts: [
        'Find the molar amounts (in mol atoms) of primary $AB$ crystals and remaining eutectic liquid $L(0.25)$ at $601\\text{ K}$.',
        'Calculate the total molar amounts (in mol atoms) of solid $A$ and solid $AB$ present at $599\\text{ K}$ after $E_1$ freezes.',
        'Determine how many moles of formula units of $AB$ formed during primary crystallization versus during the eutectic reaction.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Apply the lever rule at $601\\text{ K}$ between $L(0.25)$ and $AB(0.50)$ with fulcrum $x_B = 0.40$.',
          equation:
            'f_{AB} = \\frac{0.40 - 0.25}{0.50 - 0.25} = 0.60 \\implies n_{AB,\\text{prim}} = 1.20,\\quad n_L = 0.80\\,\\text{mol atoms}',
          answer: '1.20 mol atoms primary AB,  0.80 mol atoms eutectic liquid L(0.25)',
        },
        {
          part: '(b)',
          explanation:
            'At $599\\text{ K}$, apply the lever rule across the full sub-system $[A(0), AB(0.50)]$.',
          equation:
            'f_{AB,\\text{tot}} = \\frac{0.40 - 0}{0.50 - 0} = 0.80 \\implies n_{AB,\\text{tot}} = 1.60,\\quad n_A = 0.40\\,\\text{mol atoms}',
          answer: '1.60 mol atoms total AB,  0.40 mol atoms solid A',
        },
        {
          part: '(c)',
          explanation:
            'Subtract primary $AB$ from total $AB$, and divide by $2$ atoms per formula unit of $AB$.',
          equation:
            'n(AB_{\\text{prim}}) = \\frac{1.20}{2} = 0.60\\,\\text{mol}, \\quad n(AB_{\\text{eut}}) = \\frac{1.60 - 1.20}{2} = 0.20\\,\\text{mol}',
          answer: '0.60 mol formula units primary AB;  0.20 mol formula units eutectic AB',
        },
      ],
      examinerNote:
        'Check atom conservation: $2.00$ total atoms $= 1.20\\,A + 0.80\\,B$. In $0.80\\,\\text{mol } AB$ plus $0.40\\,\\text{mol } A$, we get $0.80 + 0.40 = 1.20\\,A$ and $0.80\\,B$ — exact match.',
    },
  ],

  ternary_triangles: [
    {
      id: 'p4_salt_evaporation',
      code: 'Problem 6.1',
      title: 'Isothermal Evaporation Yield in an Aqueous Ternary Salt System',
      level: 'Preparatory',
      context:
        'Consider an isothermal $\\text{H}_2\\text{O}$–$A$–$B$ solubility diagram (mass fractions) where pure anhydrous salts $A$ and $B$ coexist with saturated solution at the invariant point $E = (w_{\\text{H}_2\\text{O}}, w_A, w_B) = (0.64, 0.24, 0.12)$. An unsaturated feed of mass $m_0 = 100.0\\text{ g}$ has composition $(0.80, 0.16, 0.04)$. Pure water is evaporated isothermally until the liquid just reaches $E$ (before any solid $B$ precipitates).',
      parts: [
        'Prove which salt ($A$ or $B$) precipitates first along the evaporation ray from the $\\text{H}_2\\text{O}$ apex.',
        'Compute the mass of saturated liquid $m_L$ remaining when the solution composition arrives at $E$.',
        'Calculate the maximum mass of pure solid salt harvested and the mass of water evaporated.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Removing pure water leaves the dissolved solute mass ratio $w_A/w_B$ strictly constant. Compare the feed ratio with the invariant point $E$.',
          equation:
            '\\left(\\frac{w_A}{w_B}\\right)_{\\text{feed}} = \\frac{0.16}{0.04} = 4.00 > \\left(\\frac{w_A}{w_B}\\right)_E = \\frac{0.24}{0.12} = 2.00',
          answer: 'Feed lies on the A-rich side of line H₂O–E  ⇒  pure salt A precipitates first',
        },
        {
          part: '(b)',
          explanation:
            'Since no solid $B$ has precipitated, the entire initial mass of $B$ ($4.00\\text{ g}$) remains dissolved in the saturated solution at $E$ ($w_B = 0.12$).',
          equation:
            'm_L \\times 0.12 = 4.00\\text{ g} \\implies m_L = \\frac{4.00}{0.12} = 33.33\\text{ g}',
          answer: 'm_L = 33.33 g',
        },
        {
          part: '(c)',
          explanation:
            'Apply mass conservation for salt $A$ and for total water (cross-check with $m_0 = m_L + m_A + m_{\\text{evap}}$).',
          equation:
            'm_A = 16.00 - 33.33(0.24) = 8.00\\text{ g}, \\qquad m_{\\text{evap}} = 80.00 - 33.33(0.64) = 58.67\\text{ g}',
          answer: 'Max pure A = 8.00 g,  water evaporated = 58.67 g',
        },
      ],
      examinerNote:
        'Check total mass balance: $33.33 + 8.00 + 58.67 = 100.00\\text{ g}$. This conservation-of-nonprecipitating-solute trick eliminates messy graphical triangle measurements and wins full marks quickly in IChO exams.',
    },
    {
      id: 'p4_alkemade_triangle',
      code: 'Problem 6.2',
      title: 'Alkemade Sub-Triangle Identification & Phase Fractions',
      level: 'National Final',
      context:
        'A ternary solid-state system $A$–$B$–$C$ contains a congruent binary compound $BC = (0.00, 0.50, 0.50)$ and a congruent ternary compound $T = (0.36, 0.32, 0.32)$. The Alkemade triangulation includes the compatibility sub-triangle $(B, BC, T)$ with pure $B = (0, 1, 0)$. Consider a solidified equilibrium mixture of overall composition $P = (0.18, 0.44, 0.38)$.',
      parts: [
        'Formulate the 3-component barycentric linear system $\\mathbf{P} = f_B\\mathbf{B} + f_{BC}\\mathbf{BC} + f_T\\mathbf{T}$.',
        'Solve for the exact equilibrium phase fractions $f_B$, $f_{BC}$, and $f_T$.',
        'Explain how the signs of $(f_B, f_{BC}, f_T)$ rigorously prove that $P$ lies inside triangle $(B, BC, T)$ and identify the equilibrium solid assemblage.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Write component-by-component mole balances for $A$, $B$, and $C$ (note $f_B + f_{BC} + f_T = 1$ automatically follows from summing the three rows).',
          equation:
            '\\begin{cases} 0.36\\,f_T = 0.18 \\\\ f_B + 0.50\\,f_{BC} + 0.32\\,f_T = 0.44 \\\\ 0.50\\,f_{BC} + 0.32\\,f_T = 0.38 \\end{cases}',
          answer: 'Triangular linear system in (f_B, f_BC, f_T)',
        },
        {
          part: '(b)',
          explanation:
            'Solve immediately from top to bottom (row 1 gives $f_T$, row 3 gives $f_{BC}$, row 2 minus row 3 gives $f_B$).',
          equation:
            'f_T = \\frac{0.18}{0.36} = 0.50, \\quad f_{BC} = \\frac{0.38 - 0.16}{0.50} = 0.44, \\quad f_B = 0.44 - 0.38 = 0.06',
          answer: 'f_B = 0.06 (6%),  f_BC = 0.44 (44%),  f_T = 0.50 (50%)',
        },
        {
          part: '(c)',
          explanation:
            'A point lies inside a triangle if and only if all three barycentric coordinates are non-negative and sum to $1$.',
          equation:
            'f_B, f_{BC}, f_T > 0 \\quad \\text{and} \\quad 0.06 + 0.44 + 0.50 = 1.00',
          answer: 'Confirmed inside (B, BC, T); equilibrium solids are B + BC + T',
        },
      ],
      examinerNote:
        'If any solved fraction turns out negative, the mixture lies outside that sub-triangle — simply switch to the adjacent Alkemade triangle across the edge corresponding to the negative vertex.',
    },
    {
      id: 'p4_lle_extraction',
      code: 'Problem 6.3',
      title: 'Single-Stage Ternary Liquid–Liquid Extraction Balance',
      level: 'IChO Gold',
      context:
        'In a ternary extraction system (water $A$, solute $B$, organic extractant $C$), a feed mixture of mass $m_F = 100.0\\text{ g}$ has composition $F = (w_A, w_B, w_C) = (0.50, 0.25, 0.25)$. It splits along an equilibrium tie-line connecting the aqueous raffinate $L_1 = (0.72, 0.24, 0.04)$ and the organic extract $L_2 = (0.06, 0.27, 0.67)$.',
      parts: [
        'Prove algebraically that overall point $F$ lies strictly on the tie-line segment connecting $L_1$ and $L_2$.',
        'Calculate the masses $m_{L1}$ (raffinate) and $m_{L2}$ (extract) obtained after settling.',
        'Compute the fraction of total solute $B$ recovered in the organic extract layer $L_2$.',
      ],
      solutionSteps: [
        {
          part: '(a)',
          explanation:
            'Find the linear interpolation parameter $t = (w_A^F - w_A^{L1})/(w_A^{L2} - w_A^{L1})$ and verify that $w_B$ and $w_C$ match identically.',
          equation:
            't = \\frac{0.50 - 0.72}{0.06 - 0.72} = \\frac{1}{3} \\implies \\tfrac{2}{3}(0.24)+\\tfrac{1}{3}(0.27)=0.25,\\; \\tfrac{2}{3}(0.04)+\\tfrac{1}{3}(0.67)=0.25',
          answer: 'Exact collinearity confirmed with t = 1/3 (strictly between 0 and 1)',
        },
        {
          part: '(b)',
          explanation:
            'Multiply total feed mass by the inverse-arm tie-line fractions $1 - t = 2/3$ and $t = 1/3$.',
          equation:
            'm_{L1} = 100.0 \\times \\frac{2}{3} = 66.67\\,\\text{g}, \\qquad m_{L2} = 100.0 \\times \\frac{1}{3} = 33.33\\,\\text{g}',
          answer: 'm_L1 = 66.67 g (raffinate),  m_L2 = 33.33 g (extract)',
        },
        {
          part: '(c)',
          explanation:
            'Divide the mass of $B$ inside $L_2$ by the initial mass of $B$ ($25.00\\text{ g}$).',
          equation:
            '\\text{Recovery} = \\frac{33.33 \\times 0.27}{100.0 \\times 0.25} = \\frac{9.00}{25.00} = 0.360',
          answer: '36.0% of solute B extracted into the organic layer in one stage',
        },
      ],
      examinerNote:
        'A higher tie-line slope favoring $L_2$ raises the solute concentration there ($0.27 > 0.24$), yet total recovery still depends heavily on the *phase mass ratio* $m_{L2}/m_{L1}$—adding more solvent $C$ slides $F$ right toward $L_2$ and dramatically boosts recovery.',
    },
  ],
};
