import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {DiagramFrame} from '../components/DiagramFrame';
import {LemmaSection} from '../components/LemmaSection';
import {MathFormula} from '../components/MathFormula';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {computeMargulesGibbsDuhem} from '../math/gibbsDuhem';
import {
  R_KJ,
  analyzeGibbsLandscape,
  generateMiscibilityDome,
  regularSolutionDG,
  regularSolutionG,
} from '../math/gibbsLandscape';
import type {SharedThermoState} from '../types/thermo';

interface GibbsConvexHullsPageProps {
  state: SharedThermoState;
  onChangeTemp: (t: number) => void;
  onChangeX: (x: number) => void;
  onChangeOmega: (omega: number) => void;
  onChangeAsymmetry: (asym: number) => void;
  onToggleSpinodal: (show: boolean) => void;
}

const G_WIDTH = 640;
const G_HEIGHT = 300;
const G_PAD = {top: 24, right: 44, bottom: 38, left: 56};

const D_WIDTH = 640;
const D_HEIGHT = 220;
const D_PAD = {top: 20, right: 44, bottom: 36, left: 56};

const GD_WIDTH = 640;
const GD_HEIGHT = 210;
const GD_PAD = {top: 18, right: 32, bottom: 36, left: 56};

const T_MIN = 220;
const T_MAX = 780;

