import {Check} from 'lucide-react';
import {ProgressBar, Ring} from '../ui/Progress';
import {cx} from '../ui/cx';

const tasks = [
  {text: 'Finalise the project proposal', done: false},
  {text: 'Review the onboarding docs', done: false},
  {text: 'Book the team retro', done: false},
  {text: 'Organise shared project files', done: true},
  {text: 'Send the weekly update', done: true},
];
const lists = [{name: 'This week', pct: 40, open: 3, active: true}, {name: 'Groceries', pct: 75, open: 2}, {name: 'Home', pct: 10, open: 6}];
const bars = [2, 4, 1, 5, 3, 6, 4];

/** A still, decorative picture of the app for the sign-in page. Hidden from screen readers. */
export function ProductPreview() {
  return (
    <div aria-hidden className="pointer-events-none select-none overflow-hidden rounded-[16px] bg-surface shadow-window dark:bg-[#1c1c1e]">
      <div className="flex h-9 items-center gap-1.5 border-b border-separator/70 px-3.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-caption font-medium text-tertiary">NeoTask</span>
      </div>
      <div className="grid grid-cols-[150px_1fr_150px]">
        <div className="space-y-0.5 border-r border-separator/70 bg-canvas/60 p-2.5">
          <p className="px-2 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.04em] text-tertiary">My lists</p>
          {lists.map(l => (
            <div key={l.name} className={cx('flex items-center gap-2 rounded-md px-2 py-1.5 text-caption', l.active ? 'bg-fill/[0.16] font-semibold' : 'text-label/90')}>
              <Ring value={l.pct} size={16} stroke={2.5} />
              <span className="flex-1 truncate">{l.name}</span>
              <span className="tabular text-tertiary">{l.open}</span>
            </div>
          ))}
        </div>
        <div className="p-4">
          <p className="text-title3">This week</p>
          <p className="text-caption text-secondary"><span className="font-semibold text-label">3</span> open · 2 completed</p>
          <ProgressBar value={40} label="" className="mt-2.5 h-1" />
          <ul className="mt-3 overflow-hidden rounded-[10px] bg-canvas/70 dark:bg-white/[0.04]">
            {tasks.map(t => (
              <li key={t.text} className="flex items-center gap-2.5 pl-2.5">
                <span className={cx('grid size-3.5 shrink-0 place-items-center rounded-full border-[1.5px]', t.done ? 'border-tint bg-tint text-tint-ink' : 'border-tertiary/60')}>
                  {t.done ? <Check className="size-2" style={{strokeWidth: 4}} /> : null}
                </span>
                <span className={cx('flex-1 truncate py-2 pr-2 text-caption hairline', t.done && 'text-secondary line-through')}>{t.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 border-l border-separator/70 p-3">
          <div className="flex flex-col items-center rounded-[10px] bg-canvas/70 py-3 dark:bg-white/[0.04]">
            <Ring value={40} size={54} stroke={6}><span className="tabular text-footnote font-semibold">40%</span></Ring>
            <span className="mt-1.5 text-[10px] text-secondary">2 of 5 done</span>
          </div>
          <div className="rounded-[10px] bg-canvas/70 p-2.5 dark:bg-white/[0.04]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.04em] text-tertiary">Added this week</p>
            <div className="mt-2 flex h-12 items-end gap-1">
              {bars.map((b, i) => <span key={i} className={cx('flex-1 rounded-[3px]', i === bars.length - 1 ? 'bg-tint' : 'bg-tint/35')} style={{height: `${(b / 6) * 100}%`}} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
