import {useMemo} from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders LaTeX equations with bundled KaTeX for crisp, offline-reliable
 * mathematical formatting across every tab and explanation card.
 */
export function MathFormula({
  latex,
  display = false,
  className = '',
}: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  if (display) {
    return (
      <div
        className={`overflow-x-auto text-[#0F172A] ${className}`}
        dangerouslySetInnerHTML={{__html: html}}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline text-[#0F172A] ${className}`}
      dangerouslySetInnerHTML={{__html: html}}
    />
  );
}
