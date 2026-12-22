import {cx} from './cx';

/** An iOS-style segmented control. Uses radio semantics so arrow keys move between options. */
export function Segmented<T extends string>({value, onChange, options, label, className}: {
  value: T; onChange: (v: T) => void; options: {value: T; label: string; count?: number}[]; label: string; className?: string;
}) {
  const index = options.findIndex(o => o.value === value);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx('relative grid rounded-[10px] bg-fill/[0.12] p-0.5', className)}
      style={{gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`}}
      onKeyDown={e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = options[(index + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length];
        onChange(next.value);
        (e.currentTarget.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null)?.focus();
      }}
    >
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 rounded-lg bg-surface shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)] transition-transform duration-200 ease-out dark:bg-raised"
        style={{width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${index * 100}%)`}}
      />
      {options.map(o => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-value={o.value}
            onClick={() => onChange(o.value)}
            className={cx('relative z-10 flex h-7 items-center justify-center gap-1.5 rounded-lg px-3 text-footnote font-medium transition-colors', on ? 'text-label' : 'text-secondary hover:text-label')}
          >
            {o.label}
            {o.count !== undefined ? <span className="tabular text-caption text-tertiary">{o.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
