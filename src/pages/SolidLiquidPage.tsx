import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {CoolingCurvePanel} from '../components/CoolingCurvePanel';
import {DiagramFrame} from '../components/DiagramFrame';
import {LemmaSection} from '../components/LemmaSection';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {computeCoolingCurve} from '../math/coolingCurve';
import {
  computeSchroderVanLaar,
  computeTammannTriangle,
  evaluateTammannArrest,
} from '../math/schroderVanLaar';
import {
  buildSolidLiquidMap,
  computeSolidLiquidSnapshot,
  formatPhaseLabel,
  getSolidLiquidMetadata,
  type PhaseLabel,
} from '../math/solidLiquid';
import type {SharedThermoState, SolidLiquidMode} from '../types/thermo';

interface SolidLiquidPageProps {
  state: SharedThermoState;
  onChangeMode: (mode: SolidLiquidMode) => void;
  onChangeSolidTemp: (t: number) => void;
  onChangeX: (x: number) => void;
}

const SL_MODES: {id: SolidLiquidMode; label: string}[] = [
  {id: 'eutectic', label: 'Simple Eutectic'},
  {id: 'congruent', label: 'Congruent Compound'},
  {id: 'peritectic', label: 'Peritectic (Incongruent)'},
];

const MAP_W = 640;
const MAP_H = 290;
const MAP_PAD = {top: 22, right: 30, bottom: 36, left: 56};

const G_W = 640;
const G_H = 230;
const G_PAD = {top: 20, right: 30, bottom: 36, left: 56};

const TAM_W = 640;
const TAM_H = 180;
const TAM_PAD = {top: 18, right: 30, bottom: 34, left: 56};

function phaseColor(phase: PhaseLabel): string {
  switch (phase) {
    case 'L':
      return '#1D4ED8';
    case 'alpha':
      return '#0F766E';
    case 'beta':
      return '#475569';
    case 'gamma':
      return '#B45309';
  }
}

