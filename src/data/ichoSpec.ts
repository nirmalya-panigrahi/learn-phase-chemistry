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
  gibbs_convex_hulls: {
    id: 'gibbs_convex_hulls',
    chapter: '01',
    shortLabel: 'Convex Hulls',
    title: 'Gibbs Landscapes and Convex Hulls',
    subtitle: 'Free-energy convexity, common tangent intercepts, spinodal instability, and Gibbs–Duhem consistency.',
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
    chapter: '02',
    shortLabel: 'Binary',
    title: 'Binary Projections and Non-Ideal Extremes',
    subtitle: 'Tie-line lever balances, azeotropic tangency, pressure-swing shifts, and Rayleigh differential distillation.',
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
    chapter: '03',
    shortLabel: 'Solid-Liquid',
    title: 'Solid-Liquid Topologies and Compounds',
    subtitle: 'Schröder–van Laar liquidus curves, multi-phase convex hulls, compound stability, and Tammann arrest triangles.',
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
          'In a binary condensed system at fixed P, three-phase coexistence is isothermal (F_cond = 1). Plotting thermal-arrest duration against overall composition forms a Tammann triangle peaking strictly at the invariant reaction composition.',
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
    chapter: '04',
    shortLabel: 'Ternary',
    title: 'Ternary Gibbs Triangles and Tie-Simplices',
    subtitle: 'Barycentric coordinates, tie-line fans, Alkemade compatibility sub-triangles, evaporation rays, and distillation boundaries.',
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
  'gibbs_convex_hulls',
  'binary_projections',
  'solid_liquid_topologies',
  'ternary_triangles',
];