export function GibbsConvexHullsPage({
  state,
  onChangeTemp,
  onChangeX,
  onChangeOmega,
  onChangeAsymmetry,
  onToggleSpinodal,
}: GibbsConvexHullsPageProps) {
  const spec = ICHO_SPEC.gibbs_convex_hulls;
  const gibbsSvgRef = useRef<SVGSVGElement | null>(null);
  const domeSvgRef = useRef<SVGSVGElement | null>(null);
  const [draggingTarget, setDraggingTarget] = useState<'x0' | 'dome' | null>(
    null
  );

  // Manual tangent ruler mode (IChO Lemma 1 draggable ruler endpoints)
  const [manualRuler, setManualRuler] = useState(false);
  const [rulerAlpha, setRulerAlpha] = useState(0.2);
  const [rulerBeta, setRulerBeta] = useState(0.76);

  // Gibbs-Duhem 2-parameter Margules sliders (IChO Lemma 3)
  const [a12, setA12] = useState(1.6);
  const [a21, setA21] = useState(0.7);

  const analysis = useMemo(
    () =>
      analyzeGibbsLandscape(
        state.temperatureK,
        state.omegaKJ,
        state.asymmetryKJ,
        state.compositionX,
        180
      ),
    [state.temperatureK, state.omegaKJ, state.asymmetryKJ, state.compositionX]
  );

  const dome = useMemo(
    () => generateMiscibilityDome(state.omegaKJ, T_MIN, T_MAX, 70),
    [state.omegaKJ]
  );

  const gd = useMemo(
    () => computeMargulesGibbsDuhem(a12, a21, 100),
    [a12, a21]
  );

  const omegaOverRT = state.omegaKJ / (R_KJ * state.temperatureK);

  // Manual tangent chemical potential mismatch residual
  const manualStats = useMemo(() => {
    const gA = regularSolutionG(
      rulerAlpha,
      state.temperatureK,
      state.omegaKJ,
      state.asymmetryKJ
    );
    const dgA = regularSolutionDG(
      rulerAlpha,
      state.temperatureK,
      state.omegaKJ,
      state.asymmetryKJ
    );
    const gB = regularSolutionG(
      rulerBeta,
      state.temperatureK,
      state.omegaKJ,
      state.asymmetryKJ
    );
    const dgB = regularSolutionDG(
      rulerBeta,
      state.temperatureK,
      state.omegaKJ,
      state.asymmetryKJ
    );
    const muA_alpha = gA - rulerAlpha * dgA;
    const muB_alpha = gA + (1 - rulerAlpha) * dgA;
    const muA_beta = gB - rulerBeta * dgB;
    const muB_beta = gB + (1 - rulerBeta) * dgB;
    return {
      gA,
      gB,
      muA_alpha,
      muB_alpha,
      muA_beta,
      muB_beta,
      errA: Math.abs(muA_alpha - muA_beta),
      errB: Math.abs(muB_alpha - muB_beta),
    };
  }, [
    rulerAlpha,
    rulerBeta,
    state.temperatureK,
    state.omegaKJ,
    state.asymmetryKJ,
  ]);

  const gPlotW = G_WIDTH - G_PAD.left - G_PAD.right;
  const gPlotH = G_HEIGHT - G_PAD.top - G_PAD.bottom;
  const [yMin, yMax] = analysis.yRange;

  const gx = (x: number) => G_PAD.left + x * gPlotW;
  const gy = (g: number) =>
    G_PAD.top + (1 - (g - yMin) / Math.max(1e-6, yMax - yMin)) * gPlotH;

  const dPlotW = D_WIDTH - D_PAD.left - D_PAD.right;
  const dPlotH = D_HEIGHT - D_PAD.top - D_PAD.bottom;
  const dx = (x: number) => D_PAD.left + x * dPlotW;
  const dy = (t: number) =>
    D_PAD.top + (1 - (t - T_MIN) / (T_MAX - T_MIN)) * dPlotH;

  const gdPlotW = GD_WIDTH - GD_PAD.left - GD_PAD.right;
  const gdPlotH = GD_HEIGHT - GD_PAD.top - GD_PAD.bottom;
  const [gdMin, gdMax] = gd.yRange;
  const gdx = (x: number) => GD_PAD.left + x * gdPlotW;
  const gdy = (v: number) =>
    GD_PAD.top + (1 - (v - gdMin) / Math.max(1e-6, gdMax - gdMin)) * gdPlotH;

  const gibbsPath = analysis.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${gx(s.x).toFixed(2)},${gy(s.g).toFixed(2)}`)
    .join(' ');

  const spinodalOverlayPath = useMemo(() => {
    if (!analysis.spinodal) return '';
    const [s1, s2] = analysis.spinodal;
    return analysis.samples
      .filter((s) => s.x >= s1 && s.x <= s2)
      .map((s, i) => `${i === 0 ? 'M' : 'L'}${gx(s.x).toFixed(2)},${gy(s.g).toFixed(2)}`)
      .join(' ');
  }, [analysis.samples, analysis.spinodal, yMin, yMax]);

  const binodalDomePath = useMemo(() => {
    if (dome.binodal.length === 0) return '';
    const left = dome.binodal.map((p) => `${dx(p.xLeft).toFixed(2)},${dy(p.tempK).toFixed(2)}`);
    const right = [...dome.binodal]
      .reverse()
      .map((p) => `${dx(p.xRight).toFixed(2)},${dy(p.tempK).toFixed(2)}`);
    return `M${[...left, ...right].join(' L')}`;
  }, [dome.binodal]);

  const spinodalDomePath = useMemo(() => {
    if (dome.spinodal.length === 0) return '';
    const left = dome.spinodal.map((p) => `${dx(p.xLeft).toFixed(2)},${dy(p.tempK).toFixed(2)}`);
    const right = [...dome.spinodal]
      .reverse()
      .map((p) => `${dx(p.xRight).toFixed(2)},${dy(p.tempK).toFixed(2)}`);
    return `M${[...left, ...right].join(' L')}`;
  }, [dome.spinodal]);

  // Gibbs-Duhem SVG paths
  const lnG1Path = gd.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${gdx(s.x1).toFixed(1)},${gdy(s.lnGamma1).toFixed(1)}`)
    .join(' ');
  const lnG2Path = gd.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${gdx(s.x1).toFixed(1)},${gdy(s.lnGamma2).toFixed(1)}`)
    .join(' ');
  const lnRatioAreaPath = [
    `M${gdx(0).toFixed(1)},${gdy(0).toFixed(1)}`,
    ...gd.samples.map((s) => `L${gdx(s.x1).toFixed(1)},${gdy(s.lnRatio).toFixed(1)}`),
    `L${gdx(1).toFixed(1)},${gdy(0).toFixed(1)} Z`,
  ].join(' ');

  const gAtX0 = regularSolutionG(
    state.compositionX,
    state.temperatureK,
    state.omegaKJ,
    state.asymmetryKJ
  );

  const updateXFromGibbsEvent = (e: PointerEvent<SVGSVGElement>) => {
    const svg = gibbsSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * G_WIDTH;
    onChangeX(Math.max(0.02, Math.min(0.98, (viewX - G_PAD.left) / gPlotW)));
  };

  const updateFromDomeEvent = (e: PointerEvent<SVGSVGElement>) => {
    const svg = domeSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * D_WIDTH;
    const viewY = ((e.clientY - rect.top) / rect.height) * D_HEIGHT;
    onChangeX(Math.max(0.02, Math.min(0.98, (viewX - D_PAD.left) / dPlotW)));
    onChangeTemp(
      Math.max(
        T_MIN,
        Math.min(
          T_MAX,
          T_MIN + (1 - (viewY - D_PAD.top) / dPlotH) * (T_MAX - T_MIN)
        )
      )
    );
  };

  const yTicks = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= 4; i++) arr.push(yMin + ((yMax - yMin) * i) / 4);
    return arr;
  }, [yMin, yMax]);

  const activeTangent = analysis.commonTangent ?? analysis.localTangent;

  const stabilityLabel =
    analysis.stabilityAtX0 === 'unstable'
      ? {
          text: 'Unstable (uphill diffusion, D_eff < 0)',
          glyph: '✖',
          tone: 'text-[#B91C1C]',
        }
      : analysis.stabilityAtX0 === 'metastable'
        ? {
            text: 'Metastable (nucleation barrier ΔG*)',
            glyph: '▲',
            tone: 'text-[#B45309]',
          }
        : {
            text: 'Globally stable (single phase)',
            glyph: '●',
            tone: 'text-[#0F766E]',
          };

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          IChO Equilibrium Foundations
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A]">
          {spec.title}
        </h1>
        <p className="text-[15px] sm:text-base text-[#334155] leading-relaxed">
          {spec.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* Primary Gibbs Curve */}
          <DiagramFrame
            title="Molar Gibbs Free Energy Gₘ(xB)"
            caption="Drag composition x₀ horizontally"
            legend={[
              {label: 'Gₘ(xB)', color: '#0F172A', pattern: 'solid'},
              {label: 'Common tangent', color: '#1D4ED8', pattern: 'dashed'},
              ...(manualRuler
                ? [
                    {
                      label: 'Manual ruler chord',
                      color: '#B45309',
                      pattern: 'solid' as const,
                    },
                  ]
                : []),
              ...(state.showSpinodal
                ? [
                    {
                      label: 'Spinodal (d²G/dx² < 0)',
                      color: '#B91C1C',
                      pattern: 'dotted' as const,
                    },
                  ]
                : []),
            ]}
          >
            <svg
              ref={gibbsSvgRef}
              viewBox={`0 0 ${G_WIDTH} ${G_HEIGHT}`}
              className="w-full h-auto touch-none cursor-crosshair select-none"
              role="img"
              aria-label="Interactive Gibbs free energy curve with common tangent and spinodal points"
              onPointerDown={(e) => {
                setDraggingTarget('x0');
                e.currentTarget.setPointerCapture(e.pointerId);
                updateXFromGibbsEvent(e);
              }}
              onPointerMove={(e) => {
                if (draggingTarget === 'x0') updateXFromGibbsEvent(e);
              }}
              onPointerUp={() => setDraggingTarget(null)}
            >
              {yTicks.map((tv) => (
                <g key={tv}>
                  <line
                    x1={G_PAD.left}
                    y1={gy(tv)}
                    x2={G_WIDTH - G_PAD.right}
                    y2={gy(tv)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={G_PAD.left - 8}
                    y={gy(tv) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {tv.toFixed(1)}
                  </text>
                </g>
              ))}

              <line
                x1={gx(0)}
                y1={G_PAD.top}
                x2={gx(0)}
                y2={G_HEIGHT - G_PAD.bottom}
                stroke="#CBD5E1"
                strokeWidth="1.2"
              />
              <line
                x1={gx(1)}
                y1={G_PAD.top}
                x2={gx(1)}
                y2={G_HEIGHT - G_PAD.bottom}
                stroke="#CBD5E1"
                strokeWidth="1.2"
              />
              <line
                x1={G_PAD.left}
                y1={G_HEIGHT - G_PAD.bottom}
                x2={G_WIDTH - G_PAD.right}
                y2={G_HEIGHT - G_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />

              {analysis.binodal && (
                <rect
                  x={gx(analysis.binodal[0])}
                  y={G_PAD.top}
                  width={gx(analysis.binodal[1]) - gx(analysis.binodal[0])}
                  height={gPlotH}
                  fill="#1D4ED8"
                  fillOpacity="0.045"
                />
              )}
              {state.showSpinodal && analysis.spinodal && (
                <rect
                  x={gx(analysis.spinodal[0])}
                  y={G_PAD.top}
                  width={gx(analysis.spinodal[1]) - gx(analysis.spinodal[0])}
                  height={gPlotH}
                  fill="#B91C1C"
                  fillOpacity="0.055"
                />
              )}

              <path
                d={gibbsPath}
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.4"
              />

              {state.showSpinodal && spinodalOverlayPath && (
                <path
                  d={spinodalOverlayPath}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth="3.2"
                  strokeDasharray="3 5"
                  strokeLinecap="round"
                />
              )}

              <line
                x1={gx(0)}
                y1={gy(activeTangent.muA)}
                x2={gx(1)}
                y2={gy(activeTangent.muB)}
                stroke="#1D4ED8"
                strokeWidth="2"
                strokeDasharray="6 4"
              />

              {analysis.commonTangent && (
                <line
                  x1={gx(analysis.commonTangent.x1)}
                  y1={gy(analysis.commonTangent.y1)}
                  x2={gx(analysis.commonTangent.x2)}
                  y2={gy(analysis.commonTangent.y2)}
                  stroke="#1D4ED8"
                  strokeWidth="2.6"
                />
              )}

              {/* Manual tangent ruler chord */}
              {manualRuler && (
                <g>
                  <line
                    x1={gx(rulerAlpha)}
                    y1={gy(manualStats.gA)}
                    x2={gx(rulerBeta)}
                    y2={gy(manualStats.gB)}
                    stroke="#B45309"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx={gx(rulerAlpha)}
                    cy={gy(manualStats.gA)}
                    r="5.5"
                    fill="#B45309"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={gx(rulerBeta)}
                    cy={gy(manualStats.gB)}
                    r="5.5"
                    fill="#B45309"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </g>
              )}

              <circle
                cx={gx(0)}
                cy={gy(activeTangent.muA)}
                r="4.5"
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <text
                x={gx(0) + 7}
                y={gy(activeTangent.muA) - 7}
                className="fill-[#1D4ED8] font-mono text-[11px] font-medium"
              >
                μA = {activeTangent.muA.toFixed(2)}
              </text>
              <circle
                cx={gx(1)}
                cy={gy(activeTangent.muB)}
                r="4.5"
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <text
                x={gx(1) - 7}
                y={gy(activeTangent.muB) - 7}
                textAnchor="end"
                className="fill-[#1D4ED8] font-mono text-[11px] font-medium"
              >
                μB = {activeTangent.muB.toFixed(2)}
              </text>

              {analysis.binodal && analysis.commonTangent && (
                <>
                  <circle
                    cx={gx(analysis.binodal[0])}
                    cy={gy(analysis.commonTangent.y1)}
                    r="5"
                    fill="#1D4ED8"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={gx(analysis.binodal[1])}
                    cy={gy(analysis.commonTangent.y2)}
                    r="5"
                    fill="#1D4ED8"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </>
              )}

              {state.showSpinodal &&
                analysis.spinodal &&
                analysis.spinodal.map((xs, idx) => {
                  const ys = regularSolutionG(
                    xs,
                    state.temperatureK,
                    state.omegaKJ,
                    state.asymmetryKJ
                  );
                  return (
                    <rect
                      key={idx}
                      x={gx(xs) - 4}
                      y={gy(ys) - 4}
                      width="8"
                      height="8"
                      transform={`rotate(45 ${gx(xs)} ${gy(ys)})`}
                      fill="#FFFFFF"
                      stroke="#B91C1C"
                      strokeWidth="2"
                    />
                  );
                })}

              <line
                x1={gx(state.compositionX)}
                y1={G_PAD.top}
                x2={gx(state.compositionX)}
                y2={G_HEIGHT - G_PAD.bottom}
                stroke="#0F766E"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {analysis.commonTangent && analysis.lever.inTwoPhase && (
                <line
                  x1={gx(state.compositionX)}
                  y1={gy(gAtX0)}
                  x2={gx(state.compositionX)}
                  y2={gy(
                    analysis.commonTangent.muA +
                      analysis.commonTangent.slope * state.compositionX
                  )}
                  stroke="#0F766E"
                  strokeWidth="3"
                />
              )}
              <circle
                cx={gx(state.compositionX)}
                cy={gy(gAtX0)}
                r="7"
                fill="#0F766E"
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={gx(xv)}
                  y={G_HEIGHT - G_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={G_PAD.left + gPlotW / 2}
                y={G_HEIGHT - 6}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Mole fraction xB
              </text>
              <text
                x={16}
                y={G_PAD.top + gPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${G_PAD.top + gPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                Gₘ (kJ/mol)
              </text>
            </svg>
          </DiagramFrame>

          {/* Coupled T-x Miscibility Dome */}
          <DiagramFrame
            title="Coupled T–x Miscibility Dome"
            caption="Drag vertically or horizontally to move (x₀, T)"
            legend={[
              {label: 'Binodal boundary', color: '#1D4ED8', pattern: 'solid'},
              ...(state.showSpinodal
                ? [
                    {
                      label: 'Spinodal curve',
                      color: '#B91C1C',
                      pattern: 'dashed' as const,
                    },
                  ]
                : []),
              {label: 'Tie-line at T', color: '#0F766E', pattern: 'solid'},
            ]}
          >
            <svg
              ref={domeSvgRef}
              viewBox={`0 0 ${D_WIDTH} ${D_HEIGHT}`}
              className="w-full h-auto touch-none cursor-crosshair select-none"
              role="img"
              aria-label="Interactive temperature versus composition miscibility dome showing binodal and spinodal curves"
              onPointerDown={(e) => {
                setDraggingTarget('dome');
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromDomeEvent(e);
              }}
              onPointerMove={(e) => {
                if (draggingTarget === 'dome') updateFromDomeEvent(e);
              }}
              onPointerUp={() => setDraggingTarget(null)}
            >
              {[250, 380, 510, 640, 770].map((tv) => (
                <g key={tv}>
                  <line
                    x1={D_PAD.left}
                    y1={dy(tv)}
                    x2={D_WIDTH - D_PAD.right}
                    y2={dy(tv)}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={D_PAD.left - 8}
                    y={dy(tv) + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                  >
                    {tv}
                  </text>
                </g>
              ))}

              <line
                x1={D_PAD.left}
                y1={D_PAD.top}
                x2={D_PAD.left}
                y2={D_HEIGHT - D_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={D_PAD.left}
                y1={D_HEIGHT - D_PAD.bottom}
                x2={D_WIDTH - D_PAD.right}
                y2={D_HEIGHT - D_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />

              {binodalDomePath && (
                <path
                  d={binodalDomePath}
                  fill="#1D4ED8"
                  fillOpacity="0.06"
                  stroke="#1D4ED8"
                  strokeWidth="2.2"
                />
              )}
              {state.showSpinodal && spinodalDomePath && (
                <path
                  d={spinodalDomePath}
                  fill="#B91C1C"
                  fillOpacity="0.07"
                  stroke="#B91C1C"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
              )}
              {dome.tc >= T_MIN && dome.tc <= T_MAX && (
                <g>
                  <circle
                    cx={dx(0.5)}
                    cy={dy(dome.tc)}
                    r="4.5"
                    fill="#0F172A"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text
                    x={dx(0.5) + 9}
                    y={dy(dome.tc) + 4}
                    className="fill-[#0F172A] font-mono text-[11px]"
                  >
                    Tc = {dome.tc.toFixed(0)} K
                  </text>
                </g>
              )}

              <line
                x1={D_PAD.left}
                y1={dy(state.temperatureK)}
                x2={D_WIDTH - D_PAD.right}
                y2={dy(state.temperatureK)}
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {analysis.binodal && (
                <line
                  x1={dx(analysis.binodal[0])}
                  y1={dy(state.temperatureK)}
                  x2={dx(analysis.binodal[1])}
                  y2={dy(state.temperatureK)}
                  stroke="#0F766E"
                  strokeWidth="2.4"
                />
              )}
              <circle
                cx={dx(state.compositionX)}
                cy={dy(state.temperatureK)}
                r="6.5"
                fill="#0F766E"
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={dx(xv)}
                  y={D_HEIGHT - D_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={D_PAD.left + dPlotW / 2}
                y={D_HEIGHT - 6}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Mole fraction xB
              </text>
              <text
                x={16}
                y={D_PAD.top + dPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${D_PAD.top + dPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                T (K)
              </text>
            </svg>
          </DiagramFrame>

          {/* Gibbs-Duhem Area Test (2-parameter Margules) */}
          <DiagramFrame
            title="Gibbs–Duhem & Redlich–Kister Integral Consistency Test"
            caption={`Signed area ∫ ln(γ₁/γ₂) dx₁ = ${gd.signedArea.toFixed(4)}`}
            legend={[
              {label: 'ln γ₁', color: '#1D4ED8', pattern: 'solid'},
              {label: 'ln γ₂', color: '#0F766E', pattern: 'dashed'},
              {label: 'ln(γ₁/γ₂) area', color: '#B45309', pattern: 'solid'},
            ]}
          >
            <svg
              viewBox={`0 0 ${GD_WIDTH} ${GD_HEIGHT}`}
              className="w-full h-auto"
              role="img"
              aria-label="Two-parameter Margules activity coefficient curves and Gibbs-Duhem signed area test"
            >
              <line
                x1={GD_PAD.left}
                y1={gdy(0)}
                x2={GD_WIDTH - GD_PAD.right}
                y2={gdy(0)}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <line
                x1={GD_PAD.left}
                y1={GD_PAD.top}
                x2={GD_PAD.left}
                y2={GD_HEIGHT - GD_PAD.bottom}
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <path
                d={lnRatioAreaPath}
                fill="#B45309"
                fillOpacity="0.14"
                stroke="none"
              />
              <path
                d={lnG1Path}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.2"
              />
              <path
                d={lnG2Path}
                fill="none"
                stroke="#0F766E"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              {[0, 0.25, 0.5, 0.75, 1].map((xv) => (
                <text
                  key={xv}
                  x={gdx(xv)}
                  y={GD_HEIGHT - GD_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[11px] tabular-nums"
                >
                  {xv.toFixed(2)}
                </text>
              ))}
              <text
                x={GD_PAD.left + gdPlotW / 2}
                y={GD_HEIGHT - 6}
                textAnchor="middle"
                className="fill-[#334155] text-xs font-medium"
              >
                Mole fraction x₁
              </text>
              <text
                x={16}
                y={GD_PAD.top + gdPlotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 16 ${GD_PAD.top + gdPlotH / 2})`}
                className="fill-[#334155] text-xs font-medium"
              >
                ln γ
              </text>
            </svg>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 mt-2 border-t border-[#F1F5F9]">
              <SliderControl
                id="gd-a12"
                label="Margules A₁₂"
                symbolLatex="A_{12}"
                value={a12}
                min={-2.5}
                max={3.0}
                step={0.1}
                precision={1}
                onChange={setA12}
              />
              <SliderControl
                id="gd-a21"
                label="Margules A₂₁"
                symbolLatex="A_{21}"
                value={a21}
                min={-2.5}
                max={3.0}
                step={0.1}
                precision={1}
                onChange={setA21}
              />
            </div>
          </DiagramFrame>
        </div>

        {/* Right: Controls & Readouts */}
        <aside className="xl:col-span-4 space-y-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-base font-semibold text-[#0F172A]">
                Shared Parameters
              </h2>
              <span className="font-mono tabular-nums text-xs text-[#1D4ED8] font-medium">
                Ω/RT = {omegaOverRT.toFixed(2)}
              </span>
            </div>
            <SliderControl
              id="gibbs-temp"
              label="Temperature"
              symbolLatex="T"
              value={state.temperatureK}
              min={T_MIN}
              max={T_MAX}
              step={2}
              unit="K"
              precision={0}
              onChange={onChangeTemp}
              hint={omegaOverRT > 2 ? 'Two-phase' : 'Convex'}
            />
            <SliderControl
              id="gibbs-x0"
              label="Composition"
              symbolLatex="x_0"
              value={state.compositionX}
              min={0.02}
              max={0.98}
              step={0.01}
              precision={2}
              onChange={onChangeX}
            />
            <SliderControl
              id="gibbs-omega"
              label="Interaction"
              symbolLatex="\Omega"
              value={state.omegaKJ}
              min={0}
              max={14}
              step={0.2}
              unit="kJ/mol"
              precision={1}
              onChange={onChangeOmega}
            />
            <SliderControl
              id="gibbs-asym"
              label="Pure tilt"
              symbolLatex="\Delta\mu^\circ"
              value={state.asymmetryKJ}
              min={-4}
              max={4}
              step={0.1}
              unit="kJ/mol"
              precision={1}
              onChange={onChangeAsymmetry}
            />
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2.5 text-sm text-[#334155] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={state.showSpinodal}
                  onChange={(e) => onToggleSpinodal(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8] rounded"
                />
                <span>Show spinodal region</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#334155] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={manualRuler}
                  onChange={(e) => setManualRuler(e.target.checked)}
                  className="w-4 h-4 accent-[#B45309] rounded"
                />
                <span>Manual tangent ruler (xα, xβ)</span>
              </label>
            </div>
          </div>

          {manualRuler && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
              <SliderControl
                id="ruler-alpha"
                label="Ruler xα"
                symbolLatex="x_\alpha"
                value={rulerAlpha}
                min={0.02}
                max={0.48}
                step={0.01}
                precision={2}
                onChange={setRulerAlpha}
              />
              <SliderControl
                id="ruler-beta"
                label="Ruler xβ"
                symbolLatex="x_\beta"
                value={rulerBeta}
                min={0.52}
                max={0.98}
                step={0.01}
                precision={2}
                onChange={setRulerBeta}
              />
              <dl className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums pt-1">
                <div>
                  <dt className="font-sans text-[#64748B]">|μAᵅ − μAᵝ|</dt>
                  <dd className="text-[#B45309] font-medium">
                    {manualStats.errA.toFixed(3)} kJ/mol
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[#64748B]">|μBᵅ − μBᵝ|</dt>
                  <dd className="text-[#B45309] font-medium">
                    {manualStats.errB.toFixed(3)} kJ/mol
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <div className="text-xs font-medium text-[#64748B]">
              Local stability at x₀ ={' '}
              <span className="font-mono tabular-nums">
                {state.compositionX.toFixed(2)}
              </span>
            </div>
            <p className={`text-sm font-semibold ${stabilityLabel.tone}`}>
              <span aria-hidden="true" className="mr-1.5">
                {stabilityLabel.glyph}
              </span>
              {stabilityLabel.text}
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs pt-1">
              <div>
                <dt className="text-[#64748B]">
                  Intercept <MathFormula latex="\mu_A" />
                </dt>
                <dd className="font-mono tabular-nums text-sm font-medium text-[#1D4ED8]">
                  {activeTangent.muA.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">
                  Intercept <MathFormula latex="\mu_B" />
                </dt>
                <dd className="font-mono tabular-nums text-sm font-medium text-[#1D4ED8]">
                  {activeTangent.muB.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Driving drop ΔG</dt>
                <dd className="font-mono tabular-nums text-sm font-medium text-[#0F172A]">
                  {analysis.drivingForceKJ.toFixed(3)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Binodal width</dt>
                <dd className="font-mono tabular-nums text-sm font-medium text-[#0F172A]">
                  {analysis.binodal
                    ? (analysis.binodal[1] - analysis.binodal[0]).toFixed(2)
                    : '0.00'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
