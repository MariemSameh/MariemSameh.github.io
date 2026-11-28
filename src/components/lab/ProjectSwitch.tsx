import { sound } from '../../lib/audio';

/** Segmented control choosing which project a lab tool shows. */
export function ProjectSwitch({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { slug: string; label: string }[];
  value: number;
  onChange: (i: number) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-full border border-mist/12 bg-void/50 p-1">
        {options.map((o, i) => (
          <button
            key={o.slug}
            type="button"
            role="radio"
            aria-checked={value === i}
            onClick={() => {
              sound.click();
              onChange(i);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${value === i ? 'bg-gradient-to-r from-cyan/90 to-electric/90 text-void' : 'text-mist hover:text-ink'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
