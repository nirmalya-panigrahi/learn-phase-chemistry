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
    shortLabel: 'Phase Rule & Pure',
    title: 'Phase Rule, Pure Phases, and Clapeyron Equilibria',
    subtitle:
      'Gibbs phase rule F = C − P + 2, chemical potential planes μ(T, P), Clapeyron coexistence lines, triple points, critical/supercritical fluids, and the water anomaly.',
    canvasCoupling:
      'Couples the phase-rule variance counter and μ(T) crossing intersections directly to the P–T coexistence map, supercritical region, and live Clapeyron slopes.',
    lemmas: [
      {
        id: 'gibbs_phase_rule',
        name: 'The Gibbs Phase Rule (F = C − P + 2)',
        statement:
          'At thermodynamic equilibrium, the number of intensive variables you can adjust independently without destroying any coexisting phase is the variance (degrees of freedom) F = C − P + 2, where C = N − R − S is the number of independent components (species minus independent reactions and stoichiometric constraints) and P is the number of coexisting phases.',
        governingEquations: [
          'F = C - P + 2 \\qquad (C = N - R - S)',
          'F_{\\text{cond}} = C - P + 1 \\qquad (\\text{fixed } P_{\\text{ext}},\\text{ e.g. } 1\\text{ bar})',
        ],
        keyInvariants: [
          'Intensive variables describing all P phases total 2 + P(C − 1); equating chemical potentials removes C(P − 1) variables, leaving F = C − P + 2',
          'For a pure substance (C = 1): single phase is bivariant (F = 2), two-phase line is univariant (F = 1), triple point is invariant (F = 0)',
          'Four phases of a pure substance cannot coexist at equilibrium (F = −1)',
        ],
        boundaryLimits: [
          {
            label: 'Condensed (constant-pressure) systems',
            text: 'Fixing pressure removes 1 degree of freedom, giving F_cond = C − P + 1. Thus a binary eutectic (C = 2, P = 3) is isothermal (F_cond = 0).',
          },
          {
            label: 'Special stoichiometric constraints',
            text: 'Decomposing NH₄Cl(s) ⇌ NH₃(g) + HCl(g) in an evacuated vessel forces p(NH₃) = p(HCl), adding S = 1 so C = 3 − 1 − 1 = 1.',
          },
        ],
        useCases: [
          'Checking the maximum number of phases that can coexist at a eutectic, peritectic, or triple point.',
          'Determining whether an equilibrium system locks temperature, pressure, or composition automatically.',
        ],
        pitfalls: [
          'Setting C equal to total chemical species N while forgetting independent equilibrium reactions R or charge/stoichiometry constraints S.',
          'Using F = C − P + 2 instead of F_cond = C − P + 1 on a constant-pressure T–x diagram.',
        ],
        drill: {
          setup:
            'Solid CaCO₃(s) decomposes reversibly into solid CaO(s) and gaseous CO₂(g) in a closed vessel.',
          question:
            'Determine C, P, and F (how many variables among T and P can be varied freely).',
          expectedCheck:
            'N = 3 species, R = 1 reaction, S = 0 ⇒ C = 2; P = 3 (two distinct solids + 1 gas) ⇒ F = 2 − 3 + 2 = 1 (fixing T uniquely fixes P(CO₂)).',
        },
      },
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
    shortLabel: 'Solutions & Laws',
    title: 'Solutions, Gas Solubility, Colligative & Distribution Laws',
    subtitle:
      'Raoult vs. Henry standard states, pressure/temperature gas solubility, colligative molar mass with association/dissociation, excess functions, and Nernst repeated extraction.',
    canvasCoupling:
      'Updates Raoult/Henry lines, gas solubility curves, colligative shifts (including association i < 1 and dissociation i > 1), excess Gibbs energy G^E, and multi-stage extraction balances.',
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
        id: 'gas_solubility_supercritical',
        name: 'Gas Solubility (P, T) and Supercritical Fluid Behaviour',
        statement:
          'At moderate pressures, dissolved gas concentration rises linearly with partial pressure (Henry’s law: c_g = k_H(T) p_g). Because dissolving most small gases in water is exothermic (Δ_sol H < 0), raising temperature lowers solubility exponentially via the van ’t Hoff relation. Above a pure substance’s critical point (T_c, P_c), liquid and vapor merge into a single supercritical fluid with no meniscus and continuously tunable density.',
        governingEquations: [
          'c_g = k_H(T)\\,p_g, \\qquad \\ln\\!\\left(\\frac{k_H(T_2)}{k_H(T_1)}\\right) = -\\frac{\\Delta_{\\text{sol}}H}{R}\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)',
          '\\text{At } T > T_c,\\; P > P_c:\\quad \\rho_\\ell = \\rho_g,\\quad \\Delta_{\\text{vap}}H = 0,\\quad \\Delta_{\\text{vap}}V = 0',
        ],
        keyInvariants: [
          'Doubling partial pressure at fixed T doubles dissolved gas concentration (for non-reacting ideal gases)',
          'Exothermic dissolution (Δ_sol H < 0) makes cold water hold far more O₂ and CO₂ than warm water',
          'A liquid can transform continuously into a gas without boiling by routing around (T_c, P_c) through the supercritical region',
        ],
        boundaryLimits: [
          {
            label: 'Reactive gases & high pressure',
            text: 'Henry’s law applies only to the physically dissolved neutral species (e.g., CO₂(aq)), not total ionized carbon (HCO₃⁻, CO₃²⁻), and deviates at high pressure where fugacity f_g ≠ p_g.',
          },
          {
            label: 'Critical opalescence',
            text: 'Right near (T_c, P_c), isothermal compressibility κ_T diverges, causing density fluctuations that scatter visible light strongly.',
          },
        ],
        useCases: [
          'Predicting dissolved O₂ levels in cold vs. warm lakes or pressurized carbonated beverages.',
          'Explaining why supercritical CO₂ (T_c = 304.1 K, P_c = 73.8 bar) acts as a tunable, residue-free extraction solvent.',
        ],
        pitfalls: [
          'Confusing the two reciprocal definitions of Henry’s constant (c = k_H p vs. p = H c) and flipping the sign of the temperature shift.',
          'Drawing a phase boundary line extending past the critical point into the supercritical region.',
        ],
        drill: {
          setup:
            'For O₂ in water, k_H°(298.15 K) = 1.30 × 10⁻³ mol/(kg·bar) and d(ln k_H)/d(1/T) = 1500 K.',
          question:
            'Calculate the O₂ molality under air (p_O₂ = 0.21 bar) at 25 °C and explain whether warming to 45 °C raises or lowers it.',
          expectedCheck:
            'At 25 °C: m = 1.30×10⁻³ × 0.21 = 0.273 mmol/kg (8.74 mg/kg). Warming to 45 °C lowers solubility to 0.199 mmol/kg (6.37 mg/kg).',
        },
      },
      {
        id: 'colligative_properties_molar_mass',
        name: 'Colligative Properties: Molar Mass, Association & Dissociation',
        statement:
          'Dissolving a non-volatile solute lowers solvent chemical potential by RT ln x_s, producing four proportional shifts: vapor-pressure lowering, freezing-point depression ΔT_f, boiling-point elevation ΔT_b, and osmotic pressure Π. Comparing expected and observed shifts gives molar mass M₂ and the van ’t Hoff factor i, distinguishing dissociation (i > 1) from association such as dimerization (i < 1).',
        governingEquations: [
          '\\Delta T_f = i K_f m = i K_f \\frac{w_2 / M_2}{w_1}, \\qquad \\Delta T_b = i K_b m, \\qquad \\Pi = i c R T = \\frac{i w_2 R T}{M_2 V}',
          '\\text{Dissociation } (A \\rightleftharpoons \\nu B):\\; i = 1 + (\\nu - 1)\\alpha, \\qquad \\text{Association } (nA \\rightleftharpoons A_n):\\; i = 1 - \\left(1 - \\tfrac{1}{n}\\right)\\alpha',
          'M_{\\text{obs}} = \\frac{M_{\\text{true}}}{i}',
        ],
        keyInvariants: [
          'Dissociation splits molecules into more particles (i > 1), making apparent molar mass M_obs smaller than M_true',
          'Association joins molecules into dimers/oligomers (i < 1), making apparent molar mass M_obs larger than M_true',
          'Osmotic pressure is orders of magnitude more sensitive than ΔT_f or ΔT_b for macromolecular molar masses',
        ],
        boundaryLimits: [
          {
            label: 'Dilute-solution limit',
            text: 'Linear formulas ΔT_f = iK_f m and Π = icRT rely on ln(1 − x_2) ≈ −x_2 and unit solvent activity coefficient (γ_s ≈ 1).',
          },
          {
            label: 'Ion pairing',
            text: 'In real electrolyte solutions, electrostatic attractions keep experimental i slightly below the ideal integer ν.',
          },
        ],
        useCases: [
          'Determining the degree of dimerization of carboxylic acids (e.g., benzoic acid) in non-polar solvents like benzene.',
          'Measuring protein and polymer molar masses via membrane osmometry.',
        ],
        pitfalls: [
          'Using molarity c in ΔT_f = iK_f m (which requires molality in kg of solvent) or using g instead of kg for solvent mass w₁.',
          'Writing i = 1 + (n − 1)α for association instead of i = 1 − (1 − 1/n)α.',
        ],
        drill: {
          setup:
            '2.44 g of benzoic acid (M = 122.12 g/mol) in 100.0 g benzene (K_f = 5.12 K·kg/mol) depresses the freezing point by ΔT_f = 0.562 K.',
          question:
            'Find the apparent molar mass M_obs, van ’t Hoff factor i, and degree of dimerization α (2A ⇌ A₂).',
          expectedCheck:
            'M_obs = (5.12 × 2.44 × 1000) / (100 × 0.562) = 222.3 g/mol;  i = 122.12 / 222.3 = 0.549;  α = 2(1 − 0.549) = 0.901 (≈ 90% dimerized).',
        },
      },
      {
        id: 'colligative_excess_functions',
        name: 'Excess Thermodynamic Functions and Temperature Dependence',
        statement:
          'While colligative formulas capture dilute ideal solvent lowering, real concentrated mixtures deviate by the molar excess Gibbs energy G_m^E = G_m − G_m^ideal = RT Σ xᵢ ln γᵢ. Taking exact temperature derivatives of G_m^E separates excess entropy S_m^E and excess enthalpy H_m^E.',
        governingEquations: [
          'G_m^E = RT(x_1\\ln\\gamma_1 + x_2\\ln\\gamma_2) = H_m^E - T S_m^E',
          'S_m^E = -\\left(\\frac{\\partial G_m^E}{\\partial T}\\right)_{P,x}, \\qquad H_m^E = G_m^E + T S_m^E = -T^2\\left(\\frac{\\partial(G_m^E/T)}{\\partial T}\\right)_{P,x}',
        ],
        keyInvariants: [
          'G_m^E = 0 across all temperatures defines an ideal solution (H_m^E = 0 and S_m^E = 0)',
          'At a single compensation temperature where G_m^E = 0, a real solution can still have H_m^E = TS_m^E ≠ 0',
          'Positive H_m^E means endothermic mixing (weaker unlike interactions)',
        ],
        boundaryLimits: [
          {
            label: 'Regular solution (dΩ/dT = 0)',
            text: 'S_m^E = 0 and H_m^E = G_m^E = Ω x₁ x₂ (athermal vs. regular distinction).',
          },
          {
            label: 'Athermal solution (Ω ∝ T)',
            text: 'H_m^E = 0 while G_m^E = −T S_m^E (purely entropic non-ideality, e.g., polymers of different sizes).',
          },
        ],
        useCases: [
          'Separating enthalpic and entropic mixing contributions from a measured G^E(T, x) expression.',
          'Identifying whether heat is absorbed or released when real liquids mix isothermally.',
        ],
        pitfalls: [
          'Forgetting the negative sign in S^E = −(∂G^E/∂T)_P.',
          'Assuming Δ_mix S^E = 0 when Ω depends explicitly on temperature.',
        ],
        drill: {
          setup:
            'A mixture obeys G_m^E = x₁x₂(6000 − 10T) J/mol at T = 300 K and x₁ = 0.50.',
          question: 'Calculate G_m^E, S_m^E, and H_m^E per mole of mixture.',
          expectedCheck:
            'G_m^E = +750 J/mol,  S_m^E = +2.50 J/(mol·K),  H_m^E = +1500 J/mol (pseudo-ideal at T = 600 K).',
        },
      },
      {
        id: 'nernst_distribution_extraction',
        name: 'Nernst Distribution Law and Repeated Solvent Extraction',
        statement:
          'When a solute distributes between two immiscible solvents (1 = aqueous, 2 = organic) in the same molecular form, equality of chemical potentials locks the concentration ratio at a constant partition coefficient K_D = c₂/c₁. Splitting a fixed volume V₂ of extracting solvent into n equal sequential portions always extracts strictly more solute than one single batch extraction.',
        governingEquations: [
          'K_D = \\frac{c_{\\text{org}}}{c_{\\text{aq}}}, \\qquad f_n = \\frac{w_n}{w_0} = \\left(\\frac{V_1}{V_1 + K_D\\,V_2/n}\\right)^n',
          '\\lim_{n \\to \\infty} f_n = \\exp\\!\\left(-\\frac{K_D V_2}{V_1}\\right)',
          'D_{\\text{acid}} = \\frac{K_D}{1 + K_a/[\\text{H}^+]}, \\qquad D_{\\text{dimer}} = K_D\\left(1 + 2 K_{\\text{dim}} K_D c_{\\text{aq}}\\right)',
        ],
        keyInvariants: [
          'Using n smaller portions of volume V₂/n leaves strictly less solute behind than 1 portion of volume V₂ (for every n ≥ 2)',
          'The fraction extracted depends on K_D and the phase-volume ratio V₂/V₁, never on initial mass w₀ (when K_D is constant)',
          'If solute dissociates or dimerizes in one solvent, use the effective distribution ratio D = c_tot,org / c_tot,aq',
        ],
        boundaryLimits: [
          {
            label: 'Infinite-stage limit (n → ∞)',
            text: 'Repeated batch extraction approaches exp(−K_D V₂/V₁); even infinitely many tiny portions cannot reach 100% with finite V₂.',
          },
          {
            label: 'pH control of weak acids/bases',
            text: 'Only the neutral species extracts cleanly into non-polar solvents; raising pH above pK_a traps an acid in water as A⁻.',
          },
        ],
        useCases: [
          'Designing optimal multi-stage laboratory liquid–liquid extractions.',
          'Quantifying pH-swing separation of amines or carboxylic acids and dimerization in organic solvents.',
        ],
        pitfalls: [
          'Computing the fraction remaining as (V₁/(V₁ + K_D V₂))^n instead of dividing V₂ by n inside each step.',
          'Inverting K_D when the problem defines K_D = c_aq / c_org instead of c_org / c_aq.',
        ],
        drill: {
          setup:
            '1.00 g of solute (K_D = c_org/c_aq = 4.0) is dissolved in 100 mL water and extracted with 100 mL total ether.',
          question:
            'Compare the percentage extracted using 1 × 100 mL versus 2 × 50 mL portions.',
          expectedCheck:
            '1 × 100 mL: f₁ = 100/500 = 20.0% left (80.0% extracted).  2 × 50 mL: f₂ = (100/300)² = 11.1% left (88.9% extracted).',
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
        id: 'theoretical_plates_mccabe_thiele',
        name: 'Counting Theoretical Plates in Fractional Distillation',
        statement:
          'Each theoretical plate (equilibrium stage) in a fractional distillation column brings rising vapor and falling liquid to full equilibrium (y_n in equilibrium with x_n). Stepping vertically to the y–x curve and horizontally back to the operating line counts the exact stages required to enrich bottoms x_B to distillate x_D.',
        governingEquations: [
          'N_{\\min} = \\frac{\\ln\\!\\left[\\left(\\dfrac{x_D}{1 - x_D}\\right)\\left(\\dfrac{1 - x_B}{x_B}\\right)\\right]}{\\ln\\alpha} \\quad (\\text{Fenske, total reflux } R = \\infty)',
          'y_{n+1} = \\frac{R}{R + 1}x_n + \\frac{x_D}{R + 1} \\quad (\\text{rectifying operating line})',
        ],
        keyInvariants: [
          'At total reflux (R = ∞), the operating line is the diagonal y = x and the plate count reaches its theoretical minimum N_min',
          'Lowering reflux ratio R tilts the operating line closer to the equilibrium curve, requiring strictly more plates',
          'Total stages counted from the staircase include the reboiler unless stated otherwise',
        ],
        boundaryLimits: [
          {
            label: 'Azeotrope pinch',
            text: 'At an azeotrope (y = x), vertical step height drops to zero—no finite number of theoretical plates can cross x_az.',
          },
          {
            label: 'Minimum reflux (R_min)',
            text: 'If the operating line touches the equilibrium curve before reaching x_B, required plates diverge to infinity.',
          },
        ],
        useCases: [
          'Estimating minimum column stages for separating ideal mixtures like benzene–toluene.',
          'Explaining graphically why a finite reflux ratio increases stage count compared to total reflux.',
        ],
        pitfalls: [
          'Forgetting whether the question asks for total stages (including the reboiler) or column plates only (N_total − 1).',
          'Applying the constant-α Fenske equation across an azeotrope.',
        ],
        drill: {
          setup:
            'An ideal mixture with constant α = 2.50 is distilled at total reflux from x_B = 0.20 to x_D = 0.90.',
          question:
            'Calculate the Fenske minimum number of theoretical stages N_min (including the reboiler).',
          expectedCheck:
            'N_min = ln[(0.90/0.10)(0.80/0.20)] / ln(2.50) = ln(36)/0.9163 = 3.91 ⇒ 4 whole stages.',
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
            'x₁ drops strictly below 0.50 (numerical check: x₁ ≈ 0.382).',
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
          expectedCheck: 'T_E ≈ 309.6 K, with x_A ≈ 0.42 and x_B ≈ 0.58.',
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
