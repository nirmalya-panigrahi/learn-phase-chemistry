import {useMemo, useState} from 'react';
import {ColligativeLabPanel} from '../components/ColligativeLabPanel';
import {DiagramFrame} from '../components/DiagramFrame';
import {ExtractionLabPanel} from '../components/ExtractionLabPanel';
import {GasSolubilityPanel} from '../components/GasSolubilityPanel';
import {LemmaSection} from '../components/LemmaSection';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {computeSolutionActivity} from '../math/solutionsActivity';
import type {SharedThermoState} from '../types/thermo';

type SolutionTab = 'activity' | 'gas' | 'colligative' | 'extraction';

const SOLUTION_TABS: {id: SolutionTab; label: string}[] = [
  {id: 'activity', label: 'Activity & Excess G^E'},
  {id: 'gas', label: 'Gas Solubility'},
  {id: 'colligative', label: 'Colligative Lab'},
  {id: 'extraction', label: 'Distribution & Extraction'},
];

interface SolutionsActivityPageProps {
  state: SharedThermoState;
  onChangeTemp: (t: number) => void;
  onChangeOmega: (w: number) => void;
  onChangeX: (x: number) => void;
}

const W = 640;
const H = 260;
const PAD = {top: 22, right: 32, bottom: 38, left: 58};

