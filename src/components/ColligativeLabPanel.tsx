import {useMemo, useState} from 'react';
import {MathFormula} from './MathFormula';
import {SliderControl} from './SliderControl';
import {
  computeColligativeShifts,
  vantHoffAssociation,
  vantHoffDissociation,
} from '../math/solutionsActivity';

type CollMode = 'non_electrolyte' | 'dissociation' | 'association';

export function ColligativeLabPanel({tempK}: {tempK: number}) {
  const [mode, setMode] = useState<CollMode>('dissociation');
  const [molality, setMolality] = useState(0.2);
  const [trueMolarMass, setTrueMolarMass] = useState(122.12);
  const [alpha, setAlpha] = useState(0.8);
  const [particles, setParticles] = useState(2);

  const effI = useMemo(() => {
    if (mode === 'non_electrolyte') return 1.0;
    if (mode === 'dissociation') return vantHoffDissociation(particles, alpha);
    return vantHoffAssociation(particles, alpha);
  }, [mode, particles, alpha]);

  const shifts = useMemo(
    () => computeColligativeShifts(molality, effI, tempK),
    [molality, effI, tempK]
  );

  const obsMolarMass = trueMolarMass / effI;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div className="xl:col-span-7 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Molar Mass, Dissociation & Association Simulator
          </h2>
          <p className="text-xs text-[#64748B]">
            Compare how particle splitting (<MathFormula latex="i > 1" />) vs. dimerization/pairing (<MathFormula latex="i < 1" />) shifts colligative properties and apparent molar mass.
          </p>
        </div>

        <div role="tablist" aria-label="Colligative solute behavior" className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-md">
          {[
            {id: 'non_electrolyte' as CollMode, label: 'Non-Electrolyte (i = 1)'},
            {id: 'dissociation' as CollMode, label: 'Dissociation (i > 1)'},
            {id: 'association' as CollMode, label: 'Association (i < 1)'},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                mode === tab.id ? 'bg-[#FFFFFF] text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SliderControl
            id="cl-m"
            label="Nominal molality"
            symbolLatex="m"
            value={molality}
            min={0.02}
            max={1.0}
            step={0.02}
            unit="mol/kg"
            precision={2}
            onChange={setMolality}
          />
          <SliderControl
            id="cl-mtrue"
            label="True monomer mass"
            symbolLatex="M_{\text{true}}"
            value={trueMolarMass}
            min={40}
            max={300}
            step={1}
            unit="g/mol"
            precision={0}
            onChange={setTrueMolarMass}
          />
          {mode !== 'non_electrolyte' && (
            <>
              <SliderControl
                id="cl-alpha"
                label={mode === 'dissociation' ? 'Degree of dissociation' : 'Degree of association'}
                symbolLatex="\alpha"
                value={alpha}
                min={0}
                max={1}
                step={0.02}
                precision={2}
                onChange={setAlpha}
              />
              <SliderControl
                id="cl-n"
                label={mode === 'dissociation' ? 'Ions per formula ν' : 'Aggregate size n'}
                symbolLatex={mode === 'dissociation' ? '\\nu' : 'n'}
                value={particles}
                min={2}
                max={4}
                step={1}
                precision={0}
                onChange={setParticles}
              />
            </>
          )}
        </div>

        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-4 py-3 overflow-x-auto">
          <MathFormula
            latex={
              mode === 'non_electrolyte'
                ? 'i = 1, \\qquad M_{\\text{obs}} = M_{\\text{true}}'
                : mode === 'dissociation'
                  ? `i = 1 + (${particles} - 1)(${alpha.toFixed(2)}) = ${effI.toFixed(3)}, \\qquad M_{\\text{obs}} = \\frac{M_{\\text{true}}}{i}`
                  : `i = 1 - \\left(1 - \\tfrac{1}{${particles}}\\right)(${alpha.toFixed(2)}) = ${effI.toFixed(3)}, \\qquad M_{\\text{obs}} = \\frac{M_{\\text{true}}}{i}`
            }
            display
            className="text-xs sm:text-sm"
          />
        </div>
      </div>

      <aside className="xl:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4">
        <h3 className="font-display text-sm font-semibold text-[#0F172A]">
          Live Aqueous Readouts (T = {tempK.toFixed(0)} K)
        </h3>
        <dl className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <dt className="font-sans text-[#64748B]">van ’t Hoff i</dt>
            <dd className="text-lg font-bold text-[#1D4ED8] mt-0.5">{effI.toFixed(3)}</dd>
          </div>
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <dt className="font-sans text-[#64748B]">Apparent M_obs</dt>
            <dd className="text-lg font-bold text-[#0F172A] mt-0.5">{obsMolarMass.toFixed(1)} g/mol</dd>
          </div>
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <dt className="font-sans text-[#64748B]">Freezing −ΔTf</dt>
            <dd className="text-base font-semibold text-[#1D4ED8] mt-0.5">−{shifts.deltaTfK.toFixed(3)} K</dd>
          </div>
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <dt className="font-sans text-[#64748B]">Boiling +ΔTb</dt>
            <dd className="text-base font-semibold text-[#0F766E] mt-0.5">+{shifts.deltaTbK.toFixed(3)} K</dd>
          </div>
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] col-span-2 flex items-baseline justify-between">
            <dt className="font-sans text-[#64748B]">Osmotic pressure Π</dt>
            <dd className="text-base font-semibold text-[#B45309]">{shifts.osmoticBar.toFixed(2)} bar</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
