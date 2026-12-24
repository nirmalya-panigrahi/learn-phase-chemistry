import {useState} from 'react';
import {RichMathText} from './RichMathText';
import type {LemmaQuestion} from '../data/lemmaQuestions';

interface LemmaQuizProps {
  question: LemmaQuestion;
  bonusQuestion?: LemmaQuestion;
  id: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function LemmaQuiz({question, bonusQuestion, id}: LemmaQuizProps) {
  const questions = bonusQuestion ? [question, bonusQuestion] : [question];
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null)
  );

  const current = questions[activeIdx];
  const selected = answers[activeIdx] ?? null;
  const isAnswered = selected !== null;
  const isCorrect = selected === current.correctIndex;

  const setChoice = (choice: number | null) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[activeIdx] = choice;
      return next;
    });
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h4 className="text-xs font-semibold text-[#0F172A]">
            Olympiad Quick Check
          </h4>
          {questions.length > 1 && (
            <div
              role="tablist"
              aria-label={`Practice questions for ${id}`}
              className="inline-flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded"
            >
              {questions.map((_, qIdx) => {
                const active = qIdx === activeIdx;
                const qAns = answers[qIdx];
                const solvedMark =
                  qAns === questions[qIdx].correctIndex ? ' ●' : '';
                return (
                  <button
                    key={qIdx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIdx(qIdx)}
                    className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFFFF] text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    Q{qIdx + 1}
                    {solvedMark && (
                      <span className="text-[#0F766E]">{solvedMark}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isAnswered && (
          <button
            type="button"
            onClick={() => setChoice(null)}
            className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            Try again
          </button>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#0F172A]">
        <RichMathText text={current.prompt} />
      </p>

      <div
        role="radiogroup"
        aria-labelledby={`quiz-label-${id}-${activeIdx}`}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2"
      >
        <span id={`quiz-label-${id}-${activeIdx}`} className="sr-only">
          Answer choices for lemma question {activeIdx + 1}
        </span>
        {current.options.map((opt, idx) => {
          const isChoiceSelected = selected === idx;
          const isRightChoice = idx === current.correctIndex;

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
              onClick={() => setChoice(idx)}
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
            <RichMathText text={current.explanation} />
          </span>
        </div>
      )}
    </div>
  );
}
