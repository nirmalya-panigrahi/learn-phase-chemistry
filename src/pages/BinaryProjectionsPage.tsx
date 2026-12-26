import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {DiagramFrame} from '../components/DiagramFrame';
import {LemmaSection} from '../components/LemmaSection';
import {MathFormula} from '../components/MathFormula';
import {McCabeThielePanel} from '../components/McCabeThielePanel';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {
  computeBinaryPhaseDiagram,
  probeBinaryState,
} from '../math/binaryVle';
import {computeRayleighPath} from '../math/rayleigh';
import type {BinaryMode, SharedThermoState} from '../types/thermo';

interface BinaryProjectionsPageProps {
  state: SharedThermoState;
  onChangeMode: (mode: BinaryMode) => void;
  onChangePressure: (p: number) => void;
  onChangeX: (x: number) => void;
}

const MODE_OPTIONS: {id: BinaryMode; label: string}[] = [
  {id: 'ideal', label: 'Ideal'},
  {id: 'pos_azeo', label: 'Min Azeotrope'},
  {id: 'neg_azeo', label: 'Max Azeotrope'},
  {id: 'hetero_azeo', label: 'Hetero-Azeotrope'},
];

const SVG_W = 640;
const SVG_H = 320;
const PAD = {top: 24, right: 32, bottom: 40, left: 56};

const RAY_W = 640;
const RAY_H = 210;
const RAY_PAD = {top: 18, right: 32, bottom: 36, left: 56};

const XY_W = 300;
const XY_H = 210;
const XY_PAD = {top: 16, right: 16, bottom: 32, left: 38};

