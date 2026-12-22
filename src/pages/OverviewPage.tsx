import {ArrowRight} from 'lucide-react';
import {MathFormula} from '../components/MathFormula';
import {ICHO_SPEC, SECTION_ORDER, type ChapterId} from '../data/ichoSpec';

interface OverviewPageProps {
  onSelectSection: (section: ChapterId) => void;
}

function ChapterPreviewSvg({id}: {id: ChapterId}) {
  if (id === 'gibbs_convex_hulls') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="w-full h-28"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="280" height="120" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="16" x2="28" y2="104" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="252" y1="16" x2="252" y2="104" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="28" y1="104" x2="252" y2="104" stroke="#94A3B8" strokeWidth="1.2" />
        {/* Double well Gibbs curve */}
        <path
          d="M32 34 C56 96, 98 102, 140 58 C182 14, 222 18, 248 80"
          fill="none"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Spinodal unstable arc */}
        <path
          d="M108 82 C125 70, 140 58, 162 39"
          fill="none"
          stroke="#B91C1C"
          strokeWidth="2.8"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
        {/* Common tangent line */}
        <line
          x1="28"
          y1="96"
          x2="252"
          y2="49"
          stroke="#1D4ED8"
          strokeWidth="1.8"
          strokeDasharray="5 3"
        />
        <circle cx="82" cy="84.7" r="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="198" cy="60.3" r="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="28" cy="96" r="3" fill="#1D4ED8" />
        <circle cx="252" cy="49" r="3" fill="#1D4ED8" />
      </svg>
    );
  }

  if (id === 'binary_projections') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="w-full h-28"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="280" height="120" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="16" x2="28" y2="104" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="28" y1="104" x2="252" y2="104" stroke="#94A3B8" strokeWidth="1.2" />
        {/* Minimum-boiling azeotrope bubble & dew curves */}
        <path
          d="M28 56 Q78 96 128 84 Q190 70 252 28"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="2.2"
        />
        <path
          d="M28 56 Q76 80 128 84 Q182 40 252 28"
          fill="none"
          stroke="#0F766E"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        {/* Tie-line */}
        <line x1="158" y1="74" x2="206" y2="48" stroke="#B45309" strokeWidth="0" />
        <line x1="152" y1="59" x2="210" y2="59" stroke="#B45309" strokeWidth="2.4" />
        <circle cx="152" cy="59" r="3.5" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
        <circle cx="210" cy="59" r="3.5" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
        <circle cx="182" cy="59" r="4" fill="#0F172A" />
        {/* Azeotrope marker */}
        <circle cx="128" cy="84" r="4.2" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'solid_liquid_topologies') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="w-full h-28"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="280" height="120" fill="#F8FAFC" rx="6" />
        <line x1="28" y1="16" x2="28" y2="104" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="28" y1="104" x2="252" y2="104" stroke="#94A3B8" strokeWidth="1.2" />
        {/* Liquidus with congruent compound AB */}
        <path
          d="M28 32 Q62 68 92 70 Q120 26 140 26 Q160 26 188 74 Q220 68 252 28"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="2.2"
        />
        {/* Eutectic lines & compound line */}
        <line x1="42" y1="70" x2="140" y2="70" stroke="#475569" strokeWidth="1.6" />
        <line x1="140" y1="74" x2="238" y2="74" stroke="#475569" strokeWidth="1.6" />
        <line x1="140" y1="26" x2="140" y2="104" stroke="#B45309" strokeWidth="2" strokeDasharray="4 3" />
        {/* Tammann triangle sketch */}
        <path
          d="M42 104 L92 84 L140 104"
          fill="#B45309"
          fillOpacity="0.18"
          stroke="#B45309"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 280 120"
      className="w-full h-28"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="280" height="120" fill="#F8FAFC" rx="6" />
      <polygon
        points="140,14 82,106 198,106"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Binodal dome */}
      <path
        d="M95,106 Q135,34 185,106"
        fill="#1D4ED8"
        fillOpacity="0.09"
        stroke="#1D4ED8"
        strokeWidth="2"
      />
      {/* Tie-lines */}
      <line x1="108" y1="86" x2="170" y2="82" stroke="#B45309" strokeWidth="2" />
      <line x1="119" y1="70" x2="160" y2="68" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="3 3" />
      {/* Evaporation ray */}
      <line x1="140" y1="14" x2="156" y2="106" stroke="#0F766E" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="148" cy="60" r="3.8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.4" />
      <circle cx="139" cy="59" r="3.5" fill="#B91C1C" />
    </svg>
  );
}

