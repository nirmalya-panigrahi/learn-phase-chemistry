import {useMemo, useState} from 'react';
import {DiagramFrame} from './DiagramFrame';
import {MathFormula} from './MathFormula';
import {SliderControl} from './SliderControl';
import {
  GAS_HENRY_DATA,
  generateGasSolubilityCurve,
  gasSolubilityMolality,
  type GasId,
} from '../math/gasSolubility';

const W = 640;
const H = 260;
const PAD = {top: 22, right: 32, bottom: 38, left: 64};

export function GasSolubilityPanel({tempK}: {tempK: number}) {
  const [selectedGas, setSelectedGas] = useState<GasId>('CO2');
  const [partialPBar, setPartialPBar] = useState(1.0);

  const safeTemp = Math.max(273.15, Math.min(373.15, tempK));
  const gas = GAS_HENRY_DATA[selectedGas];
  const curve = useMemo(
    () => generateGasSolubilityCurve(selectedGas, partialPBar, 40),
    [selectedGas, partialPBar]
  );

  const currentM = gasSolubilityMolality(selectedGas, safeTemp, partialPBar);
  const coldM = gasSolubilityMolality(selectedGas, 278.15, partialPBar);
  const warmM = gasSolubilityMolality(selectedGas, 338.15, partialPBar);

  const maxM = Math.max(1e-5, curve[0].molality * 1.15);
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const sx = (t: number) => PAD.left + ((t - 273.15) / 100) * plotW;
  const sy = (m: number) => PAD.top + (1 - Math.min(maxM, m) / maxM) * plotH;

  const pathD = curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${sx(pt.tempK).toFixed(1)},${sy(pt.molality).toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div className="xl:col-span-8 space-y-4">
        <DiagramFrame
          title={`Aqueous ${gas.name} (${gas.formula}) Solubility vs. Temperature`}
          caption={`NIST Henry’s law at p(${gas.formula}) = ${partialPBar.toFixed(2)} bar`}
          legend={[
            {label: `${gas.formula} solubility (mmol/kg)`, color: gas.color, pattern: 'solid'},
          ]}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto"
            role="img"
            aria-label={`Solubility curve of ${gas.name} in water versus temperature`}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const val = maxM * f;
              return (
                <g key={f}>
                  <line x1={PAD.left} y1={sy(val)} x2={W - PAD.right} y2={sy(val)} stroke="#F1F5F9" strokeWidth="1" />
                  <text x={PAD.left - 8} y={sy(val) + 4} textAnchor="end" className="fill-[#64748B] font-mono text-[10px] tabular-nums">
                    {(val * 1000).toFixed(val * 1000 < 1 ? 2 : 1)}
                  </text>
                </g>
              );
            })}
            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#94A3B8" strokeWidth="1.2" />

            <path d={pathD} fill="none" stroke={gas.color} strokeWidth="2.5" />

            <line x1={sx(safeTemp)} y1={PAD.top} x2={sx(safeTemp)} y2={H - PAD.bottom} stroke="#0F172A" strokeWidth="1.1" strokeDasharray="3 3" />
            <circle cx={sx(safeTemp)} cy={sy(currentM)} r="5" fill={gas.color} stroke="#FFFFFF" strokeWidth="1.8" />

            {[273.15, 298.15, 323.15, 348.15, 373.15].map((tv) => (
              <text key={tv} x={sx(tv)} y={H - PAD.bottom + 16} textAnchor="middle" className="fill-[#64748B] font-mono text-[11px] tabular-nums">
                {(tv - 273.15).toFixed(0)} °C
              </text>
            ))}
            <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" className="fill-[#334155] text-xs font-medium">
              Water temperature T (°C)
            </text>
            <text x={15} y={PAD.top + plotH / 2} textAnchor="middle" transform={`rotate(-90 15 ${PAD.top + plotH / 2})`} className="fill-[#334155] text-xs font-medium">
              Solubility (mmol/kg)
            </text>
          </svg>
        </DiagramFrame>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 text-xs text-[#475569] leading-relaxed space-y-1">
          <div className="font-semibold text-[#0F172A]">
            Above the critical point: {gas.formula} supercritical threshold
          </div>
          <p>
            For pure {gas.formula}, <MathFormula latex={`T_c = ${gas.tCritK.toFixed(1)}\\text{ K}`} /> and{' '}
            <MathFormula latex={`P_c = ${gas.pCritBar.toFixed(1)}\\text{ bar}`} />. Above both values, liquid and
            gas merge into one homogeneous supercritical fluid (<MathFormula latex="\Delta_{\text{vap}}H = 0" />).
            Supercritical CO₂ is widely used to decaffeinate coffee and extract natural oils without organic solvent residue.
          </p>
        </div>
      </div>

      <aside className="xl:col-span-4 space-y-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
        <h2 className="font-display text-base font-semibold text-[#0F172A]">
          Gas Solubility Controls
        </h2>

        <div role="tablist" aria-label="Select dissolved gas" className="flex gap-1 p-1 bg-[#F1F5F9] rounded-md">
          {(['CO2', 'O2', 'N2'] as GasId[]).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selectedGas === id}
              onClick={() => setSelectedGas(id)}
              className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                selectedGas === id ? 'bg-[#FFFFFF] text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {GAS_HENRY_DATA[id].formula}
            </button>
          ))}
        </div>

        <SliderControl
          id="gas-p"
          label="Gas partial pressure"
          symbolLatex="p_g"
          value={partialPBar}
          min={0.1}
          max={5.0}
          step={0.1}
          unit="bar"
          precision={1}
          onChange={setPartialPBar}
          hint="Linear Henry’s law"
        />

        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-3 border-t border-[#F1F5F9] text-xs font-mono tabular-nums">
          <div>
            <dt className="font-sans text-[#64748B]">At {(safeTemp - 273.15).toFixed(0)} °C</dt>
            <dd className="text-[#0F172A] font-semibold">{(currentM * 1000).toFixed(3)} mmol/kg</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">Δ_sol H° (est.)</dt>
            <dd className="text-[#B45309] font-medium">−{(gas.dLnHdInvT * 8.31446 / 1000).toFixed(1)} kJ/mol</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">Cold (5 °C)</dt>
            <dd className="text-[#0F766E] font-medium">{(coldM * 1000).toFixed(3)} mmol/kg</dd>
          </div>
          <div>
            <dt className="font-sans text-[#64748B]">Warm (65 °C)</dt>
            <dd className="text-[#B91C1C] font-medium">{(warmM * 1000).toFixed(3)} mmol/kg</dd>
          </div>
        </dl>

        <p className="text-[11px] text-[#64748B] leading-relaxed">
          Data: NIST Chemistry WebBook / Sander Henry’s law compilation (physically dissolved neutral gas only).
        </p>
      </aside>
    </div>
  );
}
