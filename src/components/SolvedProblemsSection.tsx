import {ChevronDown} from 'lucide-react';
import {useState} from 'react';
import type {SolvedProblem} from '../data/solvedProblems';
import {MathFormula} from './MathFormula';
import {RichMathText} from './RichMathText';

interface SolvedProblemsSectionProps {
  problems: SolvedProblem[];
}

function ProblemCard({problem}: {problem: SolvedProblem}) {
  const [open, setOpen] = useState(false);

  return (
    <article className="py-7 border-b border-[#E2E8F0] last:border-b-0 space-y-4">
      <div className="space-y-2 max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
          <span className="font-mono tabular-nums font-medium text-[#0F172A]">
            {problem.code}
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
          <span>{problem.level}</span>
        </div>
        <h3 className="font-display text-xl font-semibold text-[#0F172A]">
          {problem.title}
        </h3>
        <p className="text-[15px] leading-relaxed text-[#334155]">
          <RichMathText text={problem.context} />
        </p>
      </div>

      <ol className="list-[lower-alpha] pl-5 space-y-1.5 text-sm leading-relaxed text-[#0F172A] max-w-3xl">
        {problem.parts.map((part, idx) => (
          <li key={idx} className="pl-1">
            <RichMathText text={part} />
          </li>
        ))}
      </ol>

      <div className="pt-1">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#1D4ED8] hover:bg-[#1D4ED8]/5 rounded-md transition-colors cursor-pointer"
        >
          <span>{open ? 'Hide worked solution' : 'Show worked solution'}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div className="mt-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-5">
            <div className="space-y-4">
              {problem.solutionSteps.map((step) => (
                <div
                  key={step.part}
                  className="pb-4 border-b border-[#F1F5F9] last:pb-0 last:border-b-0 space-y-2"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] shrink-0">
                      {step.part}
                    </span>
                    <p className="text-sm leading-relaxed text-[#334155]">
                      <RichMathText text={step.explanation} />
                    </p>
                  </div>
                  {step.equation && (
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3.5 py-2.5 overflow-x-auto">
                      <MathFormula
                        latex={step.equation}
                        display
                        className="text-xs sm:text-sm"
                      />
                    </div>
                  )}
                  <p className="text-xs sm:text-[13px] font-mono tabular-nums font-medium text-[#0F766E]">
                    ⇒ {step.answer}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] text-xs leading-relaxed text-[#475569]">
              <span className="font-semibold text-[#0F172A] mr-1.5">
                Examiner takeaway:
              </span>
              <RichMathText text={problem.examinerNote} />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * Editorial section presenting worked multi-part IChO-style problems
 * with collapsible step-by-step KaTeX solutions so students can attempt first.
 */
export function SolvedProblemsSection({problems}: SolvedProblemsSectionProps) {
  return (
    <section
      id="solved-problems"
      className="scroll-mt-8 mt-10 pt-6 border-t border-[#E2E8F0]"
    >
      <div className="space-y-1 max-w-3xl mb-2">
        <h2 className="font-display text-xl font-semibold text-[#0F172A]">
          Solved IChO-Style Problems
        </h2>
        <p className="text-sm text-[#64748B]">
          Work through each multi-part problem on paper, then reveal the step-by-step derivation and examiner checks.
        </p>
      </div>
      <div>
        {problems.map((problem) => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
      </div>
    </section>
  );
}