const CHAPTER_SUMMARIES: Record<ChapterId, {desc: string; eq: string}> = {
  gibbs_convex_hulls: {
    desc: 'Drag composition across a regular solution double-well, test your own tangent ruler against the true common tangent, inspect spinodal instability, and check Margules Gibbs–Duhem areas.',
    eq: '\\mu_i^\\alpha = \\mu_i^\\beta',
  },
  binary_projections: {
    desc: 'Explore ideal, azeotropic, and hetero-azeotropic T–x–y lenses. Adjust pressure to shift azeotropes, balance lever-rule moles, and trace Rayleigh differential distillation.',
    eq: '\\alpha_{12} = \\frac{\\gamma_1 p_1^*}{\\gamma_2 p_2^*} = 1',
  },
  solid_liquid_topologies: {
    desc: 'Watch eutectics, congruent peaks, and peritectic shoulders emerge directly from competing Gibbs convex hulls, overlaid with Schröder–van Laar curves and Tammann arrest triangles.',
    eq: '\\ln x_i = -\\frac{\\Delta_{\\text{fus}} H_i}{R}\\!\\left(\\frac{1}{T} - \\frac{1}{T_{m,i}}\\right)',
  },
  ternary_triangles: {
    desc: 'Manipulate barycentric mixtures inside an equilateral Gibbs triangle to split along tie-lines, resolve Alkemade compatibility simplices, trace residue boundaries, and draw evaporation rays.',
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
            Interactive Phase Equilibria
          </p>
          <h1 className="font-display text-4xl sm:text-[2.85rem] font-semibold tracking-tight leading-[1.08] text-[#0F172A]">
            See every phase diagram as a Gibbs surface.
          </h1>
          <p className="text-[15px] sm:text-base text-[#334155] leading-relaxed max-w-xl">
            At fixed temperature <MathFormula latex="T" /> and pressure{' '}
            <MathFormula latex="P" />, nature minimizes molar Gibbs free energy{' '}
            <MathFormula latex="G_m(T,P,\mathbf{x})" /> by constructing its{' '}
            <strong>lower convex hull</strong>. Miscibility domes, azeotropes,
            eutectics, peritectics, and ternary tie-triangles all follow from
            this single geometric principle.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectSection('gibbs_convex_hulls')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FFFFFF] bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
            >
              <span>Start Chapter 01</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('ternary_triangles')}
              className="text-sm font-medium text-[#334155] hover:text-[#1D4ED8] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#1D4ED8] transition-colors cursor-pointer"
            >
              Jump to Ternary Triangles
            </button>
          </div>
        </div>

        {/* Hero Feature Diagram */}
        <div className="xl:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <span className="font-display text-sm font-semibold text-[#0F172A]">
              The Unifying Construction
            </span>
            <span className="text-xs text-[#64748B]">
              Common tangent & convex hull
            </span>
          </div>

          <svg
            viewBox="0 0 480 250"
            className="w-full h-auto my-auto"
            role="img"
            aria-label="Conceptual Gibbs free energy double well showing common tangent intercepts, binodal coexistence, and unstable spinodal region"
          >
            {/* Axis lines */}
            <line x1="48" y1="22" x2="48" y2="212" stroke="#CBD5E1" strokeWidth="1.4" />
            <line x1="432" y1="22" x2="432" y2="212" stroke="#CBD5E1" strokeWidth="1.4" />
            <line x1="48" y1="212" x2="432" y2="212" stroke="#94A3B8" strokeWidth="1.4" />

            {/* Subtle shaded coexistence band */}
            <rect x="130" y="22" width="218" height="190" fill="#1D4ED8" fillOpacity="0.045" />
            <rect x="188" y="22" width="102" height="190" fill="#B91C1C" fillOpacity="0.055" />

            {/* Gibbs curve */}
            <path
              d="M54 68 C94 202, 162 206, 240 124 C318 42, 384 44, 426 164"
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Spinodal unstable section */}
            <path
              d="M188 166 C214 148, 240 124, 290 88"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="3.2"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />

            {/* Common tangent */}
            <line
              x1="48"
              y1="194"
              x2="432"
              y2="112"
              stroke="#1D4ED8"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <line
              x1="130"
              y1="176.5"
              x2="348"
              y2="130"
              stroke="#1D4ED8"
              strokeWidth="3"
            />

            {/* Chemical potential intercepts */}
            <circle cx="48" cy="194" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="58" y="187" className="fill-[#1D4ED8] font-mono text-[12px] font-medium">
              μA
            </text>
            <circle cx="432" cy="112" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="422" y="104" textAnchor="end" className="fill-[#1D4ED8] font-mono text-[12px] font-medium">
              μB
            </text>

            {/* Binodal contact points */}
            <circle cx="130" cy="176.5" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="130" y="230" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">
              xα
            </text>
            <circle cx="348" cy="130" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="348" y="230" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">
              xβ
            </text>

            {/* Driving force arrow at x0 */}
            <line x1="240" y1="124" x2="240" y2="153" stroke="#0F766E" strokeWidth="2.8" />
            <circle cx="240" cy="124" r="5.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="248" y="144" className="fill-[#0F766E] text-[11px] font-medium">
              ΔG drop
            </text>

            {/* Axis labels */}
            <text x="48" y="230" textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">
              0
            </text>
            <text x="432" y="230" textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">
              1
            </text>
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
            Whenever a straight chord bridges below the free-energy curve, the
            mixture lowers energy by splitting into phases{' '}
            <MathFormula latex="\alpha" /> and <MathFormula latex="\beta" />{' '}
            with identical axis intercepts.
          </p>
        </div>
      </section>

      {/* Core Governing Equations Strip */}
      <section
        aria-label="Core thermodynamic laws"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 py-7 border-y border-[#E2E8F0]"
      >
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#0F172A]">
            Global Minimization
          </div>
          <MathFormula
            latex="\min_{\sum f_\pi = 1} \sum_\pi f_\pi G_m^{(\pi)}(\mathbf{x}^{(\pi)})"
            display
            className="text-sm"
          />
          <p className="text-xs text-[#475569] leading-relaxed">
            Stable phase mixtures always lie on the lower convex envelope of
            all competing molar Gibbs curves.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#0F172A]">
            Chemical Potential Equality
          </div>
          <MathFormula
            latex="\mu_i^\alpha = \mu_i^\beta \quad \forall i \in \{1,\dots,C\}"
            display
            className="text-sm"
          />
          <p className="text-xs text-[#475569] leading-relaxed">
            Coexisting phases share the same tangent plane, matching slopes and
            pure-component intercepts.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#0F172A]">
            Gibbs Phase Rule
          </div>
          <MathFormula latex="F = C - \Pi + 2" display className="text-sm" />
          <p className="text-xs text-[#475569] leading-relaxed">
            Counts independent intensive degrees of freedom; at fixed{' '}
            <MathFormula latex="P" />, condensed three-phase lines are strictly
            isothermal.
          </p>
        </div>
      </section>

      {/* Four Chapters Atlas Grid */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Explore the Four Modules
          </h2>
          <p className="text-sm text-[#475569]">
            Select any chapter below to manipulate live diagrams, inspect
            boundary limits, and test your understanding on 10 Olympiad lemmas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SECTION_ORDER.map((id) => {
            const spec = ICHO_SPEC[id];
            const summary = CHAPTER_SUMMARIES[id];
            const lemmaCount = spec.lemmas.length;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className="group text-left bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1D4ED8]/50 rounded-lg p-5 transition-colors flex flex-col gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <ChapterPreviewSvg id={id} />

                <div className="space-y-2 flex-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs text-[#64748B]">
                    <span className="font-mono tabular-nums">
                      Chapter {spec.chapter}
                    </span>
                    <span>
                      {lemmaCount} {lemmaCount === 1 ? 'lemma' : 'lemmas'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                    {spec.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {summary.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
                  <MathFormula latex={summary.eq} className="text-xs sm:text-sm" />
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

      {/* Reading Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-7 border-t border-[#E2E8F0] text-sm text-[#334155]">
        <div className="space-y-1.5">
          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            Shared State Across Chapters
          </h3>
          <p className="text-xs leading-relaxed text-[#475569]">
            Dragging temperature <MathFormula latex="T" />, pressure{' '}
            <MathFormula latex="P" />, or bulk composition{' '}
            <MathFormula latex="x_0" /> updates the sidebar readout and carries
            over as you move between views.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            Consistent Visual Grammar
          </h3>
          <p className="text-xs leading-relaxed text-[#475569]">
            Solid lines mark liquid or equilibrium envelopes; dashed lines mark
            vapor curves, common tangents, or separatrices; dotted vermilion
            segments mark unstable spinodal arcs.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            Drills & Practice Questions
          </h3>
          <p className="text-xs leading-relaxed text-[#475569]">
            Every lemma pairs governing equations and key invariants with a
            numerical verification drill and an interactive multiple-choice
            question with worked proof feedback.
          </p>
        </div>
      </section>
    </div>
  );
}
