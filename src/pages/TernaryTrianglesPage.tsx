import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {DiagramFrame} from '../components/DiagramFrame';
import {LemmaSection} from '../components/LemmaSection';
import {MathFormula} from '../components/MathFormula';
import {SliderControl} from '../components/SliderControl';
import {SolvedProblemsSection} from '../components/SolvedProblemsSection';
import {ICHO_SPEC} from '../data/ichoSpec';
import {SOLVED_PROBLEMS} from '../data/solvedProblems';
import {
  ALKEMADE_TRIANGLES,
  PLAIT_POINT,
  SQRT3_OVER_2,
  TRIANGLE_VERTICES,
  baryToCart,
  binodalBoundaryPoints,
  cartToBary,
  clampToSimplex,
  computePerpendicularFeet,
  evaluateTernaryTieLine,
  generateResidueField,
  generateTernaryTieLines,
  integrateResidueCurve,
  locateAlkemadeTriangle,
} from '../math/ternary';
import type {SharedThermoState, TernaryCoord, TernaryMode} from '../types/thermo';

interface TernaryTrianglesPageProps {
  state: SharedThermoState;
  onChangeMode: (mode: TernaryMode) => void;
  onChangeCoord: (coord: TernaryCoord) => void;
}

const T_MODES: {id: TernaryMode; label: string}[] = [
  {id: 'binodal_tielines', label: 'Binodal & Tie-Lines'},
  {id: 'alkemade_triangles', label: 'Alkemade Tie-Triangles'},
  {id: 'distillation_boundary', label: 'Distillation Boundary'},
];

const VIEW_W = 560;
const VIEW_H = 470;
const TRI_SCALE = 420;
const TRI_OX = (VIEW_W - TRI_SCALE) / 2;
const TRI_OY = 44;

function toSvg(pt: {x: number; y: number}): {x: number; y: number} {
  return {x: TRI_OX + pt.x * TRI_SCALE, y: TRI_OY + pt.y * TRI_SCALE};
}

function coordToSvg(c: TernaryCoord): {x: number; y: number} {
  return toSvg(baryToCart(c));
}