export function SolidLiquidPage({
  state,
  onChangeMode,
  onChangeSolidTemp,
  onChangeX,
}: SolidLiquidPageProps) {
  const spec = ICHO_SPEC.solid_liquid_topologies;
  const meta = useMemo(
    () => getSolidLiquidMetadata(state.solidLiquidMode),
    [state.solidLiquidMode]
  );

  const [compoundOffsetKJ, setCompoundOffsetKJ] = useState(0);
  const [showSchroder, setShowSchroder] = useState(false);
  const [dhFusA, setDhFusA] = useState(10.0);
  const [dhFusB, setDhFusB] = useState(12.0);

  const clampedTempK = Math.max(
    meta.tMinK,
    Math.min(meta.tMaxK, state.solidTempK)
  );

  const mapData = useMemo(
    () => buildSolidLiquidMap(state.solidLiquidMode, 56, compoundOffsetKJ),
    [state.solidLiquidMode, compoundOffsetKJ]
  );

  const snapshot = useMemo(
    () =>
      computeSolidLiquidSnapshot(
        state.solidLiquidMode,
        clampedTempK,
        state.compositionX,
        100,
        compoundOffsetKJ
      ),
    [state.solidLiquidMode, clampedTempK, state.compositionX, compoundOffsetKJ]
  );

  const schroder = useMemo(
    () => computeSchroderVanLaar(meta.tMeltA, dhFusA, meta.tMeltB, dhFusB, 50),
    [meta.tMeltA, meta.tMeltB, dhFusA, dhFusB]
  );

  const tammannBounds =
    state.solidLiquidMode === 'eutectic'
      ? {left: 0.08, apex: meta.xInvariant, right: 0.92}
      : state.solidLiquidMode === 'congruent'
        ? {left: 0.08, apex: 0.28, right: 0.5}
        : {left: 0.22, apex: 0.5, right: 0.92};

  const tammannPts = useMemo(
    () =>
      computeTammannTriangle(
        tammannBounds.left,
        tammannBounds.apex,
        tammannBounds.right,
        40
      ),
    [tammannBounds.left, tammannBounds.apex, tammannBounds.right]
  );

  const activeArrestSec = evaluateTammannArrest(
    state.compositionX,
    tammannBounds.left,
    tammannBounds.apex,
    tammannBounds.right,
    40
  );

  const coolingCurve = useMemo(
    () =>
      computeCoolingCurve(
        mapData.rows,
        state.compositionX,
        meta.tMinK,
        meta.tMaxK,
        meta.tInvariantK,
        tammannBounds.left,
        tammannBounds.apex,
        tammannBounds.right,
        40
      ),
    [
      mapData.rows,
      state.compositionX,
      meta.tMinK,
      meta.tMaxK,
      meta.tInvariantK,
      tammannBounds.left,
      tammannBounds.apex,
      tammannBounds.right,
    ]
  );

  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const mPlotW = MAP_W - MAP_PAD.left - MAP_PAD.right;
  const mPlotH = MAP_H - MAP_PAD.top - MAP_PAD.bottom;
  const mx = (x: number) => MAP_PAD.left + x * mPlotW;
  const my = (t: number) =>
    MAP_PAD.top + (1 - (t - meta.tMinK) / (meta.tMaxK - meta.tMinK)) * mPlotH;

  const gPlotW = G_W - G_PAD.left - G_PAD.right;
  const gPlotH = G_H - G_PAD.top - G_PAD.bottom;
  const [yMin, yMax] = snapshot.yRange;
  const gx = (x: number) => G_PAD.left + x * gPlotW;
  const gy = (g: number) =>
    G_PAD.top + (1 - (g - yMin) / Math.max(1e-6, yMax - yMin)) * gPlotH;

  const tPlotW = TAM_W - TAM_PAD.left - TAM_PAD.right;
  const tPlotH = TAM_H - TAM_PAD.top - TAM_PAD.bottom;
  const tx = (x: number) => TAM_PAD.left + x * tPlotW;
  const ty = (sec: number) => TAM_PAD.top + (1 - sec / 45) * tPlotH;

  const updateMapPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = mapSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const vy = ((e.clientY - rect.top) / rect.height) * MAP_H;
    onChangeX(Math.max(0.02, Math.min(0.98, (vx - MAP_PAD.left) / mPlotW)));
    onChangeSolidTemp(
      Math.max(
        meta.tMinK,
        Math.min(
          meta.tMaxK,
          meta.tMinK +
            (1 - (vy - MAP_PAD.top) / mPlotH) * (meta.tMaxK - meta.tMinK)
        )
      )
    );
  };

  const curveToPath = (pts: {x: number; g: number}[]) =>
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${gx(p.x).toFixed(2)},${gy(p.g).toFixed(2)}`)
      .join(' ');

  const hullPath = snapshot.hull
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${gx(p.x).toFixed(2)},${gy(p.y).toFixed(2)}`)
    .join(' ');

  const rowHeight = mPlotH / Math.max(1, mapData.rows.length - 1) + 1.2;

  const tTicks = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= 4; i++) {
      arr.push(meta.tMinK + ((meta.tMaxK - meta.tMinK) * i) / 4);
    }
    return arr;
  }, [meta.tMinK, meta.tMaxK]);

  const gTicks = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= 4; i++) arr.push(yMin + ((yMax - yMin) * i) / 4);
    return arr;
  }, [yMin, yMax]);

  const schroderPathA = schroder.branchA
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mx(p.xB).toFixed(1)},${my(Math.max(meta.tMinK, Math.min(meta.tMaxK, p.tempK))).toFixed(1)}`)
    .join(' ');
  const schroderPathB = schroder.branchB
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mx(p.xB).toFixed(1)},${my(Math.max(meta.tMinK, Math.min(meta.tMaxK, p.tempK))).toFixed(1)}`)
    .join(' ');

  const tammannPath = tammannPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${tx(p.xB).toFixed(1)},${ty(p.arrestSec).toFixed(1)}`)
    .join(' ');

  const activePhaseText =
    snapshot.phaseAtX0.kind === 'single'
      ? `Single phase: ${formatPhaseLabel(snapshot.phaseAtX0.phases[0])}`
      : `Two-phase tie-line: ${formatPhaseLabel(snapshot.phaseAtX0.phases[0])} + ${formatPhaseLabel(snapshot.phaseAtX0.phases[1])}`;

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          Multi-Phase Free Energy Envelopes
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
        aria-label="Solid-liquid topology"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg"
      >
        {SL_MODES.map((opt) => {
          const active = state.solidLiquidMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onChangeMode(opt.id);
                setCompoundOffsetKJ(0);
              }}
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
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-7">
              <DiagramFrame
                title="Convex-Hull T–x Phase Map"
                caption="Drag to slice competing Gibbs curves at any (x₀, T)"
            legend={[
              {label: 'Liquid (L)', color: '#1D4ED8', pattern: 'solid'},
              {label: 'α solid', color: '#0F766E', pattern: 'solid'},
              {label: 'β solid', color: '#475569', pattern: 'solid'},
              ...(state.solidLiquidMode !== 'eutectic'
                ? [
                    {
                      label: 'Compound AB',
                      color: '#B45309',
                      pattern: 'solid' as const,
                    },
                  ]
                : []),
              ...(showSchroder
                ? [
                    {
                      label: 'Schröder–van Laar ideal',
                      color: '#B91C1C',
                      pattern: 'dashed' as const,
                    },
                  ]
                : []),
            ]}
          >
            <svg
              ref={mapSvgRef}
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="w-full h-auto touch-none cursor-crosshair select-none"
              role="img"
              aria-label="Interactive solid-liquid phase diagram built from competing Gibbs convex hulls"
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateMapPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragging) updateMapPointer(e);
              }}
              onPointerUp={() => setDragging(false)}
            >
              {mapData.rows.map((row) => {
                const yTop = my(row.tempK) - rowHeight / 2;
                return (
                  <g key={row.tempK}>
                    {row.segments.map((seg, i) => {
                      const x1 = mx(seg.xStart);
                      const w = Math.max(0.8, mx(seg.xEnd) - x1);
                      const fill =
                        seg.kind === 'single'
                          ? phaseColor(seg.phases[0])
                          : '#E2E8F0';
                      const opacity = seg.kind === 'single' ? 0.22 : 0.72;
                      return (
                        <rect
                          key={i}
                          x={x1}
                          y={Math.max(MAP_PAD.top, yTop)}
                          width={w}
                          height={Math.min(
                            rowHeight,
                            MAP_H - MAP_PAD.bottom - Math.max(MAP_PAD.top, yTop)
                          )}
                          fill={fill}
                          fillOpacity={opacity}
                        />
                      );
                    })}
                  </g>
                );
              })}

              <line
                x1={MAP_PAD.left}
                y1={MAP_PAD.top}
                x2={MAP_PAD.left}
                y2={MAP_H - MAP_PAD.bottom}
                stroke="#64748B"
                strokeWidth="1.2"
              />
              <line
                x1={MAP_PAD.left}
                y1={MAP_H - MAP_PAD.bottom}
                x2={MAP_W - MAP_PAD.right}
                y2={MAP_H - MAP_PAD.bottom}
                stroke="#64748B"
                strokeWidth="1.2"
              />

              {state.solidLiquidMode !== 'eutectic' && (
                <line
                  x1={mx(0.5)}
                  y1={MAP_PAD.top}
                  x2={mx(0.5)}
                  y2={MAP_H - MAP_PAD.bottom}
                  stroke="#B45309"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />
              )}

              {/* Ideal Schroder-van Laar Liquidus overlay */}
              {showSchroder && (
                <g>
                  <path
                    d={schroderPathA}
                    fill="none"
                    stroke="#B91C1C"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={schroderPathB}
                    fill="none"
                    stroke="#B91C1C"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                </g>
              )}

              <line
                x1={MAP_PAD.left}
                y1={my(clampedTempK)}
                x2={MAP_W - MAP_PAD.right}
                y2={my(clampedTempK)}
                stroke="#0F172A"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />

              {snapshot.phaseAtX0.kind === 'two' && (
                <line
                  x1={mx(snapshot.phaseAtX0.xStart)}
                  y1={my(clampedTempK)}
                  x2={mx(snapshot.phaseAtX0.xEnd)}
                  y2={my(clampedTempK)}
                  stroke="#B91C1C"
                  strokeWidth="3"
                />
              )}

              <circle
                cx={mx(state.compositionX)}
                cy={my(clampedTempK)}
                r="6.5"
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {tTicks.map((tv) => (
                <text
                  key={tv}
                  x={MAP_PAD.left - 8}
                  y={my(tv) + 4}
                  textAnchor="end"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {tv.toFixed(0)}
                </text>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={mx(xv)}
                  y={MAP_H - MAP_PAD.bottom + 16}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={MAP_PAD.left + mPlotW / 2}
                y={MAP_H - 6}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Composition xB
              </text>
              <text
                x={16}
                y={MAP_PAD.top + mPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${MAP_PAD.top + mPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                T (K)
              </text>
            </svg>
              </DiagramFrame>
            </div>
            <div className="md:col-span-5">
              <CoolingCurvePanel
                curve={coolingCurve}
                xB={state.compositionX}
                tMinK={meta.tMinK}
                tMaxK={meta.tMaxK}
                activeTempK={clampedTempK}
              />
            </div>
          </div>

          <DiagramFrame
            title={`Tammann Thermal-Arrest Triangle`}
            caption={`Plateau time at x₀ = ${state.compositionX.toFixed(2)} is ${activeArrestSec.toFixed(1)} s`}
          >
            <svg
              viewBox={`0 0 ${TAM_W} ${TAM_H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Tammann thermal arrest duration triangle versus composition"
            >
              {[0, 20, 40].map((sec) => (
                <g key={sec}>
                  <line
                    x1={TAM_PAD.left}
                    y1={ty(sec)}
                    x2={TAM_W - TAM_PAD.right}
                    y2={ty(sec)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={TAM_PAD.left - 8}
                    y={ty(sec) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {sec}
                  </text>
                </g>
              ))}
              <line
                x1={TAM_PAD.left}
                y1={TAM_PAD.top}
                x2={TAM_PAD.left}
                y2={TAM_H - TAM_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={TAM_PAD.left}
                y1={TAM_H - TAM_PAD.bottom}
                x2={TAM_W - TAM_PAD.right}
                y2={TAM_H - TAM_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />

              <path
                d={`${tammannPath} L${tx(1)},${ty(0)} Z`}
                fill="#B45309"
                fillOpacity="0.12"
                stroke="none"
              />
              <path
                d={tammannPath}
                fill="none"
                stroke="#B45309"
                strokeWidth="2.2"
              />

              <line
                x1={tx(state.compositionX)}
                y1={TAM_PAD.top}
                x2={tx(state.compositionX)}
                y2={TAM_H - TAM_PAD.bottom}
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={tx(state.compositionX)}
                cy={ty(activeArrestSec)}
                r="5"
                fill="#B45309"
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />

              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={tx(xv)}
                  y={TAM_H - TAM_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={TAM_PAD.left + tPlotW / 2}
                y={TAM_H - 5}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Composition xB
              </text>
              <text
                x={16}
                y={TAM_PAD.top + tPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${TAM_PAD.top + tPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                t_arrest (s)
              </text>
            </svg>
          </DiagramFrame>

          <DiagramFrame
            title={`Competing Gibbs Curves & Lower Hull at T = ${clampedTempK.toFixed(0)} K`}
            legend={[
              {label: 'G_L', color: '#1D4ED8', pattern: 'solid'},
              {label: 'G_α', color: '#0F766E', pattern: 'solid'},
              {label: 'G_β', color: '#475569', pattern: 'solid'},
              ...(state.solidLiquidMode !== 'eutectic'
                ? [{label: 'G_AB', color: '#B45309', pattern: 'solid' as const}]
                : []),
              {label: 'Convex hull', color: '#B91C1C', pattern: 'dashed'},
            ]}
          >
            <svg
              viewBox={`0 0 ${G_W} ${G_H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Competing Gibbs free energy curves with lower convex hull"
            >
              {gTicks.map((tv) => (
                <text
                  key={tv}
                  x={G_PAD.left - 8}
                  y={gy(tv) + 4}
                  textAnchor="end"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {tv.toFixed(1)}
                </text>
              ))}
              <line
                x1={G_PAD.left}
                y1={G_PAD.top}
                x2={G_PAD.left}
                y2={G_H - G_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={G_PAD.left}
                y1={G_H - G_PAD.bottom}
                x2={G_W - G_PAD.right}
                y2={G_H - G_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <defs>
                <clipPath id="sl-gibbs-clip">
                  <rect
                    x={G_PAD.left}
                    y={G_PAD.top}
                    width={gPlotW}
                    height={gPlotH}
                  />
                </clipPath>
              </defs>
              <g clipPath="url(#sl-gibbs-clip)">
                <path
                  d={curveToPath(snapshot.liquid)}
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="2.2"
                />
                <path
                  d={curveToPath(snapshot.alpha)}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2"
                />
                <path
                  d={curveToPath(snapshot.beta)}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2"
                />
                {snapshot.gamma.length > 0 && (
                  <path
                    d={curveToPath(snapshot.gamma)}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="2.2"
                  />
                )}
                <path
                  d={hullPath}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
              </g>
              <line
                x1={gx(state.compositionX)}
                y1={G_PAD.top}
                x2={gx(state.compositionX)}
                y2={G_H - G_PAD.bottom}
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={gx(xv)}
                  y={G_H - G_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={G_PAD.left + gPlotW / 2}
                y={G_H - 5}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Composition xB
              </text>
            </svg>
          </DiagramFrame>
        </div>

        <aside className="xl:col-span-4 space-y-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Isotherm & Model Controls
          </h2>
          <SliderControl
            id="sl-temp"
            label="Temperature"
            symbolLatex="T"
            value={clampedTempK}
            min={meta.tMinK}
            max={meta.tMaxK}
            step={4}
            unit="K"
            precision={0}
            onChange={onChangeSolidTemp}
          />
          <SliderControl
            id="sl-x0"
            label="Overall composition"
            symbolLatex="x_0"
            value={state.compositionX}
            min={0.02}
            max={0.98}
            step={0.01}
            precision={2}
            onChange={onChangeX}
          />

          {state.solidLiquidMode !== 'eutectic' && (
            <SliderControl
              id="sl-compound-g"
              label="Compound ΔG shift"
              symbolLatex="\Delta_f G_{AB}"
              value={compoundOffsetKJ}
              min={-2.5}
              max={6.0}
              step={0.25}
              unit="kJ/mol"
              precision={2}
              onChange={setCompoundOffsetKJ}
              hint="Raise to destabilize"
            />
          )}

          <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-[#334155] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showSchroder}
                onChange={(e) => setShowSchroder(e.target.checked)}
                className="w-4 h-4 accent-[#B91C1C] rounded"
              />
              <span>Overlay Schröder–van Laar liquidus</span>
            </label>
            {showSchroder && (
              <div className="space-y-3">
                <SliderControl
                  id="sl-dha"
                  label="Fusion enthalpy A"
                  symbolLatex="\Delta_{\text{fus}} H_A"
                  value={dhFusA}
                  min={4}
                  max={28}
                  step={0.5}
                  unit="kJ/mol"
                  precision={1}
                  onChange={setDhFusA}
                />
                <SliderControl
                  id="sl-dhb"
                  label="Fusion enthalpy B"
                  symbolLatex="\Delta_{\text{fus}} H_B"
                  value={dhFusB}
                  min={4}
                  max={28}
                  step={0.5}
                  unit="kJ/mol"
                  precision={1}
                  onChange={setDhFusB}
                />
                <p className="text-xs font-mono tabular-nums text-[#B91C1C]">
                  Ideal eutectic: xE = {schroder.eutecticX.toFixed(2)}, TE ={' '}
                  {schroder.eutecticT.toFixed(0)} K
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
            <div className="text-xs font-medium text-[#64748B]">
              Equilibrium state
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">
              {activePhaseText}
            </p>
            <p className="text-xs text-[#475569]">{meta.invariantLabel}</p>
          </div>
        </aside>
      </div>

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
