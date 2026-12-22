import {createContext, useCallback, useContext, useRef, useState, type ReactNode} from 'react';
import {CircleAlert, CircleCheck} from 'lucide-react';

type Action = {label: string; onClick: () => void};
type Toast = {id: number; tone: 'ok' | 'error'; text: string; action?: Action};
type Push = (tone: Toast['tone'], text: string, options?: {action?: Action; duration?: number}) => void;
const Ctx = createContext<Push>(() => {});

export const useToast = () => useContext(Ctx);

/** Small status messages at the bottom of the screen, announced politely to screen readers. */
export function ToastProvider({children}: {children: ReactNode}) {
  const [items, setItems] = useState<Toast[]>([]);
  const next = useRef(0);
  const dismiss = useCallback((id: number) => setItems(list => list.filter(t => t.id !== id)), []);
  const push = useCallback<Push>((tone, text, options) => {
    const id = ++next.current;
    setItems(list => [...list.slice(-2), {id, tone, text, action: options?.action}]);
    setTimeout(() => dismiss(id), options?.duration ?? (tone === 'error' ? 6000 : 3200));
  }, [dismiss]);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" role="status" aria-live="polite">
        {items.map(t => (
          <div key={t.id} className="pointer-events-auto flex max-w-[92vw] animate-rise items-center gap-2.5 rounded-full bg-[#1d1d1f] py-2 pl-4 pr-2 text-subhead font-medium text-white shadow-float dark:bg-raised">
            {t.tone === 'error' ? <CircleAlert className="size-[18px] shrink-0 text-[#ff6961]" aria-hidden /> : <CircleCheck className="size-[18px] shrink-0 text-[#40c8ba]" aria-hidden />}
            <span className="pr-2">{t.text}</span>
            {t.action ? (
              <button
                type="button"
                onClick={() => { t.action!.onClick(); dismiss(t.id); }}
                className="rounded-full bg-white/15 px-3 py-1 text-footnote font-semibold text-white transition-colors hover:bg-white/25"
              >
                {t.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