export function TernaryTrianglesPage({
  state,
  onChangeMode,
  onChangeCoord,
}: TernaryTrianglesPageProps) {
  const spec = ICHO_SPEC.ternary_triangles;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showEvapRay, setShowEvapRay] = useState(true);

  const coord = clampToSimplex(state.ternaryCoord);
  const ptSvg = coordToSvg(coord);
  const feet = computePerpendicularFeet(coord);

  const binodalPts = useMemo(() => binodalBoundaryPoints(72), []);
  const bgTieLines = useMemo(() => generateTernaryTieLines(), []);
  const activeTie = useMemo(() => evaluateTernaryTieLine(coord), [coord]);
  const alkemadeMatch = useMemo(() => locateAlkemadeTriangle(coord), [coord]);
  const residueField = useMemo(() => generateResidueField(), []);
  const activeResidueFwd = useMemo(
    () => integrateResidueCurve(coord, 1, 75, 0.09),
    [coord]
  );
  const activeResidueBack = useMemo(
    () => integrateResidueCurve(coord, -1, 55, 0.09),
    [coord]
  );

  // Evaporation ray from top solvent apex A (H2O) through z down to B-C edge (x_A = 0)
  const evapEdgeEnd: TernaryCoord = useMemo(() => {
    const soluteSum = coord.b + coord.c;
    if (soluteSum < 1e-6) return {a: 0, b: 0.5, c: 0.5};
    return {a: 0, b: coord.b / soluteSum, c: coord.c / soluteSum};
  }, [coord.b, coord.c]);

  const vA = toSvg(TRIANGLE_VERTICES.A);
  const vB = toSvg(TRIANGLE_VERTICES.B);
  const vC = toSvg(TRIANGLE_VERTICES.C);

  const updateFromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    onChangeCoord(
      clampToSimplex(
        cartToBary((vx - TRI_OX) / TRI_SCALE, (vy - TRI_OY) / TRI_SCALE)
      )
    );
  };

  const pathFromCoords = (coords: TernaryCoord[]) =>
    coords
      .map((c, i) => {
        const p = coordToSvg(c);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const binodalPath = pathFromCoords(binodalPts);
  const plaitSvg = coordToSvg(PLAIT_POINT);

  const setComponentFraction = (key: 'a' | 'b' | 'c', nextVal: number) => {
    const v = Math.max(0, Math.min(1, nextVal));
    const rem = 1 - v;
    const others = (['a', 'b', 'c'] as const).filter((k) => k !== key);
    const otherSum = coord[others[0]] + coord[others[1]];
    const updated: TernaryCoord = {...coord, [key]: v};
    if (otherSum > 1e-8) {
      updated[others[0]] = rem * (coord[others[0]] / otherSum);
      updated[others[1]] = rem * (coord[others[1]] / otherSum);
    } else {
      updated[others[0]] = rem / 2;
      updated[others[1]] = rem / 2;
    }
    onChangeCoord(clampToSimplex(updated));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#475569]">
          Chapter {spec.chapter}
          <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
          Three-Component Simplices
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
        aria-label="Ternary visualization mode"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg"
      >
        {T_MODES.map((opt) => {
          const active = state.ternaryMode === opt.id;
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
        <div className="xl:col-span-8">
          <DiagramFrame
            title="Equilateral Gibbs Composition Triangle"
            caption="Drag the dark marker directly inside the simplex"
            legend={[
              ...(state.ternaryMode === 'binodal_tielines'
                ? [
                    {label: 'Binodal', color: '#1D4ED8', pattern: 'solid' as const},
                    {label: 'Tie-line', color: '#B45309', pattern: 'solid' as const},
                    {label: 'Plait pt', color: '#B91C1C', pattern: 'dot' as const},
                  ]
                : state.ternaryMode === 'alkemade_triangles'
                  ? [
                      {label: 'Alkemade lines', color: '#B45309', pattern: 'solid' as const},
                      {label: 'Active tie-triangle', color: '#1D4ED8', pattern: 'solid' as const},
                    ]
                  : [
                      {label: 'Distillation boundary', color: '#B91C1C', pattern: 'dashed' as const},
                      {label: 'Active trajectory', color: '#1D4ED8', pattern: 'solid' as const},
                    ]),
              ...(showEvapRay
                ? [
                    {
                      label: 'Evaporation ray (const xB/xC)',
                      color: '#0F766E',
                      pattern: 'dashed' as const,
                    },
                  ]
                : []),
            ]}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="w-full h-auto touch-none cursor-crosshair select-none max-w-[580px] mx-auto block"
              role="img"
              aria-label="Interactive ternary Gibbs triangle with draggable composition point"
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragging) updateFromPointer(e);
              }}
              onPointerUp={() => setDragging(false)}
            >
              <polygon
                points={`${vA.x},${vA.y} ${vB.x},${vB.y} ${vC.x},${vC.y}`}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {[0.2, 0.4, 0.6, 0.8].map((t) => {
                const pA1 = coordToSvg({a: t, b: 1 - t, c: 0});
                const pA2 = coordToSvg({a: t, b: 0, c: 1 - t});
                const pB1 = coordToSvg({a: 1 - t, b: t, c: 0});
                const pB2 = coordToSvg({a: 0, b: t, c: 1 - t});
                const pC1 = coordToSvg({a: 1 - t, b: 0, c: t});
                const pC2 = coordToSvg({a: 0, b: 1 - t, c: t});
                return (
                  <g key={t} stroke="#E2E8F0" strokeWidth="0.9">
                    <line x1={pA1.x} y1={pA1.y} x2={pA2.x} y2={pA2.y} />
                    <line x1={pB1.x} y1={pB1.y} x2={pB2.x} y2={pB2.y} />
                    <line x1={pC1.x} y1={pC1.y} x2={pC2.x} y2={pC2.y} />
                  </g>
                );
              })}

              {state.ternaryMode === 'binodal_tielines' && (
                <g>
                  <path
                    d={`${binodalPath} Z`}
                    fill="#1D4ED8"
                    fillOpacity="0.06"
                  />
                  {bgTieLines.map((tl, idx) => {
                    const p1 = coordToSvg(tl.left);
                    const p2 = coordToSvg(tl.right);
                    return (
                      <line
                        key={idx}
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="#94A3B8"
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                      />
                    );
                  })}
                  <path
                    d={binodalPath}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx={plaitSvg.x}
                    cy={plaitSvg.y}
                    r="5.5"
                    fill="#B91C1C"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  {activeTie.inTwoPhase && (
                    <>
                      <line
                        x1={coordToSvg(activeTie.left).x}
                        y1={coordToSvg(activeTie.left).y}
                        x2={coordToSvg(activeTie.right).x}
                        y2={coordToSvg(activeTie.right).y}
                        stroke="#B45309"
                        strokeWidth="2.8"
                      />
                      <circle
                        cx={coordToSvg(activeTie.left).x}
                        cy={coordToSvg(activeTie.left).y}
                        r="4.5"
                        fill="#FFFFFF"
                        stroke="#B45309"
                        strokeWidth="2.2"
                      />
                      <circle
                        cx={coordToSvg(activeTie.right).x}
                        cy={coordToSvg(activeTie.right).y}
                        r="4.5"
                        fill="#FFFFFF"
                        stroke="#B45309"
                        strokeWidth="2.2"
                      />
                    </>
                  )}
                </g>
              )}

              {state.ternaryMode === 'alkemade_triangles' && (
                <g>
                  {ALKEMADE_TRIANGLES.map((tri) => {
                    const p1 = coordToSvg(tri.nodes[0].coord);
                    const p2 = coordToSvg(tri.nodes[1].coord);
                    const p3 = coordToSvg(tri.nodes[2].coord);
                    const isActive = tri.id === alkemadeMatch.triangle.id;
                    return (
                      <polygon
                        key={tri.id}
                        points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
                        fill={isActive ? '#1D4ED8' : 'transparent'}
                        fillOpacity={isActive ? 0.11 : 0}
                        stroke={isActive ? '#1D4ED8' : '#B45309'}
                        strokeWidth={isActive ? 2.4 : 1.5}
                      />
                    );
                  })}
                  {[
                    {c: {a: 0, b: 0.5, c: 0.5}, label: 'BC', dy: 20},
                    {c: {a: 0.36, b: 0.32, c: 0.32}, label: 'ABC', dy: -12},
                  ].map((node) => {
                    const np = coordToSvg(node.c);
                    return (
                      <g key={node.label}>
                        <circle
                          cx={np.x}
                          cy={np.y}
                          r="5"
                          fill="#B45309"
                          stroke="#FFFFFF"
                          strokeWidth="1.6"
                        />
                        <text
                          x={np.x}
                          y={np.y + node.dy}
                          textAnchor="middle"
                          className="fill-[#B45309] font-mono text-[11px] font-semibold"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}

              {state.ternaryMode === 'distillation_boundary' && (
                <g>
                  {residueField.curves.map((curve, idx) => (
                    <path
                      key={idx}
                      d={pathFromCoords(curve)}
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="1.2"
                    />
                  ))}
                  <path
                    d={pathFromCoords(residueField.boundary)}
                    fill="none"
                    stroke="#B91C1C"
                    strokeWidth="2.4"
                    strokeDasharray="6 4"
                  />
                  <path
                    d={pathFromCoords(activeResidueBack)}
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="2.6"
                    strokeDasharray="4 3"
                  />
                  <path
                    d={pathFromCoords(activeResidueFwd)}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx={coordToSvg(residueField.azeotropeBC).x}
                    cy={coordToSvg(residueField.azeotropeBC).y}
                    r="5.5"
                    fill="#B91C1C"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <text
                    x={coordToSvg(residueField.azeotropeBC).x}
                    y={coordToSvg(residueField.azeotropeBC).y + 20}
                    textAnchor="middle"
                    className="fill-[#B91C1C] font-mono text-[11px] font-medium"
                  >
                    M_BC (saddle)
                  </text>
                </g>
              )}

              {/* Isothermal evaporation ray from solvent apex A through z */}
              {showEvapRay && (
                <g>
                  <line
                    x1={vA.x}
                    y1={vA.y}
                    x2={coordToSvg(evapEdgeEnd).x}
                    y2={coordToSvg(evapEdgeEnd).y}
                    stroke="#0F766E"
                    strokeWidth="1.8"
                    strokeDasharray="5 4"
                  />
                  <circle
                    cx={coordToSvg(evapEdgeEnd).x}
                    cy={coordToSvg(evapEdgeEnd).y}
                    r="3.8"
                    fill="#0F766E"
                  />
                </g>
              )}

              <g
                stroke="#0F172A"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="2 3"
              >
                <line
                  x1={ptSvg.x}
                  y1={ptSvg.y}
                  x2={toSvg(feet.onBC).x}
                  y2={toSvg(feet.onBC).y}
                />
                <line
                  x1={ptSvg.x}
                  y1={ptSvg.y}
                  x2={toSvg(feet.onAC).x}
                  y2={toSvg(feet.onAC).y}
                />
                <line
                  x1={ptSvg.x}
                  y1={ptSvg.y}
                  x2={toSvg(feet.onAB).x}
                  y2={toSvg(feet.onAB).y}
                />
              </g>

              <circle
                cx={ptSvg.x}
                cy={ptSvg.y}
                r="7.5"
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />

              <text
                x={vA.x}
                y={vA.y - 16}
                textAnchor="middle"
                className="fill-[#0F172A] font-display text-sm font-semibold"
              >
                A (H₂O)
              </text>
              <text
                x={vB.x - 8}
                y={vB.y + 18}
                textAnchor="end"
                className="fill-[#0F172A] font-display text-sm font-semibold"
              >
                B
              </text>
              <text
                x={vC.x + 8}
                y={vC.y + 18}
                textAnchor="start"
                className="fill-[#0F172A] font-display text-sm font-semibold"
              >
                C
              </text>
              <text
                x={TRI_OX + TRI_SCALE / 2}
                y={TRI_OY + SQRT3_OVER_2 * TRI_SCALE + 38}
                textAnchor="middle"
                className="fill-[#64748B] text-[11px]"
              >
                ← xB · Solute Ratio {coord.c > 1e-4 ? (coord.b / coord.c).toFixed(2) : '∞'} · xC →
              </text>
            </svg>
          </DiagramFrame>
        </div>

        <aside className="xl:col-span-4 space-y-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <div className="space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Barycentric Feed <MathFormula latex="\mathbf{z}" />
            </h2>
            <SliderControl
              id="tern-a"
              label="Component A (H₂O)"
              symbolLatex="x_A"
              value={coord.a}
              min={0}
              max={1}
              step={0.01}
              precision={2}
              onChange={(v) => setComponentFraction('a', v)}
            />
            <SliderControl
              id="tern-b"
              label="Component B"
              symbolLatex="x_B"
              value={coord.b}
              min={0}
              max={1}
              step={0.01}
              precision={2}
              onChange={(v) => setComponentFraction('b', v)}
            />
            <SliderControl
              id="tern-c"
              label="Component C"
              symbolLatex="x_C"
              value={coord.c}
              min={0}
              max={1}
              step={0.01}
              precision={2}
              onChange={(v) => setComponentFraction('c', v)}
            />

            <label className="flex items-center gap-2.5 text-sm text-[#334155] pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showEvapRay}
                onChange={(e) => setShowEvapRay(e.target.checked)}
                className="w-4 h-4 accent-[#0F766E] rounded"
              />
              <span>Show evaporation ray from A (H₂O)</span>
            </label>
          </div>

          {state.ternaryMode === 'binodal_tielines' && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-xs">
              <div className="font-medium text-[#0F172A]">
                {activeTie.inTwoPhase
                  ? 'Two-phase liquid split (L₁ + L₂)'
                  : 'Single homogeneous liquid phase'}
              </div>
              {activeTie.inTwoPhase && (
                <div className="flex justify-between font-mono tabular-nums text-[#334155]">
                  <span>L₁: {(activeTie.fLeft * 100).toFixed(1)}%</span>
                  <span>L₂: {(activeTie.fRight * 100).toFixed(1)}%</span>
                </div>
              )}
            </div>
          )}

          {state.ternaryMode === 'alkemade_triangles' && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-xs">
              <div className="text-[#64748B]">Active tie-triangle</div>
              <div className="text-sm font-semibold text-[#1D4ED8]">
                {alkemadeMatch.triangle.label}
              </div>
              <div className="space-y-1.5 pt-1 font-mono tabular-nums">
                {alkemadeMatch.triangle.nodes.map((node, i) => (
                  <div key={node.id} className="flex justify-between">
                    <span>f({node.label})</span>
                    <span>{(alkemadeMatch.fractions[i] * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {state.ternaryMode === 'distillation_boundary' && (
            <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5 text-xs">
              <div className="text-[#64748B]">Predicted bottoms basin</div>
              <div className="text-sm font-semibold text-[#0F172A]">
                {activeResidueFwd[activeResidueFwd.length - 1].b >=
                activeResidueFwd[activeResidueFwd.length - 1].c
                  ? 'B-rich bottoms basin'
                  : 'C-rich bottoms basin'}
              </div>
            </div>
          )}
        </aside>
      </div>

      <LemmaSection lemmas={spec.lemmas} />
      <SolvedProblemsSection problems={SOLVED_PROBLEMS[spec.id]} />
    </div>
  );
}
