import {MathFormula} from './MathFormula';

interface RichMathTextProps {
  text: string;
}

/**
 * Renders prose containing inline $...$ LaTeX segments using KaTeX.
 */
export function RichMathText({text}: RichMathTextProps) {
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
