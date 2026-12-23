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
 * Eight worked multi-part IChO-style phase equilibria problems (two per chapter).
 * All numerical values verified with R = 8.314462618 J/(mol·K).
 */
export const SOLVED_PROBLEMS: Record<ChapterId, SolvedProblem[]> = {
  gibbs_convex_hulls: [
    {
      id: 'p1_regular_lle',
      code: 'Problem 1.1',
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
      code: 'Problem 1.2',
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
        'A fast sign-check: when integrating from $x_1 = 0$ (where $\\ln\\gamma_2(0) = 0$) to $x_1$, the boundary condition fixes the integration constant to zero automatically. You can also test your answer visually on Chapter 01’s Margules plot.',
    },
  ],

  binary_projections: [
    {
      id: 'p2_azeotrope',
      code: 'Problem 2.1',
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
          equation:
            '\\frac{\\Omega}{RT} = 1.443 < 2.000',
          answer: 'Homogeneous azeotrope (single liquid phase)',
        },
      ],
      examinerNote:
        'Always cross-check $P_{\\text{az}}$ from the second component: $\\gamma_2 = e^{1.4433(0.740)^2} = 2.204$, giving $\\gamma_2 p_2^* = 2.204 \\times 0.60 = 1.323\\text{ bar}$. Identical values confirm your algebra.',
    },
    {
      id: 'p2_rayleigh',
      code: 'Problem 2.2',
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
  ],

  solid_liquid_topologies: [
    {
      id: 'p3_naphthalene_benzene',
      code: 'Problem 3.1',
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
            '\\frac{1}{T} = \\frac{1}{353} - \\frac{\\ln(0.25)}{2285.2} = 0.0034396\\text{ K}^{-1} \\implies T = 290.7\\text{ K}',
          answer: 'Pure solid naphthalene (A) crystallizes first at 290.7 K',
        },
      ],
      examinerNote:
        'Notice that despite naphthalene having a much higher melting point ($353\\text{ K}$ vs $279\\text{ K}$), the eutectic sits very close to pure benzene ($x_B = 0.864$) because naphthalene’s higher $\\Delta_{\\text{fus}}H$ produces a stiffer solubility drop.',
    },
    {
      id: 'p3_tammann_peritectic',
      code: 'Problem 3.2',
      title: 'Decoding a Peritectic Reaction from Tammann Arrest Times',
      level: 'IChO Gold',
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
  ],

  ternary_triangles: [
    {
      id: 'p4_salt_evaporation',
      code: 'Problem 4.1',
      title: 'Isothermal Evaporation Yield in an Aqueous Ternary Salt System',
      level: 'National Final',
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
      code: 'Problem 4.2',
      title: 'Alkemade Sub-Triangle Identification & Phase Fractions',
      level: 'IChO Gold',
      context:
        'A ternary solid-state system $A$–$B$–$C$ contains a congruent binary compound $BC = (0.00, 0.50, 0.50)$ and a congruent ternary compound $T = ABC = (0.36, 0.32, 0.32)$. The Alkemade triangulation includes the compatibility sub-triangle $(B, BC, T)$ with pure $B = (0, 1, 0)$. Consider a solidified equilibrium mixture of overall composition $P = (0.18, 0.44, 0.38)$.',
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
          answer: 'Confirmed inside (B, BC, T); equilibrium solids are B + BC + ABC',
        },
      ],
      examinerNote:
        'If any solved fraction turns out negative, the mixture lies *outside* that sub-triangle — simply switch to the adjacent Alkemade triangle across the edge corresponding to the negative vertex.',
    },
  ],
};
