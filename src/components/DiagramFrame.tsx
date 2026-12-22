import type {ReactNode} from 'react';

export interface LegendItem {
  label: string;
  color: string;
  pattern: 'solid' | 'dashed' | 'dotted' | 'dot';
}

interface DiagramFrameProps {
  title: string;
  caption?: string;
  legend?: LegendItem[];
  children: ReactNode;
  className?: string;
}

/**
 * Clean single-elevation SVG plot container with non-hue-only line-pattern legend.
 */
export function DiagramFrame({
  title,
  caption,
  legend = [],
  children,
  className = '',
}: DiagramFrameProps) {
  return (
    <figure
      className={`bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 className="font-display text-base font-semibold text-[#0F172A]">
          {title}
        </h2>
        {caption && (
          <span className="text-xs text-[#64748B]">{caption}</span>
        )}
      </div>

      <div className="w-full overflow-hidden">{children}</div>

      {legend.length > 0 && (
        <figcaption className="mt-3 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#475569]">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              {item.pattern === 'dot' ? (
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 rounded-full border-2 border-[#FFFFFF] shadow-sm"
                  style={{backgroundColor: item.color}}
                />
              ) : (
                <svg
                  width="22"
                  height="8"
                  viewBox="0 0 22 8"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <line
                    x1="1"
                    y1="4"
                    x2="21"
                    y2="4"
                    stroke={item.color}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray={
                      item.pattern === 'dashed'
                        ? '5 3'
                        : item.pattern === 'dotted'
                          ? '2 3'
                          : undefined
                    }
                  />
                </svg>
              )}
              <span>{item.label}</span>
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
