import {ChevronDown} from 'lucide-react';
import {useState} from 'react';
import {LEMMA_QUESTIONS} from '../data/lemmaQuestions';
import {LemmaQuiz} from './LemmaQuiz';
import {MathFormula} from './MathFormula';
import type {LemmaSpec} from '../data/ichoSpec';

interface LemmaSectionProps {
  lemmas: LemmaSpec[];
}

function LemmaCard({lemma, index}: {lemma: LemmaSpec; index: number}) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const question = LEMMA_QUESTIONS[lemma.id];

  return (
    <article
      id={`lemma-${lemma.id}`}
      className="scroll-mt-8 py-7 border-b border-[#E2E8F0] last:border-b-0 space-y-5"
    >
      <div className="space-y-2 max-w-3xl">
        <div className="text-xs font-mono tabular-nums text-[#64748B]">
          Lemma {index + 1}
        </div>
        <h3 className="font-display text-xl font-semibold text-[#0F172A]">
          {lemma.name}
        </h3>
        <p className="text-[15px] leading-relaxed text-[#334155]">
          {lemma.statement}
        </p>
      </div>

      {/* Governing Equations */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg px-4 py-3.5 space-y-2 overflow-x-auto">
        {lemma.governingEquations.map((eq, i) => (
          <MathFormula key={i} latex={eq} display className="text-sm sm:text-[15px]" />
        ))}
      </div>

      {/* Invariants + Verification Drill */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[#0F172A]">
            Key Invariants
          </h4>
          <ul className="space-y-1.5 text-sm leading-relaxed text-[#334155] list-disc pl-4">
            {lemma.keyInvariants.map((inv, i) => (
              <li key={i}>{inv}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[#0F172A]">
            Verification Drill
          </h4>
          <div className="text-sm text-[#334155] space-y-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-3.5">
            <p className="text-xs text-[#64748B]">{lemma.drill.setup}</p>
            <p className="font-medium text-[#0F172A]">{lemma.drill.question}</p>
            <button
              type="button"
              onClick={() => setShowAnswer((v) => !v)}
              className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
            >
              {showAnswer ? 'Hide expected check' : 'Show expected check'}
            </button>
            {showAnswer && (
              <p className="pt-2 border-t border-[#F1F5F9] font-mono text-xs text-[#0F766E] leading-relaxed">
                {lemma.drill.expectedCheck}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Interactive multiple-choice question for this lemma */}
      {question && <LemmaQuiz id={lemma.id} question={question} />}

      {/* Progressive disclosure for Limits, IChO Use Cases, Pitfalls */}
      <div>
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          <span>
            {showDetails
              ? 'Hide boundary limits, use cases & pitfalls'
              : 'Boundary limits, IChO use cases & common pitfalls'}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              showDetails ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {showDetails && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#334155] pt-4 border-t border-[#F1F5F9]">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#0F172A]">
                Boundary Limits
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed">
                {lemma.boundaryLimits.map((lim) => (
                  <li key={lim.label}>
                    <span className="font-medium text-[#0F172A]">
                      {lim.label}:
                    </span>{' '}
                    {lim.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#0F172A]">
                IChO Use Cases
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
                {lemma.useCases.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#B91C1C]">
                Common Pitfalls
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
                {lemma.pitfalls.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * Renders the IChO lemma guide beneath each interactive stage with clean
 * typography, KaTeX display blocks, and collapsible drills & pitfalls.
 */
export function LemmaSection({lemmas}: LemmaSectionProps) {
  return (
    <section className="mt-10 pt-6 border-t border-[#E2E8F0]">
      <h2 className="font-display text-xl font-semibold text-[#0F172A] mb-2">
        Lemmas, Invariants & Verification Drills
      </h2>
      <div>
        {lemmas.map((lemma, idx) => (
          <LemmaCard key={lemma.id} lemma={lemma} index={idx} />
        ))}
      </div>
    </section>
  );
}
