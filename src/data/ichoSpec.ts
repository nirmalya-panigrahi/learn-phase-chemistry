import type {SectionId} from '../types/thermo';

export interface LemmaSpec {
  id: string;
  name: string;
  statement: string;
  governingEquations: string[];
  keyInvariants: string[];
  boundaryLimits: {label: string; text: string}[];
  useCases: string[];
  pitfalls: string[];
  drill: {
    setup: string;
    question: string;
    expectedCheck: string;
  };
}

export type ChapterId = Exclude<SectionId, 'overview'>;

export interface SectionSpec {
  id: ChapterId;
  chapter: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  canvasCoupling: string;
  lemmas: LemmaSpec[];
}

export const ICHO_SPEC: Record<ChapterId, SectionSpec> = {
  pure_phase_boundaries: {
    id: 'pure_phase_boundaries',
    chapter: '01',
    shortLabel: 'Pure Phases',
    title: 'Pure-Component Phases and Clapeyron Equilibria',
    subtitle:
      'Chemical potential planes μ(T, P), entropy and volume slopes, Clapeyron coexistence lines, triple points, and the water anomaly.',
    canvasCoupling:
      'Links μ(T) phase-crossing intersections directly to the P–T coexistence map and live Clapeyron / Clausius–Clapeyron slopes.',
    lemmas: [
      {
        id: 'chemical_potential_slopes',
        name: 'Fundamental Differential and μ(T, P) Slope Hierarchy',
        statement:
          'For any pure substance, molar Gibbs free energy equals chemical potential μ(T, P). Its partial derivatives are locked to molar entropy and molar volume: (∂μ/∂T)_P = −S_m < 0 and (∂μ/∂P)_T = +V_m > 0. The stable phase at any (T, P) is strictly the lowest μ surface.',
        governingEquations: [
          'd\\mu = -S_m\\,dT + V_m\\,dP',
          '\\left(\\frac{\\partial\\mu}{\\partial T}\\right)_P = -S_m, \\qquad \\left(\\frac{\\partial\\mu}{\\partial P}\\right)_T = V_m',
          'S_g \\gg S_\\ell > S_s \\implies \\left(\\frac{\\partial\\mu_g}{\\partial T}\\right)_P \\ll \\left(\\frac{\\partial\\mu_\\ell}{\\partial T}\\right)_P < \\left(\\frac{\\partial\\mu_s}{\\partial T}\\right)_P < 0',
        ],
        keyInvariants: [
          'Because S_m > 0, every μ(T) curve slopes strictly downward with temperature',
          'Because V_m > 0, raising P raises every μ(T) curve—most strongly for gases (V_g ≫ V_l, V_s)',
          'Curvature (∂²μ/∂T²)_P = −C_p,m/T < 0 forces μ(T) to bend slightly concave downward',
        ],
        boundaryLimits: [
          {
            label: 'Triple point',
            text: 'All three μ(T, P) planes intersect simultaneously at a single invariant point (F = 1 − 3 + 2 = 0).',
          },
          {
            label: 'Critical point',
            text: 'Liquid and gas μ planes merge smoothly as Δ_vap S → 0 and Δ_vap V → 0; no phase boundary exists beyond (T_c, P_c).',
          },
        ],
        useCases: [
          'Explaining why boiling points change tens of kelvin per decade of pressure while melting points barely shift.',
          'Sketching μ(T) diagrams to predict whether lowering P below P_triple induces direct sublimation.',
        ],
        pitfalls: [
          'Drawing μ(T) curving upward instead of concave downward (forgetting C_p > 0).',
          'Assuming liquid always lies below solid at elevated pressure even when V_s > V_l (water ice).',
        ],
        drill: {
          setup:
            'At T = 300 K and 1 bar, Δ_fus S = 30 J/(mol·K) and Δ_fus V = +2.0 cm³/mol.',
          question:
            'Estimate the change in melting temperature ΔT_m when pressure increases to 10 bar (ΔP = +9 bar).',
          expectedCheck:
            'ΔT_m = ΔP·ΔV / ΔS = (9×10⁵ Pa)(2.0×10⁻⁶ m³/mol) / 30 J/(mol·K) = +0.060 K.',
        },
      },
      {
        id: 'clapeyron_clausius',
        name: 'Clapeyron and Clausius–Clapeyron Coexistence Law',
        statement:
          'Along any two-phase coexistence curve μ^α(T, P) = μ^β(T, P), equality of differentials dμ^α = dμ^β fixes the exact coexistence slope dP/dT = ΔH/(TΔV). For condensed–vapor lines well below T_c, ideal-gas volume yields the logarithmic Clausius–Clapeyron equation.',
        governingEquations: [
          '\\frac{dP}{dT} = \\frac{\\Delta S_m}{\\Delta V_m} = \\frac{\\Delta H_m}{T\\,\\Delta V_m} \\quad (\\text{exact Clapeyron})',
          '\\frac{d\\ln P}{dT} = \\frac{\\Delta_{\\text{vap}} H_m}{RT^2} \\implies \\ln\\!\\left(\\frac{P_2}{P_1}\\right) = -\\frac{\\Delta_{\\text{vap}} H_m}{R}\\!\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)',
          '\\Delta_{\\text{sub}} H_m = \\Delta_{\\text{fus}} H_m + \\Delta_{\\text{vap}} H_m \\quad (\\text{at the triple point})',
        ],
        keyInvariants: [
          'Solid–liquid slope is negative if and only if the solid is less dense than the liquid (Δ_fus V < 0)',
          'On a ln P vs. 1/T plot, the sublimation line is strictly steeper than the vaporization line',
          'Hess’s law links the three enthalpy slopes around every triple point',
        ],
        boundaryLimits: [
          {
            label: 'Ideal-gas breakdown',
            text: 'Near T_c, V_g − V_l shrinks toward zero and vapor non-ideality invalidates Clausius–Clapeyron.',
          },
          {
            label: 'Temperature-dependent ΔH',
            text: 'Over wide T ranges, Kirchhoff’s law (ΔC_p) adds a (ΔC_p/R) ln(T_2/T_1) term to ln(P_2/P_1).',
          },
        ],
        useCases: [
          'Finding triple-point coordinates by intersecting ln P_sub(T) and ln P_vap(T) lines.',
          'Calculating vacuum distillation boiling points and high-pressure ice melting depression.',
        ],
        pitfalls: [
          'Using Δ_vap H in kJ/mol with R = 8.314 J/(mol·K) or forgetting to convert P from bar to Pa in the exact Clapeyron formula.',
          'Applying Clausius–Clapeyron to a solid–liquid equilibrium line.',
        ],
        drill: {
          setup:
            'Sublimation: ln(P/bar) = 17.5 − 6100/T; Vaporization: ln(P/bar) = 13.8 − 5000/T.',
          question: 'Calculate the triple-point temperature T_tp and Δ_fus H_m.',
          expectedCheck:
            'T_tp = (6100 − 5000)/(17.5 − 13.8) = 297.3 K;  Δ_fus H = (6100 − 5000)R = 9.15 kJ/mol.',
        },
      },
    ],
  },

  solutions_activity: {
    id: 'solutions_activity',
    chapter: '02',
    shortLabel: 'Activity & Laws',
    title: 'Solutions, Activity, and Colligative Properties',
    subtitle:
      'Bridging pure substances to mixtures via μᵢ = μᵢ° + RT ln(γᵢxᵢ), Raoult vs. Henry standard states, colligative lowering, and excess functions.',
    canvasCoupling:
      'Updates Raoult/Henry vapor-pressure lines, excess Gibbs energy G^E, and dilute solvent chemical-potential lowering from shared T and Ω.',
    lemmas: [
      {
        id: 'raoult_henry_standard_states',
        name: 'Activity, Chemical Potential, and Raoult vs. Henry States',
        statement:
          'When components mix, each chemical potential shifts from its reference state by RT ln aᵢ = RT ln(γᵢxᵢ). The Raoult reference uses the pure liquid (γᵢ → 1 as xᵢ → 1), whereas the Henry reference extrapolates the infinitely dilute slope k_H (γᵢ^H → 1 as xᵢ → 0).',
        governingEquations: [
          '\\mu_i(T, P, \\mathbf{x}) = \\mu_i^\\circ(T, P) + RT\\ln a_i = \\mu_i^\\circ + RT\\ln(\\gamma_i x_i)',
          '\\text{Raoult: } p_i = \\gamma_i^R x_i p_i^*, \\qquad \\text{Henry: } p_i = \\gamma_i^H x_i k_{H,i}',
          '\\gamma_i^R = \\gamma_i^H \\cdot \\gamma_i^{\\infty, R}, \\qquad \\mu_i^{\\circ, H} - \\mu_i^{\\circ, R} = RT\\ln\\!\\left(\\frac{k_{H,i}}{p_i^*}\\right)',
        ],
        keyInvariants: [
          'Physical chemical potential μᵢ and vapor pressure pᵢ are independent of reference-state choice',
          'For a regular solution, ln γ₁^R = (Ω/RT) x₂² and k_{H,1} = p₁* exp(Ω/RT)',
          'Positive deviation (Ω > 0) gives γᵢ^R > 1 and k_H > p*; negative deviation (Ω < 0) gives γᵢ^R < 1',
        ],
        boundaryLimits: [
          {
            label: 'Ideal solution (Ω = 0)',
            text: 'Raoult and Henry lines coincide everywhere: k_{H,i} = p_i* and γ_i^R = γ_i^H = 1.',
          },
          {
            label: 'Infinite dilution (x₁ → 0)',
            text: 'Solute 1 follows Henry’s law asymptotically while solvent 2 follows Raoult’s law simultaneously (via Gibbs–Duhem).',
          },
        ],
        useCases: [
          'Converting between Henry and Raoult activity coefficients without losing thermodynamic consistency.',
          'Computing Δ_mix G, Δ_mix H, Δ_mix S, and excess functions G^E, H^E, S^E from Ω(T).',
        ],
        pitfalls: [
          'Setting γ_1^R = γ_2^H inside an equilibrium constant or phase-distribution balance.',
          'Assuming Δ_mix S^E = 0 when Ω depends explicitly on temperature (since S^E = −∂G^E/∂T).',
        ],
        drill: {
          setup:
            'At 298 K, p₁* = 1.00 bar, k_{H,1} = 2.40 bar, and at x₁ = 0.05 the measured pressure is p₁ = 0.114 bar.',
          question: 'Find both γ₁^R and γ₁^H at x₁ = 0.05.',
          expectedCheck:
            'γ₁^R = 0.114 / (0.05 × 1.00) = 2.28;  γ₁^H = 0.114 / (0.05 × 2.40) = 0.95.',
        },
      },
      {
        id: 'colligative_excess_functions',
        name: 'Colligative Lowering and Excess Thermodynamic Functions',
        statement:
          'Adding non-volatile solute lowers solvent chemical potential by RT ln x_solvent < 0, automatically depressing the freezing point, elevating the boiling point, and requiring osmotic pressure Π to restore μ_solvent equality across a membrane. For real mixtures, temperature derivatives of G^E isolate H^E and S^E.',
        governingEquations: [
          '\\Delta T_f = i K_f m, \\qquad \\Delta T_b = i K_b m, \\qquad \\Pi = i c R T',
          'K_f = \\frac{RT_{m}^2 M_s}{\\Delta_{\\text{fus}}H_s}, \\qquad K_b = \\frac{RT_{b}^2 M_s}{\\Delta_{\\text{vap}}H_s}',
          'S_m^E = -\\left(\\frac{\\partial G_m^E}{\\partial T}\\right)_{P,x}, \\qquad H_m^E = G_m^E + T S_m^E = -T^2\\left(\\frac{\\partial(G_m^E/T)}{\\partial T}\\right)_{P,x}',
        ],
        keyInvariants: [
          'Every colligative shift depends on total effective solute particle count (van ’t Hoff factor i)',
          'At constant (T, P), lowering μ_solvent pushes the μ_l curve down, widening the liquid temperature window',
          'G_m^E = H_m^E − T S_m^E determines whether heat is absorbed or released on mixing',
        ],
        boundaryLimits: [
          {
            label: 'Ideal regular solution (dΩ/dT = 0)',
            text: 'S_m^E = 0 and H_m^E = G_m^E = Ω x₁ x₂ (athermal vs. regular distinction).',
          },
          {
            label: 'Athermal solution (Ω ∝ T)',
            text: 'H_m^E = 0 while G_m^E = −T S_m^E (purely entropic non-ideality, e.g., polymers of different sizes).',
          },
        ],
        useCases: [
          'Determining electrolyte degree of dissociation α from freezing-point depression or osmotic pressure.',
          'Separating enthalpic and entropic mixing contributions from a measured G^E(T, x) expression.',
        ],
        pitfalls: [
          'Confusing molarity c (used in Π = icRT) with molality m (used in ΔT_f and ΔT_b).',
          'Forgetting the negative sign in S^E = −(∂G^E/∂T)_P.',
        ],
        drill: {
          setup:
            'A mixture obeys G_m^E = x₁x₂(6000 − 10T) J/mol at T = 300 K and x₁ = 0.50.',
          question: 'Calculate G_m^E, S_m^E, and H_m^E per mole of mixture.',
          expectedCheck:
            'G_m^E = +750 J/mol,  S_m^E = +2.50 J/(mol·K),  H_m^E = +1500 J/mol (ideal at T = 600 K).',
        },
      },
    ],
  },

  gibbs_convex_hulls: {
    id: 'gibbs_convex_hulls',
    chapter: '03',
    shortLabel: 'Convex Hulls',
    title: 'Gibbs Landscapes and Convex Hulls',
    subtitle:
      'Free-energy convexity, common tangent intercepts, spinodal instability, and Gibbs–Duhem consistency.',
    canvasCoupling:
      'Synchronizes Gₘ(x) curves with lower convex envelopes, supporting tangent lines, and chemical potential intercepts.',
    lemmas: [
      {
        id: 'common_tangent_equality',
        name: 'Common Tangent and Chemical Potential Lemma',
        statement:
          'At constant T and P, phases α and β coexist in equilibrium if and only if their molar Gibbs free-energy curves share a supporting tangent line of slope (μ_B − μ_A), yielding identical intercepts μ_A and μ_B on the x_B = 0 and x_B = 1 axes.',
        governingEquations: [
          'G_m(x_B) = x_A\\mu_A + x_B\\mu_B',
          '\\mu_A = G_m(x_B) - x_B\\frac{dG_m}{dx_B}, \\qquad \\mu_B = G_m(x_B) + (1 - x_B)\\frac{dG_m}{dx_B}',
          '\\Delta_{\\text{mix}} G_m^{\\text{reg}} = RT(x_A\\ln x_A + x_B\\ln x_B) + \\Omega x_A x_B',
        ],
        keyInvariants: [
          'μᵢᵅ = μᵢᵝ for every component i',
          'dGₘᵅ/dx_B = dGₘᵝ/dx_B = μ_B − μ_A',
          'G_hull(x) ≤ Gₘᵅ(x), Gₘᵝ(x) for all x ∈ [0, 1]',
          'Activity ratio: (γᵢᵅ / γᵢᵝ) = (xᵢᵝ / xᵢᵅ) for identical reference states',
        ],
        boundaryLimits: [
          {
            label: 'Critical consolute point',
            text: 'At Ω/RT = 2 (symmetric regular solution), binodal and spinodal merge at x_B = 0.5; tie-line length collapses to zero.',
          },
          {
            label: 'Miscibility gap closure',
            text: 'Above UCST (or below LCST), Gₘ is strictly convex and the common tangent degenerates to a single-point tangent.',
          },
          {
            label: 'Pure-component limit',
            text: 'As x_B → 0, dGₘ/dx_B → −∞ due to RT ln x_B, preventing complete immiscibility at any T > 0.',
          },
        ],
        useCases: [
          'Extracting excess Gibbs parameters from measured coexisting phase compositions.',
          'Proving whether a proposed two-phase tie is metastable with respect to a newly introduced third phase curve.',
        ],
        pitfalls: [
          'Equating Gₘ(x_α) = Gₘ(x_β) instead of matching slopes and intercepts.',
          'Using Henry’s law reference state for one phase and Raoult’s law for the other when equating γᵢxᵢ.',
        ],
        drill: {
          setup: 'Symmetric regular solution with Ω / (RT) = 2.5.',
          question:
            'Find the equilibrium binodal compositions x_Bᵅ and x_Bᵝ where dGₘ/dx_B = 0.',
          expectedCheck:
            'ln(x / (1 − x)) + 2.5(1 − 2x) = 0  ⇒  x_α ≈ 0.145,  x_β ≈ 0.855.',
        },
      },
      {
        id: 'spinodal_binodal_decomposition',
        name: 'Binodal vs. Spinodal Stability Partition',
        statement:
          'The binodal defines global coexistence via the convex hull, whereas the spinodal defines the local stability limit where d²Gₘ/dx² = 0 (or det(Hessian) = 0 in ternary and multicomponent space).',
        governingEquations: [
          '\\text{Binodal (symmetric regular): } \\frac{\\Omega}{RT} = \\frac{\\ln\\big((1-x)/x\\big)}{1 - 2x}',
          '\\text{Spinodal: } \\frac{d^2 G_m}{dx^2} = \\frac{RT}{x(1-x)} - 2\\Omega = 0 \\implies x_{\\text{spin}} = \\tfrac{1}{2}\\!\\left(1 \\pm \\sqrt{1 - \\tfrac{2RT}{\\Omega}}\\right)',
          '\\text{Critical point: } \\frac{d^2 G_m}{dx^2} = 0 \\quad \\text{and} \\quad \\frac{d^3 G_m}{dx^3} = 0',
        ],
        keyInvariants: [
          'Spinodal lies strictly inside or tangent to the binodal',
          'Outside binodal: globally stable (single phase)',
          'Between binodal and spinodal: metastable (requires nucleation barrier ΔG*)',
          'Inside spinodal: locally unstable (uphill diffusion, D_eff < 0)',
        ],
        boundaryLimits: [
          {
            label: 'Critical consolute point',
            text: 'Binodal, spinodal, and inflection points coincide at (x_c, T_c).',
          },
          {
            label: 'Asymmetric Margules skew',
            text: 'In a 2-parameter Margules model (Gᴱ/RT = x₁x₂[A₂₁x₁ + A₁₂x₂]), x_c shifts away from 0.5.',
          },
        ],
        useCases: [
          'Computing T_c and x_c from an empirical polynomial Gₘᴱ(x, T).',
          'Explaining why quenched polymer/alloy melts produce interconnected bicontinuous textures inside the spinodal.',
        ],
        pitfalls: [
          'Confusing the spinodal curve with an equilibrium phase boundary.',
          'Checking only diagonal second derivatives in a ternary system without evaluating the Hessian determinant.',
        ],
        drill: {
          setup: 'Regular solution with Ω / (RT) = 2.5.',
          question:
            'Compute the spinodal boundaries and compare them with the binodal.',
          expectedCheck:
            'x_spin = 0.5(1 ± √(1 − 0.8)) = 0.276 and 0.724 (strictly inside 0.145 to 0.855).',
        },
      },
      {
        id: 'gibbs_duhem_slope_constraint',
        name: 'Gibbs–Duhem and Konowaloff–Margules Constraint',
        statement:
          'At constant T and P, chemical potentials cannot vary independently: x₁ dμ₁ + x₂ dμ₂ = 0, forcing activity coefficient curves ln γ₁ and ln γ₂ to have opposite slopes and symmetric extrema.',
        governingEquations: [
          'x_1\\frac{d\\ln\\gamma_1}{dx_1} + x_2\\frac{d\\ln\\gamma_2}{dx_1} = 0',
          '\\int_0^1 \\ln\\!\\left(\\frac{\\gamma_1}{\\gamma_2}\\right) dx_1 = 0',
          'x_1\\frac{d\\ln p_1}{dx_1} + x_2\\frac{d\\ln p_2}{dx_1} = 0 \\quad (\\text{ideal vapor})',
        ],
        keyInvariants: [
          'A maximum in γ₁(x₁) mandates a minimum in γ₂(x₁) at the same composition',
          'If ln γ₁ increases with x₁ in some region, ln γ₂ must decrease there',
          'Net signed area of ln(γ₁/γ₂) from x₁ = 0 to 1 is identically zero',
        ],
        boundaryLimits: [
          {
            label: 'Infinite-dilution limit',
            text: 'As x₁ → 0, Henry’s law holds for solute 1 and Raoult’s law holds for solvent 2 with zero initial slope in γ₂.',
          },
        ],
        useCases: [
          'Auditing experimental VLE datasets for thermodynamic consistency.',
          'Deriving γ₂(x) when only γ₁(x) is given in a problem statement.',
        ],
        pitfalls: [
          'Drawing γ₁ and γ₂ with the same sign of slope at the same composition.',
          'Forgetting to convert total pressure measurements into partial pressures before applying Duhem–Margules.',
        ],
        drill: {
          setup: 'Problem provides ln γ₁ = A x₂² + B x₂³.',
          question: 'Deduce ln γ₂ from Gibbs–Duhem.',
          expectedCheck: 'ln γ₂ = (A + 1.5 B) x₁² − B x₁³.',
        },
      },
    ],
  },

  binary_projections: {
    id: 'binary_projections',
    chapter: '04',
    shortLabel: 'Binary VLE',
    title: 'Binary Projections and Non-Ideal Extremes',
    subtitle:
      'Tie-line lever balances, azeotropic tangency, pressure-swing shifts, and Rayleigh differential distillation.',
    canvasCoupling:
      'Projects horizontal T or P sections from Gₘ(T, P, x) intersections into T–x–y, y–x, lever-rule bars, and Rayleigh residue curves.',
    lemmas: [
      {
        id: 'tie_line_lever_rule',
        name: 'Tie-Line Conservation and Lever Rule',
        statement:
          'For a two-phase equilibrium at fixed (T, P) with overall mole fraction z and phase compositions (xᵅ, xᵝ), phase molar amounts obey the inverse-segment ratio nᵅ / nᵝ = (xᵝ − z) / (z − xᵅ).',
        governingEquations: [
          'n^\\alpha + n^\\beta = n_{\\text{total}}',
          '\\frac{n^\\alpha}{n_{\\text{total}}} = \\frac{x^\\beta - z}{x^\\beta - x^\\alpha}',
        ],
        keyInvariants: [
          'Overall composition z acts as the center of mass of the two phases',
          'Mass-fraction lever rule requires mass fractions on the axis; mole-fraction lever rule requires mole fractions',
        ],
        boundaryLimits: [
          {
            label: 'Phase boundary approach',
            text: 'As z → xᵅ, nᵝ → 0 (bubble or dew point).',
          },
          {
            label: 'Critical tie collapse',
            text: 'As xᵝ − xᵅ → 0, the lever ratio becomes indeterminate.',
          },
        ],
        useCases: [
          'Flash vaporization mass/mole balances in chemical engineering Olympiad tasks.',
          'Determining condensed liquid fraction after cooling a vapor mixture in a rigid vessel.',
        ],
        pitfalls: [
          'Applying a molar lever rule directly to a wt% phase diagram without converting units.',
          'Inverting the fulcrum ratio (taking the near segment instead of the opposite segment).',
        ],
        drill: {
          setup:
            'z_B = 0.40, coexisting liquid x_B = 0.25 and vapor y_B = 0.65, total moles = 2.0 mol.',
          question: 'Calculate n_L and n_V.',
          expectedCheck:
            'n_V = 2.0 × (0.40 − 0.25) / (0.65 − 0.25) = 0.75 mol;  n_L = 1.25 mol.',
        },
      },
      {
        id: 'azeotrope_extremum_condition',
        name: 'Azeotrope Tangency and Extremum Theorem',
        statement:
          'At an azeotropic point, liquid and vapor share identical composition (xᵢ = yᵢ), forcing horizontal tangency (dT/dx = 0 at fixed P; dP/dx = 0 at fixed T) on both bubble and dew curves.',
        governingEquations: [
          '\\alpha_{12} = \\frac{y_1/x_1}{y_2/x_2} = \\frac{\\gamma_1 p_1^*}{\\gamma_2 p_2^*} = 1 \\quad (\\text{at azeotrope})',
          '|\\Omega| > \\left|RT\\ln\\!\\left(\\frac{p_1^*}{p_2^*}\\right)\\right| \\quad (\\text{symmetric regular criterion})',
        ],
        keyInvariants: [
          'yᵢ = xᵢ for every component',
          'Minimum-boiling azeotrope ⇔ positive deviation (Ω > 0) and P_az maximum',
          'Maximum-boiling azeotrope ⇔ negative deviation (Ω < 0) and P_az minimum',
        ],
        boundaryLimits: [
          {
            label: 'Hetero-azeotrope miscibility gap',
            text: 'When the liquid-liquid miscibility gap hits the vapor dome, a three-phase L₁–L₂–V horizontal invariant line forms with vapor strictly between L₁ and L₂.',
          },
          {
            label: 'Pressure pinch-out',
            text: 'Varying P changes ln(p₁*/p₂*), shifting x_az toward 0 or 1 until the azeotrope vanishes.',
          },
        ],
        useCases: [
          'Determining the minimum |Ω| required for a binary mixture to form an azeotrope at a given T.',
          'Predicting whether pressure-swing distillation can break an azeotrope.',
        ],
        pitfalls: [
          'Assuming an azeotrope is a stoichiometric compound with fixed composition regardless of P.',
          'Drawing a sharp cusp instead of a smooth horizontal tangency for a homogeneous azeotrope.',
        ],
        drill: {
          setup:
            'p₁* = 1.0 bar, p₂* = 0.5 bar, symmetric regular solution with ln γᵢ = (Ω/RT)(1 − xᵢ)².',
          question: 'Find the minimum Ω/RT required to form an azeotrope.',
          expectedCheck:
            'At x₁ = 0, γ₁/γ₂ = exp(Ω/RT) must balance p₂*/p₁* = 0.5, so Ω/RT > ln(2) ≈ 0.693.',
        },
      },
      {
        id: 'rayleigh_differential_distillation',
        name: 'Rayleigh Differential Distillation',
        statement:
          'When vapor generated from a boiling liquid is continuously removed without reflux, the remaining liquid moles L and composition x₁ obey an exact differential balance.',
        governingEquations: [
          'd(Lx_1) = y_1\\,dL \\implies \\ln\\!\\left(\\frac{L}{L_0}\\right) = \\int_{x_{1,0}}^{x_1}\\frac{dx}{y_1(x) - x}',
          '\\ln\\!\\left(\\frac{L}{L_0}\\right) = \\frac{1}{\\alpha - 1}\\ln\\!\\left(\\frac{x_1}{x_{1,0}}\\right) + \\frac{\\alpha}{\\alpha - 1}\\ln\\!\\left(\\frac{1-x_{1,0}}{1-x_1}\\right)',
        ],
        keyInvariants: [
          'Residue composition always moves away from the lower-boiling azeotrope (or pure low-boiler)',
          'Vapor composition is instantaneous, not equal to the cumulative distillate average',
        ],
        boundaryLimits: [
          {
            label: 'Azeotrope barrier',
            text: 'As x₁ approaches x_az, y₁ − x₁ → 0 and the integral diverges—simple distillation cannot cross the azeotrope.',
          },
        ],
        useCases: [
          'Calculating fraction evaporated before a residue reaches a target purity.',
          'Explaining why simple distillation fails near an azeotrope.',
        ],
        pitfalls: [
          'Equating cumulative distillate composition with the final instantaneous vapor composition.',
          'Applying constant-α Rayleigh equation to a strongly non-ideal azeotropic pair.',
        ],
        drill: {
          setup: 'Ideal binary mixture with α = 2.0, initial x₁,₀ = 0.50.',
          question:
            'If L/L₀ = 0.50 (half boiled off), verify the direction and magnitude of x₁ depletion.',
          expectedCheck:
            'x₁ drops strictly below 0.50 (numerical check: x₁ ≈ 0.376).',
        },
      },
    ],
  },

  solid_liquid_topologies: {
    id: 'solid_liquid_topologies',
    chapter: '05',
    shortLabel: 'Solid–Liquid',
    title: 'Solid–Liquid Topologies and Compounds',
    subtitle:
      'Schröder–van Laar liquidus curves, multi-phase convex hulls, compound stability, and Tammann arrest triangles.',
    canvasCoupling:
      'Overlays liquidus/solidus boundaries, Schröder–van Laar curves, Gₘ(compound) hulls, and Tammann arrest-time triangles.',
    lemmas: [
      {
        id: 'schroder_van_laar_liquidus',
        name: 'Ideal Liquidus (Schröder–van Laar) Equation',
        statement:
          'For pure solid i in equilibrium with an ideal liquid solution (ignoring ΔCₚ), the freezing-point curve satisfies a Clausius–Clapeyron-type relation connecting liquid mole fraction xᵢ to equilibrium temperature T.',
        governingEquations: [
          '\\ln x_i = -\\frac{\\Delta_{\\text{fus}} H_i}{R}\\left(\\frac{1}{T} - \\frac{1}{T_{m,i}}\\right)',
          '\\ln(\\gamma_i x_i) = -\\frac{\\Delta_{\\text{fus}} H_i}{R}\\left(\\frac{1}{T} - \\frac{1}{T_{m,i}}\\right) \\quad (\\text{non-ideal})',
        ],
        keyInvariants: [
          'Liquidus slope at xᵢ → 1 depends only on Tₘ,ᵢ and Δ_fus Hᵢ, independent of solute identity',
          'Higher Δ_fus Hᵢ yields a flatter freezing-point depression curve',
        ],
        boundaryLimits: [
          {
            label: 'Eutectic intersection',
            text: 'Solving both liquidus equations simultaneously yields (x_E, T_E).',
          },
        ],
        useCases: [
          'Predicting eutectic coordinates from pure-component melting points and enthalpies of fusion.',
          'Detecting compound formation or solid solubility from deviations off the ideal Schröder–van Laar curve.',
        ],
        pitfalls: [
          'Using Δ_fus H in kJ/mol with R = 8.314 J/(mol·K) without converting units.',
          'Applying pure-solid equations when a solid solution forms.',
        ],
        drill: {
          setup:
            'Tₘ,A = 400 K, Δ_fus H_A = 10 kJ/mol;  Tₘ,B = 350 K, Δ_fus H_B = 12 kJ/mol.',
          question:
            'Verify x_A + x_B = 1 at the ideal eutectic temperature T_E.',
          expectedCheck: 'T_E ≈ 311 K, with x_A ≈ 0.42 and x_B ≈ 0.58.',
        },
      },
      {
        id: 'eutectic_peritectic_tammann',
        name: 'Eutectic/Peritectic Invariants and Tammann Arrest Triangles',
        statement:
          'In a binary condensed system at fixed P, three-phase coexistence is isothermal (F_cond = 0). Plotting thermal-arrest duration against overall composition forms a Tammann triangle peaking strictly at the invariant reaction composition.',
        governingEquations: [
          '\\text{Eutectic (cooling): } L(x_E) \\longrightarrow \\alpha(x_\\alpha) + \\beta(x_\\beta)',
          '\\text{Peritectic (cooling): } L(x_P) + \\alpha(x_\\alpha) \\longrightarrow \\beta(x_\\beta)',
          't_{\\text{arrest}} \\propto n_{\\text{invariant reaction}}',
        ],
        keyInvariants: [
          'Tammann triangle drops linearly to zero at the exact limiting phase compositions (x_α and x_β)',
          'Apex of the Tammann triangle pinpoints x_E (eutectic) or compound stoichiometry x_β (peritectic)',
        ],
        boundaryLimits: [
          {
            label: 'Solid-solution solubility',
            text: 'If solid solubility exists, the Tammann base terminates at the solvus limits rather than x = 0 or 1.',
          },
        ],
        useCases: [
          'Finding hidden solid-solution solubility limits from a series of cooling curves.',
          'Distinguishing a peritectic compound from a pure eutectic when liquidus breaks are subtle.',
        ],
        pitfalls: [
          'Assuming a Tammann triangle always extends all the way to x = 0 and x = 1.',
          'Confusing the primary crystallization break with the isothermal invariant arrest.',
        ],
        drill: {
          setup:
            'Arrest times at T_E = 500 K are 0 s at x_B = 0.10, 40 s at x_B = 0.30, and 0 s at x_B = 0.90.',
          question:
            'Deduce the solid-solution solubility limits and eutectic composition.',
          expectedCheck:
            'x_α = 0.10,  x_β = 0.90,  and x_E = 0.30 (peak arrest composition).',
        },
      },
      {
        id: 'congruent_vs_incongruent_melting',
        name: 'Congruent vs. Incongruent Melting and Compound Hulls',
        statement:
          'An intermediate compound A_pB_q melts congruently if its Gibbs energy lies below the L-curve tangent envelope at x_c (producing a smooth peak); it melts incongruently if a tangent from a neighboring phase cuts below G_c before x_c (producing a peritectic shoulder).',
        governingEquations: [
          'x_B(\\text{compound}) = \\frac{q}{p + q}',
          '\\left.\\frac{dT}{dx_B}\\right|_{x_c} = 0 \\quad (\\text{congruent liquidus maximum})',
        ],
        keyInvariants: [
          'Congruent melting splits the diagram into two independent eutectic sub-diagrams',
          'Incongruent melting yields a liquidus composition distinct from the decomposing solid',
        ],
        boundaryLimits: [
          {
            label: 'Compound stability threshold',
            text: 'Raising Δ_f G of the compound above the convex hull removes it from the equilibrium diagram entirely.',
          },
          {
            label: 'Dissociation sharpness',
            text: 'Stronger liquid-phase dissociation produces a flatter maximum around x_c.',
          },
        ],
        useCases: [
          'Identifying hydrate formulas (e.g., FeCl₃·nH₂O) from multi-peak T–x diagrams.',
          'Computing mass of pure compound vs. peritectic solid obtained upon cooling.',
        ],
        pitfalls: [
          'Assuming a sharp cusp is mandatory at a congruent melting point when liquid dissociates.',
          'Forgetting to re-normalize mole fractions when treating A–A_pB_q as an independent sub-system.',
        ],
        drill: {
          setup:
            'Compound AB₂ melts incongruently at 600 K into solid B and liquid at x_B = 0.45.',
          question:
            'For an overall mixture at x_B = 0.60 cooled just below 600 K, what phases remain?',
          expectedCheck:
            'At x_B = 0.60 (< 0.667), solid B is exhausted first, leaving L(0.45) + AB₂(0.667).',
        },
      },
    ],
  },

  ternary_triangles: {
    id: 'ternary_triangles',
    chapter: '06',
    shortLabel: 'Ternary',
    title: 'Ternary Gibbs Triangles and Tie-Simplices',
    subtitle:
      'Barycentric coordinates, tie-line fans, Alkemade compatibility sub-triangles, evaporation rays, and distillation boundaries.',
    canvasCoupling:
      'Maps (x_A, x_B, x_C) to barycentric coordinates with live tie-line fans, three-phase tie-triangles, Alkemade lines, and evaporation rays.',
    lemmas: [
      {
        id: 'ternary_tie_simplices_alkemade',
        name: 'Tie-Triangles, Alkemade Triangulation, and Evaporation Paths',
        statement:
          'In a ternary A–B–C system at fixed (T, P), two-phase regions contain ruled tie-line fans, three-phase regions are invariant tie-triangles, and congruent compounds partition the triangle into Alkemade sub-triangles that constrain crystallization and evaporation trajectories.',
        governingEquations: [
          'x_A + x_B + x_C = 1',
          'f_1 = \\frac{\\operatorname{Area}(P, 2, 3)}{\\operatorname{Area}(1, 2, 3)}',
          '\\frac{x_B}{x_C} = \\text{const} \\quad (\\text{evaporation ray from apex } A = \\text{H}_2\\text{O})',
        ],
        keyInvariants: [
          'Every mixing point of two phases lies strictly on the straight segment connecting them',
          'Tie-lines within a two-phase fan never cross one another',
          'Residue and crystallization paths cannot cross an Alkemade line joining two compatible solid phases',
        ],
        boundaryLimits: [
          {
            label: 'Plait point critical tie',
            text: 'Two vertices of a liquid-liquid tie-triangle or the ends of a tie-line fan coalesce smoothly at the plait point.',
          },
          {
            label: 'Binary edge collapse',
            text: 'Setting one component fraction to zero reduces the triangle to a binary isothermal section.',
          },
        ],
        useCases: [
          'Multi-salt isothermal water evaporation (finding which salt precipitates first and maximum yield before co-precipitation).',
          'Liquid-liquid extraction stage counting using extract/raffinate binodal curves.',
        ],
        pitfalls: [
          'Reading barycentric gridlines parallel to the wrong triangle side.',
          'Drawing a crystallization path straight toward the pure solid instead of straight away from it.',
        ],
        drill: {
          setup:
            'Aqueous ternary system H₂O–A–B with an invariant point saturated in both A and B.',
          question:
            'As water evaporates from an unsaturated feed z, along which line does the liquid composition move before hitting the saturation curve?',
          expectedCheck:
            'Directly away from the pure H₂O vertex (keeping mass/mole ratio m_A / m_B constant).',
        },
      },
    ],
  },
};

export const SECTION_ORDER: ChapterId[] = [
  'pure_phase_boundaries',
  'solutions_activity',
  'gibbs_convex_hulls',
  'binary_projections',
  'solid_liquid_topologies',
  'ternary_triangles',
];
