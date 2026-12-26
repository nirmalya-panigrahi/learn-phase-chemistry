import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {DiagramFrame} from '../components/DiagramFrame';
import {LemmaSection} from '../components/LemmaSection';
import {MathFormula} from '../components/MathFormula';
import {PhaseRuleLab} from '../components/PhaseRuleLab';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {
  PURE_SUBSTANCES,
  analyzePurePhaseState,
  computeMeltingTempK,
  computeVaporPressureBar,
  generateMuVsTempCurves,
} from '../math/purePhases';
import type {PurePhaseMode, SharedThermoState} from '../types/thermo';

interface PurePhasesPageProps {
  state: SharedThermoState;
  onChangeMode: (mode: PurePhaseMode) => void;
  onChangeTemp: (t: number) => void;
  onChangePressure: (p: number) => void;
}

const MODES: {id: PurePhaseMode; label: string}[] = [
  {id: 'normal', label: 'Normal Substance (ΔfusV > 0)'},
  {id: 'water_anomaly', label: 'Water Anomaly (ΔfusV < 0)'},
];

const PT_W = 640;
const PT_H = 290;
const PT_PAD = {top: 24, right: 32, bottom: 38, left: 60};
const T_MIN = 200;
const T_MAX = 660;
const LOG_P_MIN = Math.log10(0.002);
const LOG_P_MAX = Math.log10(300);

const MU_W = 640;
const MU_H = 240;
const MU_PAD = {top: 20, right: 32, bottom: 38, left: 60};