export function SolutionsActivityPage({
  state,
  onChangeTemp,
  onChangeOmega,
  onChangeX,
}: SolutionsActivityPageProps) {
  const spec = ICHO_SPEC.solutions_activity;
  const [activeTab, setActiveTab] = useState<SolutionTab>('activity');

  // Use moderate omega range for readable partial pressures while keeping shared state synced
  const activeOmega = Math.max(-4, Math.min(8, state.omegaKJ - 4));
  const analysis = useMemo(
    () => computeSolutionActivity(state.temperatureK, activeOmega, 1.0, 0.6, 80),
    [state.temperatureK, activeOmega]
  );

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + x * plotW;
  const py = (p: number) =>
    PAD.top + (1 - Math.min(analysis.maxP, Math.max(0, p)) / analysis.maxP) * plotH;

  const p1RealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${py(s.p1Real).toFixed(1)}`)
    .join(' ');
  const p2RealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${py(s.p2Real).toFixed(1)}`)
    .join(' ');
  const pTotRealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${py(s.pTotReal).toFixed(1)}`)
    .join(' ');
  const pTotIdealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${py(s.pTotIdeal).toFixed(1)}`)
    .join(' ');
  const p1IdealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${py(s.p1Ideal).toFixed(1)}`)
    .join(' ');

  const henryEndX = Math.min(1, analysis.maxP / Math.max(0.05, analysis.kHenry1));
  const henryEndP = henryEndX * analysis.kHenry1;

  // Mixing & Excess Gibbs curve
  const gValues = analysis.samples.flatMap((s) => [s.gMixIdealKJ, s.gMixRealKJ, s.gExcessKJ]);
  const gMin = Math.min(-0.5, ...gValues) * 1.15;
  const gMax = Math.max(0.5, ...gValues) * 1.15;
  const gy = (g: number) => PAD.top + (1 - (g - gMin) / Math.max(1e-6, gMax - gMin)) * plotH;

  const gRealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${gy(s.gMixRealKJ).toFixed(1)}`)
    .join(' ');
  const gIdealPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${gy(s.gMixIdealKJ).toFixed(1)}`)
    .join(' ');
  const gExcessPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${sx(s.x1).toFixed(1)},${gy(s.gExcessKJ).toFixed(1)}`)
    .join(' ');

  // Sample at current compositionX
  const probeIdx = Math.min(
    analysis.samples.length - 1,
    Math.max(0, Math.round(state.compositionX * (analysis.samples.length - 1)))
  );
  const sampleAtX = analysis.samples[probeIdx];

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          Activity & Reference States
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A]">
          {spec.title}
        </h1>
        <p className="text-[15px] sm:text-base text-[#334155] leading-relaxed">
          {spec.subtitle}
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Solution thermodynamics modules"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg"
      >
        {SOLUTION_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#FFFFFF] text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'gas' && <GasSolubilityPanel tempK={state.temperatureK} />}
      {activeTab === 'colligative' && <ColligativeLabPanel tempK={state.temperatureK} />}
      {activeTab === 'extraction' && <ExtractionLabPanel />}

      {activeTab === 'activity' && (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          <DiagramFrame
            title="Raoult’s Law, Henry’s Law & Real Vapor Pressure"
            caption={`Ω_eff = ${activeOmega.toFixed(1)} kJ/mol at T = ${state.temperatureK.toFixed(0)} K`}
            legend={[
              {label: 'Total P (real)', color: '#0F172A', pattern: 'solid'},
              {label: 'Total P (ideal)', color: '#94A3B8', pattern: 'dashed'},
              {label: 'p₁ (real)', color: '#1D4ED8', pattern: 'solid'},
              {label: 'Henry tangent k_H', color: '#B45309', pattern: 'dotted'},
            ]}
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Vapor pressure versus mole fraction comparing Raoult ideal line, Henry dilute tangent, and real non-ideal curves"
            >
              <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={W - PAD.right} y1={PAD.top} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#CBD5E1" strokeWidth="1.2" />
              <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />

              <path d={pTotIdealPath} fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="5 4" />
              <path d={p1IdealPath} fill="none" stroke="#1D4ED8" strokeWidth="1.3" strokeOpacity="0.45" strokeDasharray="4 4" />
              <line
                x1={sx(0)}
                y1={py(0)}
                x2={sx(henryEndX)}
                y2={py(henryEndP)}
                stroke="#B45309"
                strokeWidth="1.8"
                strokeDasharray="3 4"
              />

              <path d={p2RealPath} fill="none" stroke="#0F766E" strokeWidth="2" />
              <path d={p1RealPath} fill="none" stroke="#1D4ED8" strokeWidth="2.3" />
              <path d={pTotRealPath} fill="none" stroke="#0F172A" strokeWidth="2.5" />

              <line
                x1={sx(state.compositionX)}
                y1={PAD.top}
                x2={sx(state.compositionX)}
                y2={H - PAD.bottom}
                stroke="#0F172A"
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              <circle cx={sx(state.compositionX)} cy={py(sampleAtX.p1Real)} r="4.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.6" />

              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text key={xv} x={sx(xv)} y={H - PAD.bottom + 16} textAnchor="middle" className="fill-[#64748B] font-mono text-[11px] tabular-nums">
                  {xv.toFixed(2)}
                </text>
              ))}
              <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" className="fill-[#334155] text-xs font-medium">
                Liquid mole fraction x₁
              </text>
              <text x={16} y={PAD.top + plotH / 2} textAnchor="middle" transform={`rotate(-90 16 ${PAD.top + plotH / 2})`} className="fill-[#334155] text-xs font-medium">
                Pressure (bar)
              </text>
            </svg>
          </DiagramFrame>

          <DiagramFrame
            title="Excess & Mixing Gibbs Free Energy"
            caption="ΔmixG = ΔmixG_ideal + G^E"
            legend={[
              {label: 'ΔmixG (real)', color: '#0F172A', pattern: 'solid'},
              {label: 'ΔmixG (ideal)', color: '#1D4ED8', pattern: 'dashed'},
              {label: 'G^E = Ωx₁x₂', color: '#B45309', pattern: 'solid'},
            ]}
          >
            <svg
              viewBox={`0 0 ${W} ${H - 30}`}
              className="w-full h-auto"
              role="img"
              aria-label="Excess and total Gibbs energy of mixing versus composition"
            >
              <line x1={PAD.left} y1={gy(0)} x2={W - PAD.right} y2={gy(0)} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
              <path d={gIdealPath} fill="none" stroke="#1D4ED8" strokeWidth="1.9" strokeDasharray="5 4" />
              <path d={gExcessPath} fill="none" stroke="#B45309" strokeWidth="2.1" />
              <path d={gRealPath} fill="none" stroke="#0F172A" strokeWidth="2.4" />
              <line
                x1={sx(state.compositionX)}
                y1={PAD.top}
                x2={sx(state.compositionX)}
                y2={H - PAD.bottom}
                stroke="#0F172A"
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text key={xv} x={sx(xv)} y={H - PAD.bottom + 16} textAnchor="middle" className="fill-[#64748B] font-mono text-[11px] tabular-nums">
                  {xv.toFixed(2)}
                </text>
              ))}
            </svg>
          </DiagramFrame>
        </div>

        <aside className="xl:col-span-4 space-y-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <div className="space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Solution Parameters
            </h2>
            <SliderControl
              id="sol-temp"
              label="Temperature"
              symbolLatex="T"
              value={state.temperatureK}
              min={240}
              max={600}
              step={2}
              unit="K"
              precision={0}
              onChange={onChangeTemp}
            />
            <SliderControl
              id="sol-x"
              label="Mole fraction x₁"
              symbolLatex="x_1"
              value={state.compositionX}
              min={0.02}
              max={0.98}
              step={0.01}
              precision={2}
              onChange={onChangeX}
            />
            <SliderControl
              id="sol-omega"
              label="Interaction (mapped Ω)"
              symbolLatex="\Omega"
              value={activeOmega}
              min={-4}
              max={8}
              step={0.2}
              unit="kJ/mol"
              precision={1}
              onChange={(w) => onChangeOmega(w + 4)}
              hint={activeOmega > 0 ? '+ dev.' : activeOmega < 0 ? '− dev.' : 'Ideal'}
            />

            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-2 border-t border-[#F1F5F9] text-xs font-mono tabular-nums">
              <div>
                <dt className="font-sans text-[#64748B]">γ₁ (Raoult)</dt>
                <dd className="text-[#1D4ED8] font-medium">{sampleAtX.gamma1R.toFixed(3)}</dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">γ₁ (Henry)</dt>
                <dd className="text-[#B45309] font-medium">{sampleAtX.gamma1H.toFixed(3)}</dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">k_H,1</dt>
                <dd className="text-[#0F172A] font-medium">{analysis.kHenry1.toFixed(2)} bar</dd>
              </div>
              <div>
                <dt className="font-sans text-[#64748B]">Δμ° (H−R)</dt>
                <dd className="text-[#0F172A] font-medium">{analysis.standardStateShiftKJ.toFixed(2)} kJ</dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5 text-xs text-[#475569] leading-relaxed">
            <div className="font-semibold text-[#0F172A]">Excess function split</div>
            <p className="text-[#64748B]">
              In a regular solution (<span className="font-mono">dΩ/dT = 0</span>),{' '}
              <span className="font-mono">G^E = H^E = Ωx₁x₂</span> and{' '}
              <span className="font-mono">S^E = 0</span>. If Ω varies with T, excess entropy{' '}
              <span className="font-mono">S^E = −∂G^E/∂T</span> becomes non-zero.
            </p>
          </div>
        </aside>
      </div>
      )}

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
