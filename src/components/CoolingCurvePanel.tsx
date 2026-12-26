import {DiagramFrame} from './DiagramFrame';
import type {CoolingCurveResult} from '../math/coolingCurve';

interface CoolingCurvePanelProps {
  curve: CoolingCurveResult;
  xB: number;
  tMinK: number;
  tMaxK: number;
  activeTempK: number;
}

const CC_W = 360;
const CC_H = 290;
const CC_PAD = {top: 22, right: 20, bottom: 36, left: 48};

export function CoolingCurvePanel({
  curve,
  xB,
  tMinK,
  tMaxK,
  activeTempK,
}: CoolingCurvePanelProps) {
  const maxTime = Math.max(
    10,
    curve.points[curve.points.length - 1]?.timeSec ?? 40
  );
  const plotW = CC_W - CC_PAD.left - CC_PAD.right;
  const plotH = CC_H - CC_PAD.top - CC_PAD.bottom;
  const tx = (t: number) => CC_PAD.left + (t / maxTime) * plotW;
  const ty = (T: number) =>
    CC_PAD.top + (1 - (T - tMinK) / Math.max(1e-6, tMaxK - tMinK)) * plotH;

  const linePath = curve.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${tx(p.timeSec).toFixed(1)},${ty(p.tempK).toFixed(1)}`)
    .join(' ');

  const arrestPts = curve.points.filter((p) => p.stage === 'arrest');
  const primaryStart = curve.points.find((p) => p.stage === 'primary');
  const tTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => tMinK + (tMaxK - tMinK) * f);

  return (
    <DiagramFrame
      title={`Cooling Curve T(t) at xB = ${xB.toFixed(2)}`}
      caption={
        curve.arrestDurationSec > 0.5
          ? `Arrest: ${curve.arrestDurationSec.toFixed(1)} s at ${curve.tInvariantK.toFixed(0)} K`
          : 'No invariant arrest at this xB'
      }
      legend={[
        {label: 'T(t) path', color: '#1D4ED8', pattern: 'solid'},
        {label: 'Invariant plateau', color: '#B45309', pattern: 'solid'},
      ]}
    >
      <svg
        viewBox={`0 0 ${CC_W} ${CC_H}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Cooling curve temperature versus time at composition xB equals ${xB.toFixed(2)}`}
      >
        {tTicks.map((tv) => (
          <g key={tv}>
            <line
              x1={CC_PAD.left}
              y1={ty(tv)}
              x2={CC_W - CC_PAD.right}
              y2={ty(tv)}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
            <text
              x={CC_PAD.left - 7}
              y={ty(tv) + 4}
              textAnchor="end"
              className="fill-[#64748B] font-mono text-[10px] tabular-nums"
            >
              {tv.toFixed(0)}
            </text>
          </g>
        ))}

        <line
          x1={CC_PAD.left}
          y1={CC_PAD.top}
          x2={CC_PAD.left}
          y2={CC_H - CC_PAD.bottom}
          stroke="#64748B"
          strokeWidth="1.2"
        />
        <line
          x1={CC_PAD.left}
          y1={CC_H - CC_PAD.bottom}
          x2={CC_W - CC_PAD.right}
          y2={CC_H - CC_PAD.bottom}
          stroke="#64748B"
          strokeWidth="1.2"
        />

        {/* Shared isotherm guide matching T-x phase diagram */}
        <line
          x1={CC_PAD.left}
          y1={ty(activeTempK)}
          x2={CC_W - CC_PAD.right}
          y2={ty(activeTempK)}
          stroke="#0F172A"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        <path d={linePath} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />

        {/* Highlight primary crystallization break */}
        {curve.tLiquidusK !== null && primaryStart && (
          <g>
            <circle
              cx={tx(primaryStart.timeSec)}
              cy={ty(curve.tLiquidusK)}
              r="3.8"
              fill="#0F766E"
              stroke="#FFFFFF"
              strokeWidth="1.3"
            />
            <text
              x={Math.min(CC_W - CC_PAD.right - 4, tx(primaryStart.timeSec) + 6)}
              y={Math.max(CC_PAD.top + 10, ty(curve.tLiquidusK) - 6)}
              className="fill-[#0F766E] text-[9px] font-medium"
            >
              {curve.primaryLabel} ({curve.tLiquidusK.toFixed(0)} K)
            </text>
          </g>
        )}

        {/* Highlight flat isothermal arrest plateau */}
        {arrestPts.length > 0 && curve.arrestDurationSec > 0.5 && (
          <g>
            <line
              x1={tx(arrestPts[0].timeSec - curve.arrestDurationSec)}
              y1={ty(curve.tInvariantK)}
              x2={tx(arrestPts[0].timeSec)}
              y2={ty(curve.tInvariantK)}
              stroke="#B45309"
              strokeWidth="3.6"
            />
            <text
              x={tx(arrestPts[0].timeSec - curve.arrestDurationSec / 2)}
              y={Math.min(CC_H - CC_PAD.bottom - 6, ty(curve.tInvariantK) + 14)}
              textAnchor="middle"
              className="fill-[#B45309] font-mono text-[9.5px] font-medium"
            >
              Δt = {curve.arrestDurationSec.toFixed(1)} s
            </text>
          </g>
        )}

        {[0, 0.5, 1].map((f) => {
          const tVal = maxTime * f;
          return (
            <text
              key={f}
              x={tx(tVal)}
              y={CC_H - CC_PAD.bottom + 15}
              textAnchor="middle"
              className="fill-[#64748B] font-mono text-[10px] tabular-nums"
            >
              {tVal.toFixed(0)}
            </text>
          );
        })}
        <text
          x={CC_PAD.left + plotW / 2}
          y={CC_H - 6}
          textAnchor="middle"
          className="fill-[#334155] text-xs font-medium"
        >
          Cooling time t (s)
        </text>
        <text
          x={13}
          y={CC_PAD.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 13 ${CC_PAD.top + plotH / 2})`}
          className="fill-[#334155] text-xs font-medium"
        >
          T (K)
        </text>
      </svg>
    </DiagramFrame>
  );
}