export function PurePhasesPage({
  state,
  onChangeMode,
  onChangeTemp,
  onChangePressure,
}: PurePhasesPageProps) {
  const spec = ICHO_SPEC.pure_phase_boundaries;
  const params = PURE_SUBSTANCES[state.purePhaseMode];
  const ptSvgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const safeTempK = Math.max(T_MIN, Math.min(T_MAX, state.temperatureK));
  const safePBar = Math.max(0.05, Math.min(8.0, state.pressureBar));

  const status = useMemo(
    () => analyzePurePhaseState(state.purePhaseMode, safeTempK, safePBar),
    [state.purePhaseMode, safeTempK, safePBar]
  );

  const muData = useMemo(
    () => generateMuVsTempCurves(state.purePhaseMode, safePBar, 200, 520, 72),
    [state.purePhaseMode, safePBar]
  );

  // P-T coordinate helpers (log P vertical scale)
  const ptPlotW = PT_W - PT_PAD.left - PT_PAD.right;
  const ptPlotH = PT_H - PT_PAD.top - PT_PAD.bottom;
  const px = (t: number) => PT_PAD.left + ((t - T_MIN) / (T_MAX - T_MIN)) * ptPlotW;
  const py = (p: number) => {
    const lp = Math.log10(Math.max(0.002, Math.min(300, p)));
    return PT_PAD.top + (1 - (lp - LOG_P_MIN) / (LOG_P_MAX - LOG_P_MIN)) * ptPlotH;
  };

  // Curves on P-T plot
  const subPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = T_MIN + ((params.tTripleK - T_MIN) * i) / steps;
      const p = computeVaporPressureBar(params, t, 'sv');
      if (p >= 0.002 && p <= 300) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${px(t).toFixed(1)},${py(p).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [params]);

  const vapPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = params.tTripleK + ((params.tCritK - params.tTripleK) * i) / steps;
      const p = computeVaporPressureBar(params, t, 'lv');
      const clampedP = Math.min(params.pCritBar, p);
      if (clampedP >= 0.002 && clampedP <= 300) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${px(t).toFixed(1)},${py(clampedP).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [params]);

  const meltPath = useMemo(() => {
    const pts: string[] = [];
    const pSamples = [params.pTripleBar, 1, 5, 20, 80, 260];
    // Exaggerate visual tilt slightly only so negative vs positive slope is readable on log-P scale
    const visualScale = state.purePhaseMode === 'water_anomaly' ? -18 : 22;
    pSamples.forEach((p, idx) => {
      const frac = Math.log10(p / params.pTripleBar) / Math.log10(260 / params.pTripleBar);
      const tPlot = params.tTripleK + frac * visualScale;
      const exactT = computeMeltingTempK(params, p);
      const tDraw = Number.isFinite(exactT) ? tPlot : params.tTripleK;
      pts.push(`${idx === 0 ? 'M' : 'L'}${px(tDraw).toFixed(1)},${py(p).toFixed(1)}`);
    });
    return pts.join(' ');
  }, [params, state.purePhaseMode]);

  // mu(T) coordinate helpers
  const muPlotW = MU_W - MU_PAD.left - MU_PAD.right;
  const muPlotH = MU_H - MU_PAD.top - MU_PAD.bottom;
  const [muMin, muMax] = muData.yRange;
  const mx = (t: number) => MU_PAD.left + ((t - 200) / (520 - 200)) * muPlotW;
  const my = (mu: number) =>
    MU_PAD.top + (1 - (mu - muMin) / Math.max(1e-6, muMax - muMin)) * muPlotH;

  const muSolidPath = muData.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mx(s.tempK).toFixed(1)},${my(s.muSolid).toFixed(1)}`)
    .join(' ');
  const muLiquidPath = muData.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mx(s.tempK).toFixed(1)},${my(s.muLiquid).toFixed(1)}`)
    .join(' ');
  const muGasPath = muData.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mx(s.tempK).toFixed(1)},${my(s.muGas).toFixed(1)}`)
    .join(' ');

  const updateFromPtPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = ptSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * PT_W;
    const vy = ((e.clientY - rect.top) / rect.height) * PT_H;
    const nextT = T_MIN + ((vx - PT_PAD.left) / ptPlotW) * (T_MAX - T_MIN);
    const nextLogP = LOG_P_MIN + (1 - (vy - PT_PAD.top) / ptPlotH) * (LOG_P_MAX - LOG_P_MIN);
    const nextP = Math.pow(10, nextLogP);
    onChangeTemp(Math.max(220, Math.min(640, nextT)));
    onChangePressure(Math.max(0.05, Math.min(8.0, nextP)));
  };

  const pTicks = [0.01, 0.1, 1, 10, 100];

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          Single-Component Thermodynamics
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A]">
          {spec.title}
        </h1>
        <p className="text-[15px] sm:text-base text-[#334155] leading-relaxed">
          {spec.subtitle}
        </p>
      </header>

      <PhaseRuleLab />

      <div
        role="tablist"
        aria-label="Substance melting slope regime"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg"
      >
        {MODES.map((opt) => {
          const active = state.purePhaseMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeMode(opt.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#FFFFFF] text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* P-T Phase Diagram */}
          <DiagramFrame
            title="P–T Coexistence Map (log P scale)"
            caption="Drag marker to change shared (T, P)"
            legend={[
              {label: 'Melting (Clapeyron)', color: '#475569', pattern: 'solid'},
              {label: 'Vaporization (C–C)', color: '#1D4ED8', pattern: 'solid'},
              {label: 'Sublimation', color: '#0F766E', pattern: 'solid'},
              {label: 'Triple / Critical', color: '#B45309', pattern: 'dot'},
              {label: 'SCF (T > T_c, P > P_c)', color: '#7C3AED', pattern: 'dashed'},
            ]}
          >
            <svg
              ref={ptSvgRef}
              viewBox={`0 0 ${PT_W} ${PT_H}`}
              className="w-full h-auto touch-none cursor-crosshair select-none"
              role="img"
              aria-label="Interactive pressure versus temperature single-component phase diagram"
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPtPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragging) updateFromPtPointer(e);
              }}
              onPointerUp={() => setDragging(false)}
            >
              {pTicks.map((pv) => (
                <g key={pv}>
                  <line
                    x1={PT_PAD.left}
                    y1={py(pv)}
                    x2={PT_W - PT_PAD.right}
                    y2={py(pv)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={PT_PAD.left - 8}
                    y={py(pv) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {pv}
                  </text>
                </g>
              ))}

              <line x1={PT_PAD.left} y1={PT_PAD.top} x2={PT_PAD.left} y2={PT_H - PT_PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={PT_PAD.left} y1={PT_H - PT_PAD.bottom} x2={PT_W - PT_PAD.right} y2={PT_H - PT_PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />

              {/* Supercritical fluid region above (Tc, Pc) */}
              <rect
                x={px(params.tCritK)}
                y={PT_PAD.top}
                width={Math.max(0, PT_W - PT_PAD.right - px(params.tCritK))}
                height={Math.max(0, py(params.pCritBar) - PT_PAD.top)}
                fill="#7C3AED"
                fillOpacity="0.09"
              />
              <line
                x1={px(params.tCritK)}
                y1={py(params.pCritBar)}
                x2={PT_W - PT_PAD.right}
                y2={py(params.pCritBar)}
                stroke="#7C3AED"
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              <line
                x1={px(params.tCritK)}
                y1={py(params.pCritBar)}
                x2={px(params.tCritK)}
                y2={PT_PAD.top}
                stroke="#7C3AED"
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              {params.tCritK < 610 && (
                <text
                  x={(px(params.tCritK) + PT_W - PT_PAD.right) / 2}
                  y={(PT_PAD.top + py(params.pCritBar)) / 2 + 4}
                  textAnchor="middle"
                  className="fill-[#6D28D9] text-[10px] font-semibold"
                >
                  SCF
                </text>
              )}

              <path d={subPath} fill="none" stroke="#0F766E" strokeWidth="2.4" />
              <path d={meltPath} fill="none" stroke="#475569" strokeWidth="2.4" />
              <path d={vapPath} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />

              {/* Isobar guide at current P */}
              <line
                x1={PT_PAD.left}
                y1={py(safePBar)}
                x2={PT_W - PT_PAD.right}
                y2={py(safePBar)}
                stroke="#CBD5E1"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Triple and critical points */}
              <circle cx={px(params.tTripleK)} cy={py(params.pTripleBar)} r="5" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.8" />
              <text x={px(params.tTripleK) + 8} y={py(params.pTripleBar) + 12} className="fill-[#B45309] font-mono text-[10px]">
                TP ({params.tTripleK.toFixed(1)} K)
              </text>
              <circle cx={px(params.tCritK)} cy={py(params.pCritBar)} r="5" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.8" />
              <text x={px(params.tCritK) - 6} y={py(params.pCritBar) - 9} textAnchor="end" className="fill-[#B91C1C] font-mono text-[10px]">
                CP ({params.tCritK.toFixed(0)} K, {params.pCritBar.toFixed(0)} bar)
              </text>

              {/* Phase region labels */}
              <text x={px(230)} y={py(8)} className="fill-[#475569] text-xs font-medium">Solid</text>
              <text x={px(360)} y={py(18)} className="fill-[#1D4ED8] text-xs font-medium">Liquid</text>
              <text x={px(470)} y={py(0.18)} className="fill-[#64748B] text-xs font-medium">Gas / Vapor</text>

              {/* Active probe */}
              <circle cx={px(safeTempK)} cy={py(safePBar)} r="6.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />

              {[200, 300, 400, 500, 600].map((tv) => (
                <text
                  key={tv}
                  x={px(tv)}
                  y={PT_H - PT_PAD.bottom + 16}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {tv}
                </text>
              ))}
              <text x={PT_PAD.left + ptPlotW / 2} y={PT_H - 6} textAnchor="middle" className="fill-[#334155] text-xs font-medium">
                Temperature T (K)
              </text>
              <text x={16} y={PT_PAD.top + ptPlotH / 2} textAnchor="middle" transform={`rotate(-90 16 ${PT_PAD.top + ptPlotH / 2})`} className="fill-[#334155] text-xs font-medium">
                Pressure P (bar, log)
              </text>
            </svg>
          </DiagramFrame>

          {/* Chemical Potential mu(T) Plane Crossing */}
          <DiagramFrame
            title={`Chemical Potential Planes μ(T) at P = ${safePBar.toFixed(2)} bar`}
            caption="Lowest curve wins at every temperature (slope = −Sₘ)"
            legend={[
              {label: 'μ_solid', color: '#475569', pattern: 'solid'},
              {label: 'μ_liquid', color: '#1D4ED8', pattern: 'solid'},
              {label: 'μ_gas', color: '#0F766E', pattern: 'dashed'},
            ]}
          >
            <svg
              viewBox={`0 0 ${MU_W} ${MU_H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Chemical potential versus temperature curves for solid, liquid, and gas phases"
            >
              <defs>
                <clipPath id="mu-clip">
                  <rect x={MU_PAD.left} y={MU_PAD.top} width={muPlotW} height={muPlotH} />
                </clipPath>
              </defs>
              <line x1={MU_PAD.left} y1={MU_PAD.top} x2={MU_PAD.left} y2={MU_H - MU_PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={MU_PAD.left} y1={MU_H - MU_PAD.bottom} x2={MU_W - MU_PAD.right} y2={MU_H - MU_PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
              <g clipPath="url(#mu-clip)">
                <path d={muSolidPath} fill="none" stroke="#475569" strokeWidth="2.3" />
                <path d={muLiquidPath} fill="none" stroke="#1D4ED8" strokeWidth="2.3" />
                <path d={muGasPath} fill="none" stroke="#0F766E" strokeWidth="2.3" strokeDasharray="6 4" />
                <line
                  x1={mx(Math.max(200, Math.min(520, safeTempK)))}
                  y1={MU_PAD.top}
                  x2={mx(Math.max(200, Math.min(520, safeTempK)))}
                  y2={MU_H - MU_PAD.bottom}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              </g>
              {[200, 280, 360, 440, 520].map((tv) => (
                <text
                  key={tv}
                  x={mx(tv)}
                  y={MU_H - MU_PAD.bottom + 16}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {tv}
                </text>
              ))}
              <text x={MU_PAD.left + muPlotW / 2} y={MU_H - 6} textAnchor="middle" className="fill-[#334155] text-xs font-medium">
                Temperature T (K)
              </text>
              <text x={16} y={MU_PAD.top + muPlotH / 2} textAnchor="middle" transform={`rotate(-90 16 ${MU_PAD.top + muPlotH / 2})`} className="fill-[#334155] text-xs font-medium">
                μ − μ₀ (kJ/mol)
              </text>
            </svg>
          </DiagramFrame>
        </div>

        {/* Right Controls & Readouts */}
        <aside className="xl:col-span-4 space-y-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <div className="space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              State Coordinates
            </h2>
            <SliderControl
              id="pure-temp"
              label="Temperature"
              symbolLatex="T"
              value={safeTempK}
              min={220}
              max={640}
              step={2}
              unit="K"
              precision={0}
              onChange={onChangeTemp}
            />
            <SliderControl
              id="pure-press"
              label="Pressure"
              symbolLatex="P"
              value={safePBar}
              min={0.05}
              max={8.0}
              step={0.05}
              unit="bar"
              precision={2}
              onChange={onChangePressure}
              hint="Shifts μ_g strongly"
            />
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5 text-xs">
            <div className="text-[#64748B]">Stable phase at (T, P)</div>
            <div className="text-base font-display font-semibold text-[#0F172A]">
              {status.stablePhase}
              {status.sublimationOnly && (
                <span className="ml-2 text-xs font-sans font-normal text-[#0F766E]">
                  (below P_tp: sublimes)
                </span>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-2 font-mono tabular-nums">
              <div>
                <dt className="font-sans text-[#64748B]">Melting Tₘ</dt>
                <dd className="text-[#0F172A] font-medium">{status.tMeltK.toFixed(2)} K</dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">
                  {status.sublimationOnly ? 'Subl. T_sub' : 'Boiling T_b'}
                </dt>
                <dd className="text-[#1D4ED8] font-medium">{status.tBoilK.toFixed(1)} K</dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">
                  Clapeyron <MathFormula latex="dP/dT" />
                </dt>
                <dd className={status.clapeyronSlopeBarPerK < 0 ? 'text-[#0F766E] font-medium' : 'text-[#475569] font-medium'}>
                  {status.clapeyronSlopeBarPerK.toFixed(1)} bar/K
                </dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">
                  C–C <MathFormula latex="dP/dT" />
                </dt>
                <dd className="text-[#1D4ED8] font-medium">
                  {status.ccSlopeBarPerK.toFixed(3)} bar/K
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5 text-xs text-[#475569] leading-relaxed">
            <div className="font-semibold text-[#0F172A]">Key parameters</div>
            <div className="font-mono tabular-nums">
              ΔfusH = {params.dHfusKJ.toFixed(2)} kJ/mol · ΔvapH = {params.dHvapKJ.toFixed(2)} kJ/mol
            </div>
            <div className="font-mono tabular-nums">
              ΔfusV = {params.dVfusCm3 > 0 ? '+' : ''}
              {params.dVfusCm3.toFixed(2)} cm³/mol
            </div>
            <p className="pt-1 text-[#64748B]">
              Notice the P–T melting line tilt is exaggerated for visibility; quantitatively,{' '}
              <MathFormula latex="\Delta T_m" /> is ~1000× less pressure-sensitive than{' '}
              <MathFormula latex="\Delta T_b" />.
            </p>
            <p className="pt-1 text-[#6D28D9]">
              {safeTempK >= params.tCritK
                ? `Above T_c (${params.tCritK.toFixed(0)} K): gas cannot be liquefied by compression alone; exceeding P_c (${params.pCritBar.toFixed(1)} bar) forms a supercritical fluid.`
                : `Supercritical fluid (SCF) forms above T_c = ${params.tCritK.toFixed(0)} K and P_c = ${params.pCritBar.toFixed(1)} bar, where liquid and gas become indistinguishable.`}
            </p>
          </div>
        </aside>
      </div>

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
