import {ArrowRight} from 'lucide-react';
import {MathFormula} from '../components/MathFormula';
import {ICHO_SPEC, SECTION_ORDER, type ChapterId} from '../data/ichoSpec';

interface OverviewPageProps {
  onSelectSection: (section: ChapterId) => void;
}

function ChapterPreviewSvg({id}: {id: ChapterId}) {
  if (id === 'pure_phase_boundaries') {
    return (
      <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
        <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="14" x2="28" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="28" y1="96" x2="252" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        {/* Sublimation curve */}
        <path d="M40 94 Q75 88 106 72" fill="none" stroke="#0F766E" strokeWidth="2.2" />
        {/* Solid-liquid curve (normal positive slope) */}
        <path d="M106 72 L116 18" fill="none" stroke="#475569" strokeWidth="2.2" />
        {/* Water negative slope hint */}
        <path d="M106 72 L96 20" fill="none" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Vaporization curve to critical point */}
        <path d="M106 72 Q162 56 218 24" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
        <circle cx="106" cy="72" r="4" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="218" cy="24" r="4" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="58" y="48" className="fill-[#475569] font-mono text-[10px]">S</text>
        <text x="148" y="34" className="fill-[#1D4ED8] font-mono text-[10px]">L</text>
        <text x="188" y="78" className="fill-[#64748B] font-mono text-[10px]">G</text>
      </svg>
    );
  }

  if (id === 'solutions_activity') {
    return (
      <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
        <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="14" x2="28" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="252" y1="14" x2="252" y2="96" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="28" y1="96" x2="252" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        {/* Raoult straight line */}
        <line x1="28" y1="96" x2="252" y2="34" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Henry tangent at x1 -> 0 */}
        <line x1="28" y1="96" x2="178" y2="14" stroke="#B45309" strokeWidth="1.6" strokeDasharray="3 3" />
        {/* Real positive-deviation partial pressure */}
        <path d="M28 96 Q102 36 252 34" fill="none" stroke="#1D4ED8" strokeWidth="2.4" />
        <circle cx="252" cy="34" r="3.5" fill="#1D4ED8" />
        <text x="184" y="24" className="fill-[#B45309] font-mono text-[10px]">k_H</text>
        <text x="234" y="48" className="fill-[#64748B] font-mono text-[10px]">p*</text>
      </svg>
    );
  }

  if (id === 'gibbs_convex_hulls') {
    return (
      <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
        <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="14" x2="28" y2="96" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="252" y1="14" x2="252" y2="96" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="28" y1="96" x2="252" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <path
          d="M32 30 C56 90, 98 96, 140 54 C182 14, 222 18, 248 76"
          fill="none"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M108 77 C125 65, 140 54, 162 36"
          fill="none"
          stroke="#B91C1C"
          strokeWidth="2.8"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
        <line x1="28" y1="89" x2="252" y2="46" stroke="#1D4ED8" strokeWidth="1.8" strokeDasharray="5 3" />
        <circle cx="82" cy="78.6" r="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="198" cy="56.4" r="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'binary_projections') {
    return (
      <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
        <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="14" x2="28" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="28" y1="96" x2="252" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <path d="M28 52 Q78 88 128 78 Q190 66 252 26" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
        <path d="M28 52 Q76 74 128 78 Q182 38 252 26" fill="none" stroke="#0F766E" strokeWidth="2" strokeDasharray="5 3" />
        <line x1="152" y1="55" x2="210" y2="55" stroke="#B45309" strokeWidth="2.4" />
        <circle cx="152" cy="55" r="3.4" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
        <circle cx="210" cy="55" r="3.4" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
        <circle cx="182" cy="55" r="3.8" fill="#0F172A" />
        <circle cx="128" cy="78" r="4" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'solid_liquid_topologies') {
    return (
      <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
        <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="14" x2="28" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="28" y1="96" x2="252" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <path d="M28 28 Q62 64 92 66 Q120 24 140 24 Q160 24 188 70 Q220 64 252 26" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
        <line x1="42" y1="66" x2="140" y2="66" stroke="#475569" strokeWidth="1.6" />
        <line x1="140" y1="70" x2="238" y2="70" stroke="#475569" strokeWidth="1.6" />
        <line x1="140" y1="24" x2="140" y2="96" stroke="#B45309" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M42 96 L92 78 L140 96" fill="#B45309" fillOpacity="0.18" stroke="#B45309" strokeWidth="1.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 112" className="w-full h-24" aria-hidden="true">
      <rect x="0" y="0" width="280" height="112" fill="#F8FAFC" rx="6" />
      <polygon
        points="140,12 86,98 194,98"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M98,98 Q136,30 182,98" fill="#1D4ED8" fillOpacity="0.09" stroke="#1D4ED8" strokeWidth="2" />
      <line x1="109" y1="80" x2="168" y2="76" stroke="#B45309" strokeWidth="2" />
      <line x1="140" y1="12" x2="155" y2="98" stroke="#0F766E" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="148" cy="56" r="3.6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.4" />
      <circle cx="139" cy="55" r="3.2" fill="#B91C1C" />
    </svg>
  );
}

const CHAPTER_SUMMARIES: Record<ChapterId, {desc: string; eq: string; tag: string}> = {
  pure_phase_boundaries: {
    tag: 'Step 1 · Single component',
    desc: 'See how μ(T, P) planes slope by −S_m and +V_m to create melting, boiling, and sublimation boundaries via Clapeyron and Clausius–Clapeyron.',
    eq: '\\frac{dP}{dT} = \\frac{\\Delta H_m}{T\\,\\Delta V_m}',
  },
  solutions_activity: {
    tag: 'Step 2 · Introducing composition',
    desc: 'Connect pure chemical potentials to real mixtures using activity γᵢxᵢ, Raoult vs. Henry standard states, colligative shifts, and excess functions.',
    eq: '\\mu_i = \\mu_i^\\circ + RT\\ln(\\gamma_i x_i)',
  },
  gibbs_convex_hulls: {
    tag: 'Step 3 · Phase splitting & stability',
    desc: 'Construct lower convex hulls across regular-solution double wells, test your tangent ruler, inspect spinodals, and verify Gibbs–Duhem consistency.',
    eq: '\\mu_i^\\alpha = \\mu_i^\\beta',
  },
  binary_projections: {
    tag: 'Step 4 · Vapor–liquid projections',
    desc: 'Project free-energy crossings into T–x–y diagrams, azeotropes, hetero-azeotropes, lever-rule balances, and Rayleigh differential distillation.',
    eq: '\\alpha_{12} = \\frac{\\gamma_1 p_1^*}{\\gamma_2 p_2^*} = 1',
  },
  solid_liquid_topologies: {
    tag: 'Step 5 · Condensed phase maps',
    desc: 'Build eutectics, congruent peaks, and peritectic shoulders from competing Gibbs hulls, Schröder–van Laar liquidus curves, and Tammann triangles.',
    eq: '\\ln x_i = -\\frac{\\Delta_{\\text{fus}} H_i}{R}\\!\\left(\\frac{1}{T} - \\frac{1}{T_{m,i}}\\right)',
  },
  ternary_triangles: {
    tag: 'Step 6 · Three-component simplices',
    desc: 'Lift the Gibbs landscape to 3D triangles with barycentric coordinates, tie-line fans, Alkemade sub-triangles, evaporation rays, and residue curves.',
    eq: 'x_A + x_B + x_C = 1',
  },
};

export function OverviewPage({onSelectSection}: OverviewPageProps) {
  return (
    <div className="space-y-12 pb-6">
      {/* Hero Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch pt-2">
        <div className="xl:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#475569]">
            IChO Preparation
            <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
            Thermodynamics & Phase Equilibria
          </p>
          <h1 className="font-display text-4xl sm:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#0F172A]">
            See every phase diagram as a Gibbs surface.
          </h1>
          <p className="text-[15px] sm:text-base text-[#334155] leading-relaxed max-w-xl">
            At constant temperature <MathFormula latex="T" /> and pressure{' '}
            <MathFormula latex="P" />, the Second Law reduces equilibrium to
            minimizing one potential: the <strong>Gibbs free energy</strong>{' '}
            <MathFormula latex="G = H - TS" />. Every coexistence line,
            azeotrope, eutectic, and tie-triangle in chemistry follows directly
            from its exact differential and convexity.
          </p>

          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg px-4 py-3.5 overflow-x-auto max-w-xl">
            <MathFormula
              latex="dG = -S\,dT + V\,dP + \sum_{i=1}^{C} \mu_i\,dn_i"
              display
              className="text-sm sm:text-base"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onSelectSection('pure_phase_boundaries')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FFFFFF] bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
            >
              <span>Start Chapter 01</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('gibbs_convex_hulls')}
              className="text-sm font-medium text-[#334155] hover:text-[#1D4ED8] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#1D4ED8] transition-colors cursor-pointer"
            >
              Jump to Convex Hulls
            </button>
          </div>
        </div>

        {/* Hero Feature Diagram: Gibbs Potential Surface & Common Tangent */}
        <div className="xl:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <span className="font-display text-sm font-semibold text-[#0F172A]">
              From Exact Differentials to Phase Splits
            </span>
            <span className="text-xs text-[#64748B]">
              G(T, P, n) → Common tangent
            </span>
          </div>

          <svg
            viewBox="0 0 480 250"
            className="w-full h-auto my-auto"
            role="img"
            aria-label="Conceptual Gibbs free energy double well showing common tangent intercepts, binodal coexistence, and unstable spinodal region"
          >
            <line x1="48" y1="22" x2="48" y2="212" stroke="#CBD5E1" strokeWidth="1.4" />
            <line x1="432" y1="22" x2="432" y2="212" stroke="#CBD5E1" strokeWidth="1.4" />
            <line x1="48" y1="212" x2="432" y2="212" stroke="#94A3B8" strokeWidth="1.4" />

            <rect x="130" y="22" width="218" height="190" fill="#1D4ED8" fillOpacity="0.045" />
            <rect x="188" y="22" width="102" height="190" fill="#B91C1C" fillOpacity="0.055" />

            <path
              d="M54 68 C94 202, 162 206, 240 124 C318 42, 384 44, 426 164"
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M188 166 C214 148, 240 124, 290 88"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="3.2"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />
            <line x1="48" y1="194" x2="432" y2="112" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="6 4" />
            <line x1="130" y1="176.5" x2="348" y2="130" stroke="#1D4ED8" strokeWidth="3" />

            <circle cx="48" cy="194" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="58" y="187" className="fill-[#1D4ED8] font-mono text-[12px] font-medium">μA</text>
            <circle cx="432" cy="112" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="422" y="104" textAnchor="end" className="fill-[#1D4ED8] font-mono text-[12px] font-medium">μB</text>

            <circle cx="130" cy="176.5" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="130" y="230" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">xα</text>
            <circle cx="348" cy="130" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="348" y="230" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">xβ</text>

            <line x1="240" y1="124" x2="240" y2="153" stroke="#0F766E" strokeWidth="2.8" />
            <circle cx="240" cy="124" r="5.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="248" y="144" className="fill-[#0F766E] text-[11px] font-medium">ΔG drop</text>

            <text x="48" y="230" textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">0</text>
            <text x="432" y="230" textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">1</text>
            <text x="240" y="246" textAnchor="middle" className="fill-[#334155] text-xs font-medium">
              Mole fraction xB
            </text>
            <text x="18" y="118" textAnchor="middle" transform="rotate(-90 18 118)" className="fill-[#334155] text-xs font-medium">
              Gₘ(xB)
            </text>
            <text x="239" y="38" textAnchor="middle" className="fill-[#B91C1C] text-[11px] font-medium">
              Spinodal (d²G/dx² &lt; 0)
            </text>
          </svg>

          <p className="text-xs text-[#64748B] pt-3 border-t border-[#F1F5F9] leading-relaxed">
            Slope equals <MathFormula latex="\mu_B - \mu_A" />; pure-axis
            intercepts equal <MathFormula latex="\mu_A" /> and{' '}
            <MathFormula latex="\mu_B" />. Whenever a straight chord drops below{' '}
            <MathFormula latex="G_m" />, phase splitting lowers total energy.
          </p>
        </div>
      </section>

      {/* Basics of Gibbs Free Energy & Differentials */}
      <section className="space-y-6 pt-8 border-t border-[#E2E8F0]">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-mono tabular-nums text-[#64748B]">
            Foundations
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Gibbs Free Energy and Exact Differentials
          </h2>
          <p className="text-sm leading-relaxed text-[#475569]">
            Most laboratory and Olympiad experiments happen at controlled{' '}
            <MathFormula latex="T" /> and <MathFormula latex="P" /> rather than
            isolated <MathFormula latex="(S, V)" />. Applying a double Legendre
            transform to internal energy <MathFormula latex="U(S,V,n_i)" />{' '}
            yields the exact potential governing spontaneity:
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              1. First-Order Partial Derivatives
            </h3>
            <MathFormula
              latex="G = U + PV - TS = H - TS"
              display
              className="text-xs sm:text-sm"
            />
            <p className="text-xs leading-relaxed text-[#475569]">
              Comparing <MathFormula latex="dG = -S\,dT + V\,dP + \sum \mu_i\,dn_i" />{' '}
              with the total differential immediately identifies three slopes:
            </p>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 overflow-x-auto space-y-1">
              <MathFormula
                latex="\left(\frac{\partial G}{\partial T}\right)_{P,n} = -S, \qquad \left(\frac{\partial G}{\partial P}\right)_{T,n} = V"
                display
                className="text-xs"
              />
              <MathFormula
                latex="\mu_i \equiv \left(\frac{\partial G}{\partial n_i}\right)_{T,P,n_{j\ne i}}"
                display
                className="text-xs"
              />
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              In a closed system at fixed <MathFormula latex="(T,P)" />, any
              spontaneous change satisfies{' '}
              <MathFormula latex="(dG)_{T,P} \le 0" />, and{' '}
              <MathFormula latex="-\Delta G" /> equals the maximum non-expansion
              work extractable.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              2. Maxwell Relations & Curvature
            </h3>
            <MathFormula
              latex="\left(\frac{\partial S}{\partial P}\right)_T = -\left(\frac{\partial V}{\partial T}\right)_P"
              display
              className="text-xs sm:text-sm"
            />
            <p className="text-xs leading-relaxed text-[#475569]">
              Because <MathFormula latex="dG" /> is exact, mixed second partial
              derivatives commute (Clairaut’s theorem). Taking pure second
              derivatives reveals mandatory stability signs:
            </p>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 overflow-x-auto space-y-1">
              <MathFormula
                latex="\left(\frac{\partial^2 G}{\partial T^2}\right)_P = -\frac{C_p}{T} < 0"
                display
                className="text-xs"
              />
              <MathFormula
                latex="\left(\frac{\partial^2 G}{\partial P^2}\right)_T = -V\kappa_T < 0, \qquad \left(\frac{\partial^2 G_m}{\partial x^2}\right)_{T,P} \ge 0"
                display
                className="text-xs"
              />
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              Thus <MathFormula latex="G" /> is concave in{' '}
              <MathFormula latex="T" /> and <MathFormula latex="P" />, yet
              must be convex in composition <MathFormula latex="x" /> for a
              single phase to remain stable.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              3. Euler Scaling & Gibbs–Duhem
            </h3>
            <MathFormula
              latex="G(T,P,\lambda n_i) = \lambda G \implies G = \sum_i n_i \mu_i"
              display
              className="text-xs sm:text-sm"
            />
            <p className="text-xs leading-relaxed text-[#475569]">
              Differentiating Euler’s formula gives{' '}
              <MathFormula latex="dG = \sum \mu_i\,dn_i + \sum n_i\,d\mu_i" />.
              Subtracting the fundamental differential isolates the master
              constraint linking all intensive variables:
            </p>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 overflow-x-auto">
              <MathFormula
                latex="S\,dT - V\,dP + \sum_{i=1}^C n_i\,d\mu_i = 0"
                display
                className="text-xs sm:text-sm"
              />
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              For a pure phase (<MathFormula latex="C=1" />), equating two phases
              gives Clapeyron’s law. At fixed <MathFormula latex="(T,P)" />, it
              gives the Gibbs–Duhem slope law and the phase rule{' '}
              <MathFormula latex="F = C - \Pi + 2" />.
            </p>
          </div>
        </div>
      </section>

      {/* Six-Chapter Progression Grid */}
      <section className="space-y-5 pt-4 border-t border-[#E2E8F0]">
        <div className="space-y-1 max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Study Progression (Chapters 01–06)
          </h2>
          <p className="text-sm text-[#475569]">
            Ordered from single-component differentials to three-component
            simplices. Every chapter pairs live coupled diagrams with derivations,
            2 quick-check questions per lemma, and 3 solved Olympiad problems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SECTION_ORDER.map((id) => {
            const spec = ICHO_SPEC[id];
            const summary = CHAPTER_SUMMARIES[id];
            const lemmaCount = spec.lemmas.length;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className="group text-left bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1D4ED8]/50 rounded-lg p-5 transition-colors flex flex-col gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <ChapterPreviewSvg id={id} />

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-baseline justify-between gap-2 text-[11px] text-[#64748B]">
                    <span className="font-mono tabular-nums font-medium text-[#1D4ED8]">
                      Chapter {spec.chapter}
                    </span>
                    <span>
                      {lemmaCount} {lemmaCount === 1 ? 'lemma' : 'lemmas'} · 3 solved
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B]">{summary.tag}</div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                    {spec.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    {summary.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  <MathFormula latex={summary.eq} className="text-xs" />
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] shrink-0">
                    Open
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
