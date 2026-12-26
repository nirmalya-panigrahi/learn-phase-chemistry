import {useMemo, useState} from 'react';
import {MathFormula} from './MathFormula';
import {computePhaseRule} from '../math/phaseRule';

interface Preset {
  label: string;
  species: number;
  phases: number;
  reactions: number;
  constraints: number;
  fixedVariables: number;
}

const PRESETS: Preset[] = [
  {label: 'H₂O Triple Point', species: 1, phases: 3, reactions: 0, constraints: 0, fixedVariables: 0},
  {label: 'H₂O Boiling Line', species: 1, phases: 2, reactions: 0, constraints: 0, fixedVariables: 0},
  {label: 'CaCO₃ Decomp.', species: 3, phases: 3, reactions: 1, constraints: 0, fixedVariables: 0},
  {label: 'NH₄Cl (Vacuum)', species: 3, phases: 2, reactions: 1, constraints: 1, fixedVariables: 0},
  {label: 'Binary Eutectic', species: 2, phases: 3, reactions: 0, constraints: 0, fixedVariables: 1},
];

export function PhaseRuleLab() {
  const [species, setSpecies] = useState(3);
  const [phases, setPhases] = useState(3);
  const [reactions, setReactions] = useState(1);
  const [constraints, setConstraints] = useState(0);
  const [fixedP, setFixedP] = useState(false);

  const result = useMemo(
    () =>
      computePhaseRule({
        species,
        phases,
        reactions,
        constraints,
        fixedVariables: fixedP ? 1 : 0,
      }),
    [species, phases, reactions, constraints, fixedP]
  );

  const toneClass =
    result.regime === 'impossible'
      ? 'text-[#B91C1C]'
      : result.regime === 'invariant'
        ? 'text-[#B45309]'
        : result.regime === 'univariant'
          ? 'text-[#1D4ED8]'
          : 'text-[#0F766E]';

  return (
    <section
      aria-label="Interactive Gibbs phase rule calculator"
      className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Gibbs Phase Rule Explorer
          </h2>
          <p className="text-xs text-[#64748B]">
            Start here: <MathFormula latex="F = C - P + 2" /> counts free intensive dials at equilibrium.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setSpecies(p.species);
                setPhases(p.phases);
                setReactions(p.reactions);
                setConstraints(p.constraints);
                setFixedP(p.fixedVariables === 1);
              }}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0] rounded text-[#334155] transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {id: 'pr-n', label: 'Species N', val: species, min: 1, max: 5, set: setSpecies},
            {id: 'pr-p', label: 'Phases P', val: phases, min: 1, max: 5, set: setPhases},
            {id: 'pr-r', label: 'Reactions R', val: reactions, min: 0, max: 3, set: setReactions},
            {id: 'pr-s', label: 'Constraints S', val: constraints, min: 0, max: 2, set: setConstraints},
          ].map((ctrl) => (
            <div key={ctrl.id} className="space-y-1">
              <label htmlFor={ctrl.id} className="block text-[11px] font-medium text-[#475569]">
                {ctrl.label}
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Decrease ${ctrl.label}`}
                  onClick={() => ctrl.set(Math.max(ctrl.min, ctrl.val - 1))}
                  className="w-7 h-7 rounded border border-[#CBD5E1] text-sm font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  −
                </button>
                <span id={ctrl.id} className="w-6 text-center font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                  {ctrl.val}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${ctrl.label}`}
                  onClick={() => ctrl.set(Math.min(ctrl.max, ctrl.val + 1))}
                  className="w-7 h-7 rounded border border-[#CBD5E1] text-sm font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <label className="col-span-2 sm:col-span-4 flex items-center gap-2 text-xs text-[#334155] pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={fixedP}
              onChange={(e) => setFixedP(e.target.checked)}
              className="w-4 h-4 accent-[#1D4ED8] rounded"
            />
            <span>
              Fixed external pressure (condensed rule <MathFormula latex="F_{\text{cond}} = C - P + 1" />)
            </span>
          </label>
        </div>

        <div className="lg:col-span-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums">
            <span className="text-xs text-[#64748B]">
              C = max(1, {species} − {reactions} − {constraints}) = <strong>{result.components}</strong>
            </span>
            <span className={`text-lg font-bold ${toneClass}`}>
              F = {result.degreesOfFreedom}
            </span>
          </div>
          <p className={`text-xs font-medium ${toneClass}`}>{result.label}</p>
        </div>
      </div>
    </section>
  );
}
