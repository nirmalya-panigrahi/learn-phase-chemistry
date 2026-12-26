import {useMemo, useState} from 'react';
import {DiagramFrame} from './DiagramFrame';
import {MathFormula} from './MathFormula';
import {SliderControl} from './SliderControl';
import {
  acidDistributionRatio,
  computeExtractionSummary,
} from '../math/extraction';

const W = 640;
const H = 240;
const PAD = {top: 22, right: 32, bottom: 38, left: 54};

export function ExtractionLabPanel() {
  const [kd, setKd] = useState(4.0);
  const [vOrgTotal, setVOrgTotal] = useState(100);
  const [stages, setStages] = useState(3);
  const [showWeakAcid, setShowWeakAcid] = useState(false);
  const [pKa, setPKa] = useState(4.2);
  const [pH, setPH] = useState(3.2);

  const effKd = showWeakAcid ? acidDistributionRatio(kd, pKa, pH) : kd;
  const summary = useMemo(
    () => computeExtractionSummary(1.0, effKd, 100, vOrgTotal, 6, stages),
    [effKd, vOrgTotal, stages]
  );

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const sy = (frac: number) => PAD.top + (1 - Math.max(0, Math.min(1, frac))) * plotH;
  const barSlot = plotW / summary.rows.length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div className="xl:col-span-8">
        <DiagramFrame
          title="Repeated Extraction Yield: Same Total Solvent Split into n Portions"
          caption={`V_aq = 100 mL · V_org(total) = ${vOrgTotal} mL · Effective K_D = ${effKd.toFixed(2)}`}
          legend={[
            {label: 'Cumulative % extracted', color: '#1D4ED8', pattern: 'solid'},
            {label: 'Infinite-stage limit (1 − e⁻ᴱ)', color: '#B45309', pattern: 'dashed'},
          ]}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto"
            role="img"
            aria-label="Bar chart comparing percentage of solute extracted across 1 to 6 equal sequential extractions"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((fv) => (
              <g key={fv}>
                <line x1={PAD.left} y1={sy(fv)} x2={W - PAD.right} y2={sy(fv)} stroke="#F1F5F9" strokeWidth="1" />
                <text x={PAD.left - 8} y={sy(fv) + 4} textAnchor="end" className="fill-[#64748B] font-mono text-[10px] tabular-nums">
                  {(fv * 100).toFixed(0)}%
                </text>
              </g>
            ))}

            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />

            {/* Infinite-stage ceiling */}
            <line
              x1={PAD.left}
              y1={sy(summary.infiniteStageLimitExtracted)}
              x2={W - PAD.right}
              y2={sy(summary.infiniteStageLimitExtracted)}
              stroke="#B45309"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />

            {summary.rows.map((row, idx) => {
              const cx = PAD.left + barSlot * (idx + 0.5);
              const bw = Math.min(48, barSlot * 0.56);
              const active = row.stages === stages;
              const topY = sy(row.fractionExtracted);
              return (
                <g key={row.stages}>
                  <rect
                    x={cx - bw / 2}
                    y={topY}
                    width={bw}
                    height={H - PAD.bottom - topY}
                    rx="4"
                    fill={active ? '#1D4ED8' : '#94A3B8'}
                    fillOpacity={active ? 0.92 : 0.45}
                  />
                  <text x={cx} y={topY - 6} textAnchor="middle" className="fill-[#0F172A] font-mono text-[10px] font-medium tabular-nums">
                    {(row.fractionExtracted * 100).toFixed(1)}%
                  </text>
                  <text x={cx} y={H - PAD.bottom + 15} textAnchor="middle" className="fill-[#475569] font-mono text-[10px]">
                    {row.stages}×{row.portionVolumeML.toFixed(0)}mL
                  </text>
                </g>
              );
            })}
            <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" className="fill-[#334155] text-xs font-medium">
              Number of washes n × portion volume
            </text>
          </svg>
        </DiagramFrame>
      </div>

      <aside className="xl:col-span-4 space-y-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
        <h2 className="font-display text-base font-semibold text-[#0F172A]">
          Extraction Controls
        </h2>
        <SliderControl id="ex-kd" label="Partition coefficient" symbolLatex="K_D" value={kd} min={0.5} max={12} step={0.5} precision={1} onChange={setKd} />
        <SliderControl id="ex-v" label="Total organic volume" symbolLatex="V_2" value={vOrgTotal} min={20} max={250} step={10} unit="mL" precision={0} onChange={setVOrgTotal} />
        <SliderControl id="ex-n" label="Selected stages" symbolLatex="n" value={stages} min={1} max={6} step={1} precision={0} onChange={setStages} />

        <label className="flex items-center gap-2 text-xs text-[#334155] pt-2 border-t border-[#F1F5F9] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showWeakAcid}
            onChange={(e) => setShowWeakAcid(e.target.checked)}
            className="w-4 h-4 accent-[#1D4ED8] rounded"
          />
          <span>Weak acid pH effect (<MathFormula latex="D = K_D/(1+10^{\text{pH}-\text{p}K_a})" />)</span>
        </label>

        {showWeakAcid && (
          <div className="space-y-3">
            <SliderControl id="ex-pka" label="Acid pKₐ" symbolLatex="\text{p}K_a" value={pKa} min={2} max={7} step={0.1} precision={1} onChange={setPKa} />
            <SliderControl id="ex-ph" label="Aqueous pH" symbolLatex="\text{pH}" value={pH} min={1} max={9} step={0.1} precision={1} onChange={setPH} />
          </div>
        )}

        <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0] text-xs font-mono tabular-nums">
          <div>
            <dt className="font-sans text-[#64748B]">Single batch (1×)</dt>
            <dd className="text-[#475569] font-medium">{(summary.singleBatchExtracted * 100).toFixed(1)}%</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">{stages} washes ({stages}×)</dt>
            <dd className="text-[#1D4ED8] font-bold">{(summary.selectedExtracted * 100).toFixed(1)}%</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">Remaining f_{stages}</dt>
            <dd className="text-[#0F172A] font-medium">{(summary.selectedRemaining * 100).toFixed(1)}%</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">Limit (n → ∞)</dt>
            <dd className="text-[#B45309] font-medium">{(summary.infiniteStageLimitExtracted * 100).toFixed(1)}%</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
