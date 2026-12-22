import {cx} from './cx';

/** A compact column chart for counts per day. Today's column uses the tint colour. */
export function DayBars({data, label, height = 96, className}: {data: {date: Date; count: number}[]; label: string; height?: number; className?: string}) {
  const max = Math.max(1, ...data.map(d => d.count));
  const total = data.reduce((n, d) => n + d.count, 0);
  const day = new Intl.DateTimeFormat(undefined, {weekday: 'narrow'});
  const long = new Intl.DateTimeFormat(undefined, {weekday: 'long'});
  const summary = data.map(d => `${long.format(d.date)} ${d.count}`).join(', ');
  return (
    <figure className={cx('w-full', className)}>
      <div role="img" aria-label={`${label}: ${total} in total. ${summary}.`} className="flex items-end gap-1.5" style={{height}}>
        {data.map((d, i) => {
          const today = i === data.length - 1;
          return (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${long.format(d.date)}: ${d.count}`}>
              {d.count ? <span className="tabular text-caption font-medium text-secondary">{d.count}</span> : null}
              <div
                className={cx('w-full max-w-[26px] rounded-[5px] transition-[height] duration-500 ease-out', today ? 'bg-tint' : 'bg-tint/35', !d.count && 'bg-fill/15')}
                style={{height: d.count ? `${Math.max(8, (d.count / max) * (height - 34))}px` : '4px'}}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5" aria-hidden>
        {data.map((d, i) => (
          <span key={i} className={cx('flex-1 text-center text-caption', i === data.length - 1 ? 'font-semibold text-label' : 'text-tertiary')}>{day.format(d.date)}</span>
        ))}
      </div>
    </figure>
  );
}
