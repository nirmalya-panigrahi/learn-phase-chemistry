import {useState} from 'react';
import {MathFormula} from './MathFormula';
import type {LemmaQuestion} from '../data/lemmaQuestions';

interface LemmaQuizProps {
  question: LemmaQuestion;
  id: string;
}

/**
 * Renders inline $...$ LaTeX segments smoothly inside question prose and options.
 */
function RichMathText({text}: {text: string}) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return <MathFormula key={i} latex={part.slice(1, -1)} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function LemmaQuiz({question, id}: LemmaQuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const isAnswered = selected !== null;
  const isCorrect = selected === question.correctIndex;

  return (
    <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-xs font-semibold text-[#0F172A]">
          Quick Check Question
        </h4>
        {isAnswered && (
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            Try again
          </button>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#0F172A]">
        <RichMathText text={question.prompt} />
      </p>

      <div
        role="radiogroup"
        aria-labelledby={`quiz-label-${id}`}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2"
      >
        <span id={`quiz-label-${id}`} className="sr-only">
          Answer choices for lemma question
        </span>
        {question.options.map((opt, idx) => {
          const isChoiceSelected = selected === idx;
          const isRightChoice = idx === question.correctIndex;

          let toneClass =
            'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155]';
          if (isAnswered) {
            if (isRightChoice) {
              toneClass =
                'border-[#0F766E] bg-[#0F766E]/8 text-[#0F172A] font-medium';
            } else if (isChoiceSelected && !isRightChoice) {
              toneClass = 'border-[#B91C1C] bg-[#B91C1C]/8 text-[#7F1D1D]';
            } else {
              toneClass = 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B]';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isChoiceSelected}
              onClick={() => setSelected(idx)}
              className={`text-left px-3 py-2.5 rounded-md border text-xs sm:text-[13px] leading-snug transition-colors flex items-start gap-2.5 cursor-pointer ${toneClass}`}
            >
              <span className="font-mono text-[11px] font-semibold shrink-0 mt-0.5">
                {OPTION_LETTERS[idx]}.
              </span>
              <span>
                <RichMathText text={opt} />
              </span>
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className={`pt-2.5 border-t border-[#F1F5F9] text-xs leading-relaxed ${
            isCorrect ? 'text-[#0F766E]' : 'text-[#7F1D1D]'
          }`}
        >
          <span className="font-semibold mr-1.5">
            {isCorrect ? '● Correct.' : '✖ Not quite.'}
          </span>
          <span className="text-[#334155]">
            <RichMathText text={question.explanation} />
          </span>
        </div>
      )}
    </div>
  );
}
