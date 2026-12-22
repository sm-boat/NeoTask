import {cx} from './cx';

/** The NeoTask mark: a progress ring closing around a check. */
export function LogoMark({className}: {className?: string}) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className ?? 'size-8'}>
      <rect width="64" height="64" rx="15" className="fill-tint" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="5" className="text-tint-ink" />
      <path d="M32 15a17 17 0 0 1 16.2 22.2" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="text-tint-ink" />
      <path d="M24.5 32.5l5 5 10-10.5" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="text-tint-ink" />
    </svg>
  );
}

export function Wordmark({className}: {className?: string}) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-display text-headline tracking-[-0.02em]">NeoTask</span>
    </span>
  );
}
