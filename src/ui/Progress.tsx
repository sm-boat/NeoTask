import type {ReactNode} from 'react';
import {cx} from './cx';

export function ProgressBar({value, label, className}: {value: number; label: string; className?: string}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} className={cx('h-1.5 w-full overflow-hidden rounded-full bg-fill/[0.16]', className)}>
      <div className="h-full rounded-full bg-tint transition-[width] duration-500 ease-out" style={{width: v + '%'}} />
    </div>
  );
}

/** An activity-ring style progress indicator. */
export function Ring({value, size = 44, stroke = 5, label, children}: {value: number; size?: number; stroke?: number; label?: string; children?: ReactNode}) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative inline-grid shrink-0 place-items-center"
      style={{width: size, height: size}}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-tint/15" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (v / 100) * c}
          className={cx('stroke-tint transition-[stroke-dashoffset] duration-700 ease-out', v === 0 && 'opacity-0')}
        />
      </svg>
      {children ? <div className="absolute inset-0 grid place-items-center">{children}</div> : null}
    </div>
  );
}
