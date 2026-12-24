export interface DerivationStep {
  label: string;
  equation: string;
  note: string;
}

export interface LemmaDeepGuide {
  intuition: string;
  derivationSteps: DerivationStep[];
  diagramReading: string;
}

/**
 * Deep conceptual intuition, step-by-step derivations, and diagram-reading
 * guidance mapped to each of the 10 IChO lemma IDs.
 */
export const LEMMA_DEEP_GUIDES: Record<string, LemmaDeepGuide> = {
  chemical_potential_slopes: {
    intuition:
      'For a pure substance, every phase has its own free-energy plane $\\mu(T, P)$ floating in $(T, P, \\mu)$ space. Raising temperature tilts every plane downward because molar entropy is positive ($-S_m < 0$). Gases hold far more disorder than liquids, and liquids slightly more than solids ($S_g \\gg S_\\ell > S_s$), so the gas plane dives steeply and eventually undercuts the liquid, which earlier undercut the solid. Raising pressure pushes every plane upward in proportion to molar volume ($+V_m > 0$): gas shoots up dramatically while compact solids and liquids barely budge.',
    derivationSteps: [
      {
        label: '1. Reduce the fundamental differential to $C = 1$',
        equation:
          'G = n\\mu(T, P) \\implies d\\mu = -S_m\\,dT + V_m\\,dP',
        note: 'For a single pure component, molar Gibbs energy and chemical potential are identical functions of $(T, P)$.',
      },
      {
        label: '2. Read first and second temperature derivatives',
        equation:
          '\\left(\\frac{\\partial\\mu}{\\partial T}\\right)_P = -S_m < 0, \\qquad \\left(\\frac{\\partial^2\\mu}{\\partial T^2}\\right)_P = -\\frac{C_{p,m}}{T} < 0',
        note: 'Positive heat capacity forces every $\\mu(T)$ curve to bend strictly concave downward—never upward.',
      },
      {
        label: '3. Compare pressure sensitivity across phases',
        equation:
          '\\Delta\\mu_{\\text{cond}} \\approx V_m\\,\\Delta P, \\qquad \\Delta\\mu_{\\text{gas}} = RT\\ln\\!\\left(\\frac{P}{P^\\circ}\\right)',
        note: 'A tenfold jump in pressure shifts $\\mu_g$ by $+RT\\ln 10 \\approx +5.7\\text{ kJ/mol}$ at $300\\text{ K}$, while moving $\\mu_\\ell$ by only $\\sim 20\\text{ J/mol}$.',
      },
    ],
    diagramReading:
      'In Chapter 01, drag the pressure slider from $0.1\\text{ bar}$ to $5\\text{ bar}$ while watching the $\\mu(T)$ curves below. The dashed teal gas curve lifts dramatically—pushing $T_b$ sharply right—while the solid and liquid lines barely move. Below $P_{\\text{tp}}$, the gas line drops so low it intercepts the solid directly (sublimation).',
  },

  clapeyron_clausius: {
    intuition:
      'A phase boundary on a $P$–$T$ map is simply the intersection seam where two floating $\\mu(T, P)$ planes cross. Moving a tiny step $(dT, dP)$ along that seam keeps both phases equally stable, so both chemical potentials must drop by the exact same amount: $d\\mu^\\alpha = d\\mu^\\beta$. Equating those changes turns entropy and volume differences directly into the slope $dP/dT$. When a substance expands on freezing like water ice, $\\Delta_{\\text{fus}}V < 0$, forcing the melting seam to tilt backward to the left.',
    derivationSteps: [
      {
        label: '1. Equate chemical-potential changes along coexistence',
        equation:
          '-S_m^\\alpha\\,dT + V_m^\\alpha\\,dP = -S_m^\\beta\\,dT + V_m^\\beta\\,dP \\implies \\frac{dP}{dT} = \\frac{\\Delta S_m}{\\Delta V_m}',
        note: 'Substitute reversible latent heat $\\Delta S_m = \\Delta H_m / T$ to obtain the exact Clapeyron equation for any first-order transition.',
      },
      {
        label: '2. Simplify for vaporization or sublimation',
        equation:
          '\\Delta V_m \\approx V_g = \\frac{RT}{P} \\implies \\frac{d\\ln P}{dT} = \\frac{\\Delta_{\\text{vap}}H_m}{RT^2}',
        note: 'This assumes $V_g \\gg V_{\\text{cond}}$ and ideal vapor behavior—valid far below the critical point $(T_c, P_c)$.',
      },
      {
        label: '3. Integrate assuming constant $\\Delta H_m$',
        equation:
          '\\ln\\!\\left(\\frac{P_2}{P_1}\\right) = -\\frac{\\Delta H_m}{R}\\!\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)',
        note: 'At the triple point, Hess’s law requires $\\Delta_{\\text{sub}}H_m = \\Delta_{\\text{fus}}H_m + \\Delta_{\\text{vap}}H_m$, so the sublimation line meets the triple point more steeply than vaporization.',
      },
    ],
    diagramReading:
      'Toggle between Normal Substance and Water Anomaly on Chapter 01 and inspect the Clapeyron readout. Normal substances have positive $dP/dT$ (solid favored by compression); water has negative $dP/dT \\approx -135\\text{ bar/K}$ (liquid favored by compression).',
  },

  raoult_henry_standard_states: {
    intuition:
      'Inside a mixture, a molecule of species 1 feels different neighbors than in pure liquid 1. If $1$–$2$ attractions are weaker than average ($\\Omega > 0$), species 1 escapes more readily into vapor than Raoult’s law predicts ($p_1 > x_1 p_1^*$, $\\gamma_1^R > 1$). When $x_1$ is tiny, every molecule of 1 is surrounded almost entirely by 2, so its escape tendency settles onto a straight line of slope $k_{H,1}$ (Henry’s law). Raoult and Henry simply pick opposite ends of the composition axis to define $\\gamma = 1$ — the actual physical $\\mu_1$ and $p_1$ never change.',
    derivationSteps: [
      {
        label: '1. Express vapor-liquid equilibrium for ideal vapor',
        equation:
          '\\mu_1^\\ell = \\mu_1^\\circ(T,P) + RT\\ln(\\gamma_1 x_1) = \\mu_1^g(T,P^\\circ) + RT\\ln\\!\\left(\\frac{p_1}{P^\\circ}\\right)',
        note: 'Using the pure-liquid standard state ($\\mu_1^{\\circ,R} = \\mu_1^{g,\\circ} + RT\\ln(p_1^*/P^\\circ)$) yields $p_1 = \\gamma_1^R x_1 p_1^*$.',
      },
      {
        label: '2. Switch to the Henry infinite-dilution standard state',
        equation:
          'k_{H,1} \\equiv \\lim_{x_1 \\to 0}\\frac{p_1}{x_1} = \\gamma_1^{\\infty,R}\\,p_1^*, \\qquad p_1 = \\gamma_1^H x_1 k_{H,1}',
        note: 'Equating the two expressions for $p_1$ forces $\\gamma_1^R = \\gamma_1^{\\infty,R}\\,\\gamma_1^H$ at every single composition.',
      },
      {
        label: '3. Shift between reference chemical potentials',
        equation:
          '\\mu_1^{\\circ, H} - \\mu_1^{\\circ, R} = RT\\ln\\gamma_1^{\\infty,R} = RT\\ln\\!\\left(\\frac{k_{H,1}}{p_1^*}\\right)',
        note: 'In a symmetric regular solution, $\\ln\\gamma_1^R = (\\Omega/RT)(1 - x_1)^2$, giving $\\gamma_1^{\\infty,R} = e^{\\Omega/RT}$ and $\\ln\\gamma_1^H = (\\Omega/RT)(x_1^2 - 2x_1)$.',
      },
    ],
    diagramReading:
      'In Chapter 02, drag the mapped $\\Omega$ slider above zero. The real blue $p_1$ curve arches above the faded Raoult line while hugging the dotted amber Henry tangent at $x_1 \\to 0$. Drag $\\Omega$ negative to flip the deviation downward ($k_{H,1} < p_1^*$).',
  },

  colligative_excess_functions: {
    intuition:
      'All four colligative properties share one microscopic cause: dissolving non-volatile solute lowers the solvent’s mole fraction ($x_s < 1$) and adds mixing entropy, dropping the liquid chemical potential line $\\mu_\\ell(T)$ vertically downward by $RT\\ln x_s$. Because pure solid ice and pure vapor are untouched, the lowered liquid line now meets solid further left (freezing-point depression) and meets vapor further right (boiling-point elevation). Across a semipermeable membrane, pressing on the solution with osmotic pressure $\\Pi$ raises $\\mu_\\ell$ back up by $V_s\\Pi$ until equilibrium returns.',
    derivationSteps: [
      {
        label: '1. Balance solvent chemical potential across a membrane',
        equation:
          '\\mu_s^*(T, P) = \\mu_s^*(T, P + \\Pi) + RT\\ln x_s \\approx \\mu_s^*(T, P) + V_{m,s}\\Pi + RT\\ln x_s',
        note: 'In dilute solutions, $\\ln x_s = \\ln(1 - x_{\\text{solute}}) \\approx -x_{\\text{solute}}$, giving van ’t Hoff’s law $\\Pi = i c R T$.',
      },
      {
        label: '2. Shift boiling and freezing crossings',
        equation:
          '\\Delta T_f = \\frac{RT_m^2}{\\Delta_{\\text{fus}}H_s}\\,x_{\\text{eff}} = i K_f m, \\qquad \\Delta T_b = \\frac{RT_b^2}{\\Delta_{\\text{vap}}H_s}\\,x_{\\text{eff}} = i K_b m',
        note: 'Electrolytes multiply the effective particle count by $i = 1 + (\\nu - 1)\\alpha$, where $\\nu$ is the number of ions per formula unit.',
      },
      {
        label: '3. Separate enthalpic and entropic non-ideality',
        equation:
          'S_m^E = -\\left(\\frac{\\partial G_m^E}{\\partial T}\\right)_{P,x}, \\qquad H_m^E = G_m^E + T S_m^E',
        note: 'Whenever an empirical interaction parameter $\\Omega(T) = a - bT$ depends on $T$, the mixture has non-zero excess entropy $S_m^E = b x_1 x_2$.',
      },
    ],
    diagramReading:
      'In Chapter 02’s lower plot, watch the amber $G^E$ parabola shift total $\\Delta_{\\text{mix}}G$ above or below the ideal dashed curve. In the right panel, increase molality $m$ or van ’t Hoff factor $i$ to observe how even a tiny $|\\Delta\\mu_s|$ of tens of joules per mole generates bars of osmotic pressure.',
  },

  common_tangent_equality: {
    intuition:
      'Think of a mixture at overall composition $x_0$ as choosing whether to stay a single uniform fluid or split into two droplets $\\alpha$ and $\\beta$ whose mole-weighted average is still $x_0$. Geometrically, any split lies on the straight chord connecting $(x_\\alpha, G_m(x_\\alpha))$ and $(x_\\beta, G_m(x_\\beta))$. Nature lowers $G_m$ as far as geometrically possible by stretching a taut string beneath the entire free-energy landscape — the lower convex hull. Wherever that string bridges a gap without touching the curve, two coexisting phases share the exact same slope and vertical intercepts.',
    derivationSteps: [
      {
        label: '1. Minimize total Gibbs energy under conservation',
        equation:
          '\\min_{\\alpha,\\beta,f} \\; G_{\\text{tot}} = f\\,G_m^\\alpha(x_\\alpha) + (1-f)\\,G_m^\\beta(x_\\beta), \\quad f x_\\alpha + (1-f) x_\\beta = x_0',
        note: 'Because $f = (x_\\beta - x_0)/(x_\\beta - x_\\alpha)$, varying $x_\\alpha$ and $x_\\beta$ independently tests every chord passing through $x_0$.',
      },
      {
        label: '2. Equal slopes (exchange chemical potential)',
        equation:
          '\\left.\\frac{\\partial G_m^\\alpha}{\\partial x_B}\\right|_{x_\\alpha} = \\left.\\frac{\\partial G_m^\\beta}{\\partial x_B}\\right|_{x_\\beta} = \\frac{G_m^\\beta(x_\\beta) - G_m^\\alpha(x_\\alpha)}{x_\\beta - x_\\alpha}',
        note: 'The derivative at each contact point equals the slope of the connecting chord, so the chord is tangent to both curves simultaneously.',
      },
      {
        label: '3. Identical intercepts via Euler’s theorem',
        equation:
          '\\mu_A(x) = G_m(x) - x\\,G_m\'(x), \\qquad \\mu_B(x) = G_m(x) + (1-x)\\,G_m\'(x)',
        note: 'A single tangent line has unique intercepts at $x_B = 0$ and $x_B = 1$, forcing $\\mu_A^\\alpha = \\mu_A^\\beta$ and $\\mu_B^\\alpha = \\mu_B^\\beta$.',
      },
    ],
    diagramReading:
      'In the $G_m(x_B)$ plot above, toggle the manual tangent ruler and drag $x_\\alpha$ and $x_\\beta$ until the orange chord lies flat underneath both wells. Only at the blue common tangent do the two intercept mismatches $|\\mu_A^\\alpha - \\mu_A^\\beta|$ and $|\\mu_B^\\alpha - \\mu_B^\\beta|$ simultaneously drop to zero.',
  },

  spinodal_binodal_decomposition: {
    intuition:
      'Two stability questions govern a non-ideal mixture: is it safe from small ripples, and is it safe from large fluctuations? Inside the spinodal, $G_m$ bends downward like a hilltop ($G_m\'\' < 0$), so even a tiny concentration ripple splits the mixture into a lower-energy average and grows spontaneously via uphill diffusion. Between the binodal and spinodal, $G_m$ still cups upward locally ($G_m\'\' > 0$), so small fluctuations cost energy and decay; phase separation requires rare nucleation of droplets large enough to reach the opposite well.',
    derivationSteps: [
      {
        label: '1. Expand a tiny fluctuation $x_0 \\pm \\delta x$',
        equation:
          '\\frac{1}{2}\\big[G_m(x_0+\\delta x) + G_m(x_0-\\delta x)\\big] - G_m(x_0) \\approx \\frac{1}{2}\\frac{d^2 G_m}{dx_B^2}(\\delta x)^2',
        note: 'The sign of $G_m\'\'$ directly decides whether spontaneous infinitesimal unmixing lowers or raises free energy.',
      },
      {
        label: '2. Differentiate the regular-solution curve twice',
        equation:
          'G_m\'\'(x) = \\frac{RT}{x(1-x)} - 2\\Omega = 0 \\implies x(1-x) = \\frac{RT}{2\\Omega}',
        note: 'Entropy contributes $+RT/[x(1-x)] > 0$ (stabilizing curvature), while repulsive enthalpy contributes $-2\\Omega < 0$.',
      },
      {
        label: '3. Solve the quadratic for spinodal limits',
        equation:
          'x_{\\text{spin}} = \\frac{1}{2}\\left(1 \\pm \\sqrt{1 - \\frac{2RT}{\\Omega}}\\right), \\qquad T_c = \\frac{\\Omega}{2R}',
        note: 'Real roots appear only below $T_c$. At $T = T_c$, both binodal and spinodal pinch together at $x_c = 0.5$.',
      },
    ],
    diagramReading:
      'Lower $T$ below $T_c$ and drag the green marker across the miscibility dome. Outside the blue binodal it sits on the hull (stable). Inside the red dotted spinodal it sits on a downward-curving arch (unstable). In the shoulder between them, it rests inside a local cup above the blue chord (metastable).',
  },

  gibbs_duhem_slope_constraint: {
    intuition:
      'Molar Gibbs energy is homogeneous of degree one: doubling the system doubles $G$, leaving the intensive potentials $\\mu_1, \\mu_2$ unchanged. That scaling symmetry removes one degree of freedom — you cannot adjust $\\mu_1$ upward without pushing $\\mu_2$ downward. At any composition, the weighted slopes balance like a seesaw with fulcrum at $x_1$: near pure component 2 ($x_1 \\to 0$), component 1 can swing steeply while solvent 2 barely moves (explaining why Raoult’s law holds asymptotically for the solvent).',
    derivationSteps: [
      {
        label: '1. Differentiate $G_m = x_1\\mu_1 + x_2\\mu_2$ at fixed $T, P$',
        equation:
          'dG_m = \\mu_1\\,dx_1 + \\mu_2\\,dx_2 + x_1\\,d\\mu_1 + x_2\\,d\\mu_2',
        note: 'Comparing with the fundamental equation $dG_m = \\mu_1\\,dx_1 + \\mu_2\\,dx_2$ forces $x_1\\,d\\mu_1 + x_2\\,d\\mu_2 = 0$.',
      },
      {
        label: '2. Substitute $\\mu_i = \\mu_i^\\circ + RT\\ln x_i + RT\\ln\\gamma_i$',
        equation:
          'x_1\\,d\\ln x_1 + x_2\\,d\\ln x_2 = dx_1 + dx_2 = 0 \\implies x_1\\,d\\ln\\gamma_1 + x_2\\,d\\ln\\gamma_2 = 0',
        note: 'The ideal mixing terms cancel identically, leaving the exact constraint on excess activity coefficients.',
      },
      {
        label: '3. Integrate by parts to obtain the area test',
        equation:
          '\\frac{G_m^E}{RT} = x_1\\ln\\gamma_1 + x_2\\ln\\gamma_2 \\implies \\frac{d(G_m^E/RT)}{dx_1} = \\ln\\!\\left(\\frac{\\gamma_1}{\\gamma_2}\\right)',
        note: 'Since $G_m^E = 0$ at both pure limits ($x_1 = 0$ and $x_1 = 1$), the integral of $\\ln(\\gamma_1/\\gamma_2)$ over $[0,1]$ vanishes identically.',
      },
    ],
    diagramReading:
      'Adjust the Margules parameters $A_{12}$ and $A_{21}$ beneath the consistency plot. No matter how strongly asymmetric the curves become, the amber positive and negative lobes of $\\ln(\\gamma_1/\\gamma_2)$ cancel to exact zero signed area — a staple IChO check for spotting flawed experimental data.',
  },

  tie_line_lever_rule: {
    intuition:
      'A horizontal tie-line is a straight mass-balance seesaw. Think of placing two weights $n^\\alpha$ and $n^\\beta$ at positions $x^\\alpha$ and $x^\\beta$; their balance point (center of mass) must land at the overall composition $z$. Whichever end is closer to $z$ carries the larger share of moles — just as a heavier child sits closer to the fulcrum.',
    derivationSteps: [
      {
        label: '1. Total and component B mole balances',
        equation:
          'n^\\alpha + n^\\beta = n_{\\text{tot}}, \\qquad n^\\alpha x^\\alpha + n^\\beta x^\\beta = n_{\\text{tot}} z',
        note: 'Two linear equations in two unknowns ($n^\\alpha$ and $n^\\beta$) hold in every two-phase region at constant $T, P$.',
      },
      {
        label: '2. Eliminate $n^\\beta = n_{\\text{tot}} - n^\\alpha$',
        equation:
          'n^\\alpha(x^\\alpha - x^\\beta) = n_{\\text{tot}}(z - x^\\beta) \\implies \\frac{n^\\alpha}{n_{\\text{tot}}} = \\frac{x^\\beta - z}{x^\\beta - x^\\alpha}',
        note: 'Always take the opposite arm of the tie-line divided by the full tie-line span.',
      },
      {
        label: '3. Convert between mass and mole fractions when needed',
        equation:
          '\\frac{m^\\alpha}{m^\\beta} = \\frac{w^\\beta - w_z}{w_z - w^\\alpha} \\quad \\text{vs.} \\quad \\frac{n^\\alpha}{n^\\beta} = \\frac{x^\\beta - z}{z - x^\\alpha}',
        note: 'A mole-fraction diagram gives a mole ratio; a wt% diagram gives a mass ratio. Never mix the two.',
      },
    ],
    diagramReading:
      'Drag the dark marker across the two-phase lens of the $T$–$x$–$y$ diagram. As the marker approaches the blue bubble curve, the right-hand amber lever arm stretches across nearly the whole tie-line, so almost all moles reside in the liquid phase.',
  },

  azeotrope_extremum_condition: {
    intuition:
      'In a $T$–$x$–$y$ lens, vapor is normally richer in the more volatile component, so bubble and dew curves stay separated. Strong repulsive interactions ($\\Omega > 0$) inflate total vapor pressure so strongly that at one intermediate composition the mixture evaporates even more easily than either pure liquid — a minimum-boiling azeotrope. Conversely, strong attractive interactions ($\\Omega < 0$, such as H-bonding between $\\text{CHCl}_3$ and acetone) trap molecules in the liquid, creating a maximum-boiling azeotrope. At either extremum, vapor and liquid compositions merge, leaving zero separation driving force.',
    derivationSteps: [
      {
        label: '1. Apply the Gibbs–Konowaloff theorem at constant $T$',
        equation:
          '\\left(\\frac{\\partial P}{\\partial x_1}\\right)_T = \\frac{P(y_1 - x_1)}{x_1 x_2}\\,\\left(\\text{positive factor}\\right)',
        note: 'More rigorously, from $x_1 d\\ln\\gamma_1 + x_2 d\\ln\\gamma_2 = 0$, $dP/dx_1 = 0$ occurs if and only if $y_1 = x_1$.',
      },
      {
        label: '2. Equate relative volatility to unity',
        equation:
          '\\alpha_{12} = \\frac{\\gamma_1(x_1)\\,p_1^*}{\\gamma_2(x_1)\\,p_2^*} = 1 \\implies \\frac{\\gamma_1(x_1)}{\\gamma_2(x_1)} = \\frac{p_2^*}{p_1^*}',
        note: 'For a symmetric regular solution, $\\ln(\\gamma_1/\\gamma_2) = (\\Omega/RT)(1 - 2x_1)$.',
      },
      {
        label: '3. Find the existence threshold',
        equation:
          'x_1^{\\text{az}} = \\frac{1}{2}\\left(1 - \\frac{RT}{\\Omega}\\ln\\frac{p_1^*}{p_2^*}\\right) \\in (0,1) \\iff |\\Omega| > \\left|RT\\ln\\frac{p_1^*}{p_2^*}\\right|',
        note: 'An azeotrope forms only when non-ideality overcomes the pure-component volatility gap.',
      },
    ],
    diagramReading:
      'Switch between Min, Max, and Hetero-Azeotrope tabs and drag the pressure slider. Watch the red azeotrope dot in both the $T$–$x$–$y$ plot (horizontal tangency) and the mini $y$–$x$ projection (crossing the $y = x$ diagonal). Changing $P$ alters $p_1^*/p_2^*$ via Clausius–Clapeyron, sliding $x_{\\text{az}}$ horizontally.',
  },

  rayleigh_differential_distillation: {
    intuition:
      'Unlike fractional distillation with reflux, a simple still boils off an infinitesimal puff of vapor $dL < 0$ at equilibrium composition $y_1$ and immediately condenses it elsewhere. Because each escaping puff carries away a slightly different composition than the liquid left behind, the pot liquid drifts continuously. The cumulative distillate you collect is the average of every puff ever boiled off — always richer in the volatile component than the instantaneous vapor coming off at the end.',
    derivationSteps: [
      {
        label: '1. Differential mole balance on component 1',
        equation:
          'd(L x_1) = y_1\\,dL \\implies L\\,dx_1 + x_1\\,dL = y_1\\,dL',
        note: 'Since $dL < 0$ represents vapor leaving the still, the pot loses $-y_1\\,dL$ moles of component 1.',
      },
      {
        label: '2. Separate variables and integrate',
        equation:
          '\\frac{dL}{L} = \\frac{dx_1}{y_1(x_1) - x_1} \\implies \\ln\\!\\left(\\frac{L}{L_0}\\right) = \\int_{x_{1,0}}^{x_1}\\frac{dx}{y_1(x) - x}',
        note: 'This integral works for any equilibrium relation $y_1(x)$, including non-ideal and azeotropic mixtures.',
      },
      {
        label: '3. Closed form for constant relative volatility $\\alpha$',
        equation:
          'y_1 = \\frac{\\alpha x_1}{1 + (\\alpha - 1)x_1} \\implies \\ln\\!\\left(\\frac{L}{L_0}\\right) = \\frac{1}{\\alpha-1}\\ln\\frac{x_1}{x_{1,0}} + \\frac{\\alpha}{\\alpha-1}\\ln\\frac{1-x_{1,0}}{1-x_1}',
        note: 'After solving for $L$ and $x_1$, recover the collected distillate average directly by conservation: $\\bar{y}_1 = (L_0 x_{1,0} - L x_1)/(L_0 - L)$.',
      },
    ],
    diagramReading:
      'In the Rayleigh chart, scrub the boil-off slider from $0$ to $0.90$. Notice the dotted amber cumulative average $\\bar{y}$ always stays above the dashed teal instantaneous vapor $y_1$. In Min Azeotrope mode, the liquid trajectory bends away from the red dashed azeotrope line and can never cross it.',
  },

  schroder_van_laar_liquidus: {
    intuition:
      'When you add solute $B$ to pure liquid $A$, you dilute $A$ and lower its chemical potential by $RT\\ln x_A$. Solid $A$ is pure and unaffected by the solute, so it refuses to freeze at $T_{m,A}$ — you must cool down until the entropy advantage of melting shrinks enough to match the dilution term. A larger enthalpy of fusion $\\Delta_{\\text{fus}}H_A$ means chemical potential responds more strongly to cooling, so less freezing-point depression is needed and the liquidus starts flatter.',
    derivationSteps: [
      {
        label: '1. Equate pure-solid and ideal-liquid chemical potentials',
        equation:
          '\\mu_i^{s,*}(T) = \\mu_i^{\\ell,*}(T) + RT\\ln x_i \\implies \\ln x_i = -\\frac{\\Delta_{\\text{fus}} G_i(T)}{RT}',
        note: 'Here $\\Delta_{\\text{fus}} G_i = \\mu_i^{\\ell,*} - \\mu_i^{s,*}$ is positive below $T_{m,i}$, making $\\ln x_i < 0$.',
      },
      {
        label: '2. Assume constant $\\Delta_{\\text{fus}} H_i$ ($\\Delta C_p \\approx 0$)',
        equation:
          '\\Delta_{\\text{fus}} S_i = \\frac{\\Delta_{\\text{fus}} H_i}{T_{m,i}} \\implies \\ln x_i = -\\frac{\\Delta_{\\text{fus}} H_i}{R}\\left(\\frac{1}{T} - \\frac{1}{T_{m,i}}\\right)',
        note: 'This is the integrated Gibbs–Helmholtz relation between the pure melting point $T_{m,i}$ and temperature $T$.',
      },
      {
        label: '3. Intersect the two branches at the eutectic',
        equation:
          'x_A(T_E) + x_B(T_E) = \\exp\\!\\left[-\\frac{\\Delta_{\\text{fus}}H_A}{R}\\!\\left(\\tfrac{1}{T_E}-\\tfrac{1}{T_{m,A}}\\right)\\right] + \\exp\\!\\left[-\\frac{\\Delta_{\\text{fus}}H_B}{R}\\!\\left(\\tfrac{1}{T_E}-\\tfrac{1}{T_{m,B}}\\right)\\right] = 1',
        note: 'Because both exponentials decrease monotonically as $T$ drops, there is a unique eutectic temperature $T_E < \\min(T_{m,A}, T_{m,B})$.',
      },
    ],
    diagramReading:
      'Enable the “Overlay Schröder–van Laar liquidus” checkbox on Chapter 05 and vary $\\Delta_{\\text{fus}}H_A$ and $\\Delta_{\\text{fus}}H_B$. Raising $\\Delta_{\\text{fus}}H_A$ lifts and flattens the left branch, shifting the eutectic composition $x_E$ toward pure $A$.',
  },

  eutectic_peritectic_tammann: {
    intuition:
      'During an isothermal three-phase invariant reaction (eutectic $L \\to \\alpha + \\beta$ or peritectic $L + \\alpha \\to \\beta$), heat keeps leaving the crucible at a nearly constant rate while temperature freezes at $T_{\\text{inv}}$. The duration $t_{\\text{arrest}}$ of that flat plateau measures exactly how much heat of reaction is released, which is directly proportional to the moles undergoing the invariant reaction. That quantity grows linearly from zero at either endpoint ($x_\\alpha$ or $x_\\beta$) and peaks right at the composition where neither reactant is in excess.',
    derivationSteps: [
      {
        label: '1. Apply the condensed Gibbs phase rule',
        equation:
          'F_{\\text{cond}} = C - P + 1 = 2 - 3 + 1 = 0 \\quad (\\text{at fixed } P)',
        note: 'Zero degrees of freedom lock both temperature and all three phase compositions until one phase disappears.',
      },
      {
        label: '2. Piecewise-linear eutectic arrest time',
        equation:
          't_{\\text{arrest}}(z) = \\begin{cases} t_{\\max}\\dfrac{z - x_\\alpha}{x_E - x_\\alpha}, & x_\\alpha \\le z \\le x_E \\\\[6pt] t_{\\max}\\dfrac{x_\\beta - z}{x_\\beta - x_E}, & x_E \\le z \\le x_\\beta \\end{cases}',
        note: 'For a eutectic, 100% of the sample reacts only at $z = x_E$, so the triangle apex marks $x_E$.',
      },
      {
        label: '3. Piecewise-linear peritectic arrest time',
        equation:
          'L(x_P) + \\alpha(x_\\alpha) \\longrightarrow \\beta(x_\\beta) \\quad (x_P < x_\\beta < x_\\alpha)',
        note: 'Both reactants are completely consumed into pure $\\beta$ only at $z = x_\\beta$; thus the Tammann apex locates the compound stoichiometry, not $x_P$.',
      },
    ],
    diagramReading:
      'Compare the Tammann triangle directly below the $T$–$x$ map as you switch between Simple Eutectic and Peritectic tabs. In Simple Eutectic mode the apex sits under the liquidus V-notch ($x_E$); in Peritectic mode the apex shifts to the compound line ($x_{AB} = 0.50$).',
  },

  congruent_vs_incongruent_melting: {
    intuition:
      'Imagine a narrow, sharp parabola $G_{AB}(x)$ pinned at $x_B = 0.50$ competing against the broad liquid bowl $G_L(x)$ and the terminal solids $\\alpha$ and $\\beta$. At low temperature, $G_{AB}$ pokes deeply below the line joining $\\alpha$ and $\\beta$, so $AB$ is stable. As you heat up, the liquid bowl drops relative to all solids. If $G_{AB}$ stays below the $\\alpha$–$L$–$\\beta$ envelope until its own tip finally touches $G_L$ directly, it melts cleanly into liquid of composition $0.50$ (congruent). If $G_{AB}$ sits slightly too high, the common tangent from $\\beta$ to $L$ slices underneath it first — the compound decomposes into $L + \\beta$ before reaching its own melting point (incongruent / peritectic).',
    derivationSteps: [
      {
        label: '1. Stability criterion against neighbor solids',
        equation:
          'G_{AB}(x_c, T) < \\frac{x_\\beta - x_c}{x_\\beta - x_\\alpha}\\,G_\\alpha + \\frac{x_c - x_\\alpha}{x_\\beta - x_\\alpha}\\,G_\\beta',
        note: 'If this inequality fails, $AB$ decomposes in the solid state and never appears on the equilibrium phase diagram.',
      },
      {
        label: '2. Congruent melting condition',
        equation:
          'G_{AB}(x_c, T_m) = G_L(x_c, T_m) \\quad \\text{with } G_{AB} < G_{\\text{hull}}(L, \\beta) \\text{ for all } T < T_m',
        note: 'Because $G_L$ has a smooth horizontal tangent only if the system is symmetric around $x_c$, the congruent liquidus always has a rounded maximum $dT/dx_B = 0$ when liquid is dissociated.',
      },
      {
        label: '3. Incongruent decomposition condition',
        equation:
          'G_{AB}(x_c, T_P) = \\frac{x_\\beta - x_c}{x_\\beta - x_P}\\,G_L(x_P, T_P) + \\frac{x_c - x_P}{x_\\beta - x_P}\\,G_\\beta(x_\\beta, T_P)',
        note: 'At $T_P$, $AB$ lies exactly on the common tangent between $L(x_P)$ and $\\beta(x_\\beta)$. Above $T_P$, that tangent cuts below $G_{AB}$.',
      },
    ],
    diagramReading:
      'In Congruent Compound mode, slowly raise the “Compound $\\Delta_f G_{AB}$ shift” slider above zero while watching the competing Gibbs curves. Watch the orange $G_{AB}$ minimum rise across the red dashed convex hull — turning a stable congruent peak into a metastable shoulder and finally erasing it completely.',
  },

  ternary_tie_simplices_alkemade: {
    intuition:
      'Adding a third component lifts the Gibbs landscape from a 2D curve over a line segment to a 3D surface over an equilateral triangle. Instead of rolling a tangent ruler underneath a curve, you press a flat glass plane up against the bottom of the surface. Where the plane touches two points you get a tie-line; where it touches three non-collinear points you get a flat tie-triangle locking three coexisting phases in invariant balance. In aqueous salt diagrams, removing pure solvent $A$ ($\\text{H}_2\\text{O}$) leaves the ratio of dissolved solutes $x_B/x_C$ unchanged, forcing the mixture to march straight away from apex $A$.',
    derivationSteps: [
      {
        label: '1. Viviani’s theorem for barycentric coordinates',
        equation:
          'x_A + x_B + x_C = 1, \\qquad x_i = \\frac{d_i}{h_{\\text{triangle}}}',
        note: 'The fraction $x_A$ is the perpendicular distance from the point to the opposite edge $BC$, divided by the triangle altitude.',
      },
      {
        label: '2. 2D barycentric lever rule inside a tie-triangle',
        equation:
          '\\mathbf{z} = f_1\\mathbf{p}_1 + f_2\\mathbf{p}_2 + f_3\\mathbf{p}_3, \\qquad f_i = \\frac{\\operatorname{Area}(\\mathbf{z}, \\mathbf{p}_j, \\mathbf{p}_k)}{\\operatorname{Area}(\\mathbf{p}_1, \\mathbf{p}_2, \\mathbf{p}_3)}',
        note: 'Each phase fraction $f_i$ equals the opposite sub-triangle area divided by the full tie-triangle area.',
      },
      {
        label: '3. Evaporation and crystallization rays',
        equation:
          '\\frac{dx_B}{dx_C} = \\frac{x_B}{x_C} \\; (\\text{evap. of } A), \\qquad \\mathbf{z}(s) = \\mathbf{p}_{\\text{solid}} + s(\\mathbf{z}_0 - \\mathbf{p}_{\\text{solid}}) \\; (s \\ge 1)',
        note: 'Subtracting pure solid pushes the remaining liquid composition radially away from the precipitating solid vertex until a second saturation boundary is reached.',
      },
    ],
    diagramReading:
      'Keep the evaporation ray enabled and drag the dark marker anywhere in the triangle. Notice the dashed teal ray always passes through apex $A$ ($\\text{H}_2\\text{O}$) and preserves the exact solute ratio $x_B/x_C$. Switch to Alkemade Tie-Triangles to watch the opposite sub-triangle lever fractions update live.',
  },
};
