import {useEffect, useId, useRef, type ReactNode} from 'react';
import {X} from 'lucide-react';
import {IconButton} from './Button';

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: traps focus, closes on Escape or backdrop click, and returns
 * focus to whatever opened it. On phones it slides up as a bottom sheet.
 */
export function Dialog({open, onClose, title, description, children, locked}: {
  open: boolean; onClose: () => void; title: string; description?: ReactNode; children: ReactNode; locked?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  // Kept in refs so the effect below runs once per opening, not on every render.
  const closeRef = useRef(onClose);
  const lockedRef = useRef(locked);
  closeRef.current = onClose;
  lockedRef.current = locked;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const node = panel.current;
    const first = node?.querySelector<HTMLElement>('[autofocus],input,textarea') ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lockedRef.current) { e.preventDefault(); closeRef.current(); }
      if (e.key !== 'Tab' || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const [a, z] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; opener?.focus?.(); };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/35 backdrop-blur-[2px]" onClick={() => !locked && onClose()} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="pb-safe relative w-full max-w-[var(--dialog-w,440px)] animate-sheet rounded-t-[20px] bg-surface p-5 shadow-float sm:animate-rise sm:rounded-[20px] sm:p-6 dark:bg-raised"
      >
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-fill/30 sm:hidden" aria-hidden />
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-title3">{title}</h2>
            {description ? <div id={descId} className="mt-1.5 text-subhead text-secondary">{description}</div> : null}
          </div>
          <IconButton label="Close" onClick={onClose} disabled={locked} className="-mr-2 -mt-1.5"><X /></IconButton>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
