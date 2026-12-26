import {useMemo, useState} from 'react';
import {DiagramFrame} from './DiagramFrame';
import {MathFormula} from './MathFormula';
import {SliderControl} from './SliderControl';
import type {BinaryPhaseDiagram} from '../math/binaryVle';
import {
  computeFenskeMinPlates,
  computeMcCabeThiele,
} from '../math/distillationPlates';

interface McCabeThielePanelProps {
  diagram: BinaryPhaseDiagram;
}

const MT_W = 460;
const MT_H = 300;
const MT_PAD = {top: 20, right: 24, bottom: 38, left: 52};

function interpolateEquilibrium(
  pts: {xA: number; yA: number}[],
  xQuery: number
): number {
  if (pts.length === 0) return xQuery;
  if (xQuery <= pts[0].xA) return pts[0].yA;
  if (xQuery >= pts[pts.length - 1].xA) return pts[pts.length - 1].yA;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (xQuery >= a.xA && xQuery <= b.xA) {
      const span = Math.max(1e-9, b.xA - a.xA);
      const t = (xQuery - a.xA) / span;
      return a.yA + t * (b.yA - a.yA);
    }
  }
  return xQuery;
}

export function McCabeThielePanel({diagram}: McCabeThielePanelProps) {
  const [xBottom, setXBottom] = useState(0.15);
  const [xDistillate, setXDistillate] = useState(0.85);
  const [totalReflux, setTotalReflux] = useState(true);
  const [refluxRatio, setRefluxRatio] = useState(3.0);

  // Convert from (x_B, y_B) to the more volatile component A: x_A = 1 - x_B
  const lightCurve = useMemo(() => {
    return diagram.bubbleCurve
      .map((p) => ({xA: 1 - p.x, yA: 1 - p.y}))
      .sort((a, b) => a.xA - b.xA);
  }, [diagram.bubbleCurve]);

  const effectiveR = totalReflux ? Infinity : refluxRatio;
  const safeDistillate = Math.max(xBottom + 0.05, xDistillate);

  const mcCabe = useMemo(
    () =>
      computeMcCabeThiele(
        xBottom,
        safeDistillate,
        (x) => interpolateEquilibrium(lightCurve, x),
        effectiveR,
        16
      ),
    [xBottom, safeDistillate, lightCurve, effectiveR]
  );

  // Effective average relative volatility for Fenske comparison in ideal/zeotropic mode
  const alphaMid = useMemo(() => {
    const xm = Math.min(0.9, Math.max(0.1, 0.5 * (xBottom + safeDistillate)));
    const ym = interpolateEquilibrium(lightCurve, xm);
    if (ym <= 0.001 || ym >= 0.999) return 1;
    return (ym / (1 - ym)) / (xm / (1 - xm));
  }, [lightCurve, xBottom, safeDistillate]);

  const fenskeNmin = useMemo(() => {
    if (diagram.azeotrope || diagram.heteroLine) return null;
    const n = computeFenskeMinPlates(xBottom, safeDistillate, alphaMid);
    return Number.isFinite(n) ? n : null;
  }, [diagram.azeotrope, diagram.heteroLine, xBottom, safeDistillate, alphaMid]);

  const plotW = MT_W - MT_PAD.left - MT_PAD.right;
  const plotH = MT_H - MT_PAD.top - MT_PAD.bottom;
  const px = (x: number) => MT_PAD.left + x * plotW;
  const py = (y: number) => MT_PAD.top + (1 - y) * plotH;

  const eqPath = lightCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.xA).toFixed(1)},${py(p.yA).toFixed(1)}`)
    .join(' ');

  const opYAtBottom = totalReflux
    ? xBottom
    : (refluxRatio / (refluxRatio + 1)) * xBottom +
      safeDistillate / (refluxRatio + 1);

  const azeoXA = diagram.azeotrope ? 1 - diagram.azeotrope.x : null;

  return (
    <DiagramFrame
      title="Fractional Distillation: McCabe–Thiele Theoretical Plates"
      caption={`Light component A · ${totalReflux ? 'Total reflux (R = ∞)' : `Finite reflux R = ${refluxRatio.toFixed(1)}`}`}
      legend={[
        {label: 'Equilibrium y_A(x_A)', color: '#1D4ED8', pattern: 'solid'},
        {label: 'Operating line', color: '#475569', pattern: 'dashed'},
        {label: 'Stage staircase', color: '#B45309', pattern: 'solid'},
        ...(azeoXA !== null
          ? [{label: 'Azeotrope pinch', color: '#B91C1C', pattern: 'dot' as const}]
          : []),
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <svg
            viewBox={`0 0 ${MT_W} ${MT_H}`}
            className="w-full h-auto"
            role="img"
            aria-label="McCabe-Thiele staircase diagram counting theoretical distillation plates"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line
                  x1={MT_PAD.left}
                  y1={py(v)}
                  x2={MT_W - MT_PAD.right}
                  y2={py(v)}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <line
                  x1={px(v)}
                  y1={MT_PAD.top}
                  x2={px(v)}
                  y2={MT_H - MT_PAD.bottom}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <text
                  x={px(v)}
                  y={MT_H - MT_PAD.bottom + 15}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[10px] tabular-nums"
                >
                  {v.toFixed(2)}
                </text>
                <text
                  x={MT_PAD.left - 8}
                  y={py(v) + 3.5}
                  textAnchor="end"
                  className="fill-[#64748B] font-mono text-[10px] tabular-nums"
                >
                  {v.toFixed(2)}
                </text>
              </g>
            ))}

            <rect
              x={MT_PAD.left}
              y={MT_PAD.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />

            {/* Diagonal y = x */}
            <line
              x1={px(0)}
              y1={py(0)}
              x2={px(1)}
              y2={py(1)}
              stroke="#CBD5E1"
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />

            {/* Finite reflux rectifying operating line */}
            {!totalReflux && (
              <line
                x1={px(xBottom)}
                y1={py(opYAtBottom)}
                x2={px(safeDistillate)}
                y2={py(safeDistillate)}
                stroke="#475569"
                strokeWidth="1.7"
                strokeDasharray="5 3"
              />
            )}

            {/* Equilibrium curve */}
            <path d={eqPath} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />

            {/* Theoretical plate staircase */}
            {mcCabe.segments.map((seg, idx) => (
              <line
                key={idx}
                x1={px(seg.x1)}
                y1={py(seg.y1)}
                x2={px(seg.x2)}
                y2={py(seg.y2)}
                stroke="#B45309"
                strokeWidth="1.9"
              />
            ))}

            {/* Target markers */}
            <circle
              cx={px(xBottom)}
              cy={py(xBottom)}
              r="4"
              fill="#0F766E"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            <circle
              cx={px(safeDistillate)}
              cy={py(safeDistillate)}
              r="4"
              fill="#1D4ED8"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />

            {azeoXA !== null && (
              <circle
                cx={px(azeoXA)}
                cy={py(azeoXA)}
                r="5"
                fill="#B91C1C"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
            )}

            <text
              x={MT_PAD.left + plotW / 2}
              y={MT_H - 7}
              textAnchor="middle"
              className="fill-[#334155] text-xs font-medium"
            >
              Liquid mole fraction x_A (more volatile)
            </text>
            <text
              x={14}
              y={MT_PAD.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 14 ${MT_PAD.top + plotH / 2})`}
              className="fill-[#334155] text-xs font-medium"
            >
              Vapor mole fraction y_A
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <SliderControl
            id="mt-xb"
            label="Bottoms purity"
            symbolLatex="x_{B,A}"
            value={xBottom}
            min={0.05}
            max={0.65}
            step={0.02}
            precision={2}
            onChange={(val) => {
              setXBottom(val);
              if (xDistillate < val + 0.05) {
                setXDistillate(Math.min(0.95, val + 0.1));
              }
            }}
          />
          <SliderControl
            id="mt-xd"
            label="Distillate target"
            symbolLatex="x_{D,A}"
            value={safeDistillate}
            min={0.25}
            max={0.95}
            step={0.02}
            precision={2}
            onChange={(val) => setXDistillate(Math.max(xBottom + 0.05, val))}
          />

          <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={totalReflux}
              onChange={(e) => setTotalReflux(e.target.checked)}
              className="w-4 h-4 accent-[#1D4ED8] rounded"
            />
            <span>
              Total reflux (<MathFormula latex="R = \infty" />, diagonal{' '}
              <MathFormula latex="y = x" />)
            </span>
          </label>

          {!totalReflux && (
            <SliderControl
              id="mt-r"
              label="Reflux ratio"
              symbolLatex="R = L/D"
              value={refluxRatio}
              min={0.6}
              max={8.0}
              step={0.2}
              precision={1}
              onChange={setRefluxRatio}
            />
          )}

          <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0] text-xs font-mono tabular-nums">
            <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
              <dt className="font-sans text-[#64748B]">Stepped stages</dt>
              <dd className="text-base font-bold text-[#B45309] mt-0.5">
                {mcCabe.theoreticalStages.toFixed(2)}
              </dd>
            </div>
            <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
              <dt className="font-sans text-[#64748B]">Whole stages</dt>
              <dd className="text-base font-bold text-[#0F172A] mt-0.5">
                {mcCabe.reachedTarget ? mcCabe.wholeStages : 'Pinch'}
              </dd>
            </div>
            {fenskeNmin !== null && (
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0] col-span-2 flex items-baseline justify-between">
                <dt className="font-sans text-[#64748B]">
                  Fenske <MathFormula latex="N_{\min}" /> (α ≈ {alphaMid.toFixed(2)})
                </dt>
                <dd className="text-sm font-semibold text-[#1D4ED8]">
                  {fenskeNmin.toFixed(2)}
                </dd>
              </div>
            )}
          </dl>

          {!mcCabe.reachedTarget && (
            <p className="text-xs text-[#B91C1C] leading-relaxed">
              {mcCabe.pinchReason === 'azeotrope'
                ? 'Azeotrope / inverted volatility pinch: vapor cannot enrich past y_A = x_A.'
                : mcCabe.pinchReason === 'operating_line'
                  ? 'Reflux pinch: operating line meets the equilibrium curve before reaching x_D. Increase R.'
                  : 'Exceeds 16 theoretical stages; raise pressure/volatility or lower x_D.'}
            </p>
          )}
        </div>
      </div>
    </DiagramFrame>
  );
}
