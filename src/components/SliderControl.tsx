import {MathFormula} from './MathFormula';

interface SliderControlProps {
  id: string;
  label: string;
  symbolLatex?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  precision?: number;
  onChange: (value: number) => void;
  hint?: string;
}

/**
 * Accessible labeled slider with mathematical symbol, tabular numeric readout,
 * unit label, and min/max bounds.
 */
export function SliderControl({
  id,
  label,
  symbolLatex,
  value,
  min,
  max,
  step,
  unit = '',
  precision = 2,
  onChange,
  hint,
}: SliderControlProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#0F172A] flex items-center gap-1.5"
        >
          <span>{label}</span>
          {symbolLatex && (
            <span className="text-[#475569] text-xs">
              (<MathFormula latex={symbolLatex} />)
            </span>
          )}
        </label>
        <span className="font-mono tabular-nums text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0">
          {value.toFixed(precision)}
          {unit && (
            <span className="text-xs font-normal text-[#64748B] ml-1">
              {unit}
            </span>
          )}
        </span>
      </div>

      <input
        id={id}
        type="range"
        className="thermo-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (Number.isFinite(next)) onChange(next);
        }}
      />

      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#64748B]">
        <span>
          {min.toFixed(precision === 0 ? 0 : Math.min(precision, 2))}
          {unit ? ` ${unit}` : ''}
        </span>
        {hint && (
          <span className="font-sans text-[#475569] truncate px-2">{hint}</span>
        )}
        <span>
          {max.toFixed(precision === 0 ? 0 : Math.min(precision, 2))}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  );
}