export function BinaryProjectionsPage({
  state,
  onChangeMode,
  onChangePressure,
  onChangeX,
}: BinaryProjectionsPageProps) {
  const spec = ICHO_SPEC.binary_projections;

  const diagram = useMemo(
    () => computeBinaryPhaseDiagram(state.binaryMode, state.pressureBar, 84),
    [state.binaryMode, state.pressureBar]
  );

  const lowPDiagram = useMemo(
    () => computeBinaryPhaseDiagram(state.binaryMode, 0.5, 64),
    [state.binaryMode]
  );
  const highPDiagram = useMemo(
    () => computeBinaryPhaseDiagram(state.binaryMode, 4.0, 64),
    [state.binaryMode]
  );

  const [probeOffset, setProbeOffset] = useState(0.5);
  const [totalMoles, setTotalMoles] = useState(2.0);
  const [boilOff, setBoilOff] = useState(0.5);

  const [tMin, tMax] = diagram.tRange;
  const probeTempK = tMin + probeOffset * (tMax - tMin);

  const probe = useMemo(
    () => probeBinaryState(diagram, state.compositionX, probeTempK),
    [diagram, state.compositionX, probeTempK]
  );

  const rayleigh = useMemo(
    () =>
      computeRayleighPath(
        state.compositionX,
        state.pressureBar,
        diagram.omegaEffKJ,
        boilOff,
        64
      ),
    [state.compositionX, state.pressureBar, diagram.omegaEffKJ, boilOff]
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (x: number) => PAD.left + x * plotW;
  const sy = (t: number) => PAD.top + (1 - (t - tMin) / (tMax - tMin)) * plotH;

  const updateFromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const vy = ((e.clientY - rect.top) / rect.height) * SVG_H;
    onChangeX(Math.max(0.02, Math.min(0.98, (vx - PAD.left) / plotW)));
    setProbeOffset(Math.max(0.04, Math.min(0.96, 1 - (vy - PAD.top) / plotH)));
  };

  const bubblePath = diagram.bubbleCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(2)},${sy(p.tBubbleK).toFixed(2)}`)
    .join(' ');
  const dewPath = diagram.dewCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(2)},${sy(p.tBubbleK).toFixed(2)}`)
    .join(' ');

  const heteroDomePath = useMemo(() => {
    if (!diagram.heteroLine) return '';
    const tHet = diagram.heteroLine.tempK;
    const omega = diagram.omegaEffKJ;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = tMin + ((tHet - tMin) * i) / 24;
      let lo = 1e-4;
      let hi = 0.49;
      for (let k = 0; k < 28; k++) {
        const m = 0.5 * (lo + hi);
        const dg = omega * (1 - 2 * m) + 0.00831446 * t * Math.log(m / (1 - m));
        if (dg < 0) lo = m;
        else hi = m;
      }
      const xL = 0.5 * (lo + hi);
      leftPts.push(`${sx(xL).toFixed(2)},${sy(t).toFixed(2)}`);
      rightPts.push(`${sx(1 - xL).toFixed(2)},${sy(t).toFixed(2)}`);
    }
    return `M${leftPts.join(' L')} M${rightPts.join(' L')}`;
  }, [diagram, tMin, tMax]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let i = 0; i <= 4; i++) ticks.push(tMin + ((tMax - tMin) * i) / 4);
    return ticks;
  }, [tMin, tMax]);

  // Mini y-x coordinates
  const xyPlotW = XY_W - XY_PAD.left - XY_PAD.right;
  const xyPlotH = XY_H - XY_PAD.top - XY_PAD.bottom;
  const xyp = (x: number) => XY_PAD.left + x * xyPlotW;
  const xyy = (y: number) => XY_PAD.top + (1 - y) * xyPlotH;
  const xyCurvePath = diagram.bubbleCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xyp(p.x).toFixed(2)},${xyy(p.y).toFixed(2)}`)
    .join(' ');

  // Rayleigh chart coordinates
  const rPlotW = RAY_W - RAY_PAD.left - RAY_PAD.right;
  const rPlotH = RAY_H - RAY_PAD.top - RAY_PAD.bottom;
  const rx = (s: number) => RAY_PAD.left + (s / 0.95) * rPlotW;
  const ry = (val: number) => RAY_PAD.top + (1 - val) * rPlotH;

  const rLiqPath = rayleigh.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${rx(p.boilOffFraction).toFixed(1)},${ry(p.xLiquid).toFixed(1)}`)
    .join(' ');
  const rVapPath = rayleigh.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${rx(p.boilOffFraction).toFixed(1)},${ry(p.yVapor).toFixed(1)}`)
    .join(' ');
  const rAvgPath = rayleigh.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${rx(p.boilOffFraction).toFixed(1)},${ry(p.yDistillateAvg).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          Vapor-Liquid Equilibrium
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
        aria-label="Binary phase behavior regime"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg"
      >
        {MODE_OPTIONS.map((opt) => {
          const active = state.binaryMode === opt.id;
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
          <DiagramFrame
            title={`Binary T–x–y Diagram at P = ${state.pressureBar.toFixed(2)} bar`}
            caption="Drag probe to move tie-line & lever fulcrum"
            legend={[
              {label: 'Bubble curve (L)', color: '#1D4ED8', pattern: 'solid'},
              {label: 'Dew curve (V)', color: '#0F766E', pattern: 'dashed'},
              {label: 'Active tie-line', color: '#B45309', pattern: 'solid'},
              ...(diagram.azeotrope
                ? [
                    {
                      label: 'Azeotrope (x = y)',
                      color: '#B91C1C',
                      pattern: 'dot' as const,
                    },
                  ]
                : []),
            ]}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-auto touch-none cursor-crosshair select-none"
              role="img"
              aria-label="Interactive binary temperature-composition diagram with tie-lines and azeotropes"
              onPointerDown={(e) => {
                setIsDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (isDragging) updateFromPointer(e);
              }}
              onPointerUp={() => setIsDragging(false)}
            >
              {yTicks.map((tv) => (
                <g key={tv}>
                  <line
                    x1={PAD.left}
                    y1={sy(tv)}
                    x2={SVG_W - PAD.right}
                    y2={sy(tv)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 8}
                    y={sy(tv) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {tv.toFixed(0)}
                  </text>
                </g>
              ))}

              <line
                x1={PAD.left}
                y1={PAD.top}
                x2={PAD.left}
                y2={SVG_H - PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={SVG_W - PAD.right}
                y1={PAD.top}
                x2={SVG_W - PAD.right}
                y2={SVG_H - PAD.bottom}
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <line
                x1={PAD.left}
                y1={SVG_H - PAD.bottom}
                x2={SVG_W - PAD.right}
                y2={SVG_H - PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />

              <text
                x={sx(0.5)}
                y={PAD.top + 18}
                textAnchor="middle"
                className="fill-[#64748B] text-xs font-medium"
              >
                Vapor (V)
              </text>
              <text
                x={sx(0.5)}
                y={SVG_H - PAD.bottom - 14}
                textAnchor="middle"
                className="fill-[#64748B] text-xs font-medium"
              >
                {diagram.heteroLine ? 'L₁ + L₂ immiscible gap' : 'Liquid (L)'}
              </text>

              {heteroDomePath && (
                <path
                  d={heteroDomePath}
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
              )}
              <path
                d={bubblePath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.4"
              />
              <path
                d={dewPath}
                fill="none"
                stroke="#0F766E"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />

              {diagram.heteroLine && (
                <g>
                  <line
                    x1={sx(diagram.heteroLine.xL1)}
                    y1={sy(diagram.heteroLine.tempK)}
                    x2={sx(diagram.heteroLine.xL2)}
                    y2={sy(diagram.heteroLine.tempK)}
                    stroke="#B91C1C"
                    strokeWidth="2.4"
                  />
                  <text
                    x={sx(diagram.heteroLine.yVap)}
                    y={sy(diagram.heteroLine.tempK) - 10}
                    textAnchor="middle"
                    className="fill-[#B91C1C] font-mono text-[10px] font-medium"
                  >
                    L₁ + L₂ + V invariant ({diagram.heteroLine.tempK.toFixed(0)} K)
                  </text>
                </g>
              )}

              {diagram.azeotrope && (
                <g>
                  <circle
                    cx={sx(diagram.azeotrope.x)}
                    cy={sy(diagram.azeotrope.tempK)}
                    r="5.5"
                    fill="#B91C1C"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={sx(diagram.azeotrope.x)}
                    y={
                      diagram.azeotrope.type === 'max'
                        ? sy(diagram.azeotrope.tempK) - 10
                        : sy(diagram.azeotrope.tempK) + 18
                    }
                    textAnchor="middle"
                    className="fill-[#B91C1C] font-mono text-[11px] font-medium"
                  >
                    x_az = {diagram.azeotrope.x.toFixed(2)}
                  </text>
                </g>
              )}

              <line
                x1={PAD.left}
                y1={sy(probeTempK)}
                x2={SVG_W - PAD.right}
                y2={sy(probeTempK)}
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {probe.lever.inTwoPhase && (
                <g>
                  <line
                    x1={sx(probe.xLeft)}
                    y1={sy(probeTempK)}
                    x2={sx(probe.xRight)}
                    y2={sy(probeTempK)}
                    stroke="#B45309"
                    strokeWidth="3"
                  />
                  <circle
                    cx={sx(probe.xLeft)}
                    cy={sy(probeTempK)}
                    r="4.5"
                    fill="#FFFFFF"
                    stroke="#B45309"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={sx(probe.xRight)}
                    cy={sy(probeTempK)}
                    r="4.5"
                    fill="#FFFFFF"
                    stroke="#B45309"
                    strokeWidth="2.2"
                  />
                </g>
              )}

              <circle
                cx={sx(state.compositionX)}
                cy={sy(probeTempK)}
                r="7"
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={sx(xv)}
                  y={SVG_H - PAD.bottom + 16}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={PAD.left + plotW / 2}
                y={SVG_H - 8}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Composition xB, yB
              </text>
              <text
                x={16}
                y={PAD.top + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${PAD.top + plotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                Temperature (K)
              </text>
            </svg>
          </DiagramFrame>

          {/* Rayleigh Differential Distillation */}
          <DiagramFrame
            title="Rayleigh Differential Distillation Residue Path"
            caption={`Initial feed x₀ = ${state.compositionX.toFixed(2)} · ${rayleigh.hitAzeotrope ? 'Approaches azeotrope barrier' : 'Depletes light component'}`}
            legend={[
              {label: 'Liquid residue x₁', color: '#1D4ED8', pattern: 'solid'},
              {label: 'Instantaneous vapor y₁', color: '#0F766E', pattern: 'dashed'},
              {label: 'Cumulative distillate ȳ', color: '#B45309', pattern: 'dotted'},
            ]}
          >
            <svg
              viewBox={`0 0 ${RAY_W} ${RAY_H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Rayleigh distillation composition trajectories versus boil-off fraction"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((yv) => (
                <g key={yv}>
                  <line
                    x1={RAY_PAD.left}
                    y1={ry(yv)}
                    x2={RAY_W - RAY_PAD.right}
                    y2={ry(yv)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={RAY_PAD.left - 8}
                    y={ry(yv) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {yv.toFixed(2)}
                  </text>
                </g>
              ))}

              <line
                x1={RAY_PAD.left}
                y1={RAY_PAD.top}
                x2={RAY_PAD.left}
                y2={RAY_H - RAY_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={RAY_PAD.left}
                y1={RAY_H - RAY_PAD.bottom}
                x2={RAY_W - RAY_PAD.right}
                y2={RAY_H - RAY_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />

              {diagram.azeotrope && (
                <line
                  x1={RAY_PAD.left}
                  y1={ry(diagram.azeotrope.x)}
                  x2={RAY_W - RAY_PAD.right}
                  y2={ry(diagram.azeotrope.x)}
                  stroke="#B91C1C"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              )}

              <path
                d={rLiqPath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.3"
              />
              <path
                d={rVapPath}
                fill="none"
                stroke="#0F766E"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <path
                d={rAvgPath}
                fill="none"
                stroke="#B45309"
                strokeWidth="2"
                strokeDasharray="2 3"
              />

              {/* Current boil-off scrubber */}
              <line
                x1={rx(rayleigh.current.boilOffFraction)}
                y1={RAY_PAD.top}
                x2={rx(rayleigh.current.boilOffFraction)}
                y2={RAY_H - RAY_PAD.bottom}
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={rx(rayleigh.current.boilOffFraction)}
                cy={ry(rayleigh.current.xLiquid)}
                r="4.5"
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />

              {[0, 0.25, 0.5, 0.75, 0.95].map((sv) => (
                <text
                  key={sv}
                  x={rx(sv)}
                  y={RAY_H - RAY_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {(sv * 100).toFixed(0)}%
                </text>
              ))}
              <text
                x={RAY_PAD.left + rPlotW / 2}
                y={RAY_H - 6}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Boil-off fraction 1 − L/L₀
              </text>
              <text
                x={16}
                y={RAY_PAD.top + rPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${RAY_PAD.top + rPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                Mole frac B
              </text>
            </svg>

            <div className="pt-3 mt-2 border-t border-[#F1F5F9] space-y-2.5">
              <SliderControl
                id="rayleigh-boil"
                label="Boil-off fraction"
                symbolLatex="1 - L/L_0"
                value={boilOff}
                min={0}
                max={0.9}
                step={0.02}
                precision={2}
                onChange={setBoilOff}
              />
              <dl className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                <div>
                  <dt className="font-sans text-[#64748B]">Residue x₁</dt>
                  <dd className="text-[#1D4ED8] font-medium">
                    {rayleigh.current.xLiquid.toFixed(3)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[#64748B]">Instant y₁</dt>
                  <dd className="text-[#0F766E] font-medium">
                    {rayleigh.current.yVapor.toFixed(3)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[#64748B]">Average ȳ</dt>
                  <dd className="text-[#B45309] font-medium">
                    {rayleigh.current.yDistillateAvg.toFixed(3)}
                  </dd>
                </div>
              </dl>
            </div>
          </DiagramFrame>
        </div>

        <aside className="xl:col-span-4 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              System Controls
            </h2>
            <SliderControl
              id="bin-pressure"
              label="Pressure"
              symbolLatex="P"
              value={state.pressureBar}
              min={0.2}
              max={6.0}
              step={0.1}
              unit="bar"
              precision={1}
              onChange={onChangePressure}
              hint="Shifts azeotrope"
            />
            <SliderControl
              id="bin-x0"
              label="Overall composition"
              symbolLatex="z_B"
              value={state.compositionX}
              min={0.02}
              max={0.98}
              step={0.01}
              precision={2}
              onChange={onChangeX}
            />
            <SliderControl
              id="bin-temp"
              label="Tie-line temperature"
              symbolLatex="T"
              value={probeTempK}
              min={Math.round(tMin)}
              max={Math.round(tMax)}
              step={1}
              unit="K"
              precision={0}
              onChange={(nextT) => {
                const frac = (nextT - tMin) / Math.max(1e-6, tMax - tMin);
                setProbeOffset(Math.max(0.02, Math.min(0.98, frac)));
              }}
            />
            <SliderControl
              id="bin-moles"
              label="Total moles"
              symbolLatex="n_{\text{total}}"
              value={totalMoles}
              min={0.5}
              max={10}
              step={0.5}
              unit="mol"
              precision={1}
              onChange={setTotalMoles}
            />

            <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs">
              <div className="font-medium text-[#0F172A]">{probe.description}</div>
              {probe.lever.inTwoPhase ? (
                <div className="space-y-1.5 font-mono tabular-nums text-[#334155]">
                  <div className="flex justify-between">
                    <span>Left phase (x = {probe.xLeft.toFixed(2)})</span>
                    <span className="text-[#1D4ED8] font-medium">
                      {(probe.lever.fLeft * totalMoles).toFixed(2)} mol
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Right phase (x = {probe.xRight.toFixed(2)})</span>
                    <span className="text-[#0F766E] font-medium">
                      {(probe.lever.fRight * totalMoles).toFixed(2)} mol
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-[#64748B]">Single phase ({totalMoles.toFixed(1)} mol)</div>
              )}

              {lowPDiagram.azeotrope && highPDiagram.azeotrope && (
                <div className="pt-2 border-t border-[#F1F5F9] text-[#475569] leading-relaxed">
                  Pressure-swing shift:{' '}
                  <MathFormula latex={`x_{\\text{az}} = ${lowPDiagram.azeotrope.x.toFixed(2)}`} />{' '}
                  (0.5 bar) →{' '}
                  <MathFormula latex={`${highPDiagram.azeotrope.x.toFixed(2)}`} />{' '}
                  (4.0 bar).
                </div>
              )}
            </div>
          </div>

          <DiagramFrame
            title="Equilibrium y–x Projection"
            caption="Azeotrope crosses diagonal y = x"
          >
            <svg
              viewBox={`0 0 ${XY_W} ${XY_H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Vapor composition y versus liquid composition x equilibrium curve"
            >
              <rect
                x={XY_PAD.left}
                y={XY_PAD.top}
                width={xyPlotW}
                height={xyPlotH}
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <line
                x1={xyp(0)}
                y1={xyy(0)}
                x2={xyp(1)}
                y2={xyy(1)}
                stroke="#94A3B8"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <path
                d={xyCurvePath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.2"
              />
              {diagram.azeotrope && (
                <circle
                  cx={xyp(diagram.azeotrope.x)}
                  cy={xyy(diagram.azeotrope.x)}
                  r="4.5"
                  fill="#B91C1C"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              )}
              <text
                x={XY_PAD.left + xyPlotW / 2}
                y={XY_H - 6}
                textAnchor="middle"
                className="fill-[#475569] text-[11px]"
              >
                Liquid xB
              </text>
              <text
                x={12}
                y={XY_PAD.top + xyPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 12 ${XY_PAD.top + xyPlotH / 2})`}
                className="fill-[#475569] text-[11px]"
              >
                Vapor yB
              </text>
            </svg>
          </DiagramFrame>
        </aside>
      </div>

      <McCabeThielePanel diagram={diagram} />

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
