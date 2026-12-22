import type {ReactNode} from 'react';
import {Pencil, Trash2, Eraser, ChevronRight} from 'lucide-react';
import {Ring} from '../ui/Progress';
import {DayBars} from '../ui/BarChart';
import {cx} from '../ui/cx';
import {addedPerDay, ago, openCount, progress, sortTasks, type TaskList} from '../model';

const dateFmt = new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'short', year: 'numeric'});

/** Right-hand details pane for a list: progress, recent activity, facts and list actions. */
export function Insights({list, onRename, onClear, onDelete, className}: {
  list: TaskList; onRename: () => void; onClear: () => void; onDelete: () => void; className?: string;
}) {
  const total = list.tasks.length;
  const open = openCount(list.tasks);
  const done = total - open;
  const pct = progress(list.tasks);
  const oldestOpen = sortTasks(list.tasks).find(t => !t.done);
  const latest = [...list.tasks].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

  return (
    <aside aria-label="List details" className={cx('space-y-4', className)}>
      <section className="rounded-card bg-surface p-5 shadow-card">
        <div className="flex items-center gap-4">
          <Ring value={pct} size={84} stroke={9} label={`${pct}% complete`}>
            <span className="tabular text-title3">{pct}<span className="text-footnote text-secondary">%</span></span>
          </Ring>
          <div>
            <p className="text-headline">{total ? (open ? `${open} to go` : 'All done') : 'No tasks yet'}</p>
            <p className="text-footnote text-secondary">{total ? `${done} of ${total} completed` : 'Add a task to get started'}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[['Open', open, true], ['Done', done, false], ['Total', total, false]].map(([k, v, accent]) => (
            <div key={String(k)} className="rounded-xl bg-fill/[0.07] py-2.5">
              <dt className="text-caption text-secondary">{k}</dt>
              <dd className={cx('tabular text-title3', accent ? 'text-tint' : '')}>{v as number}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-card">
        <h2 className="mb-3 text-micro uppercase text-tertiary">Added this week</h2>
        <DayBars data={addedPerDay(list.tasks)} label="Tasks added in the last 7 days" />
      </section>

      <section className="overflow-hidden rounded-card bg-surface shadow-card">
        <dl className="text-subhead">
          <Fact label="Created" value={`${dateFmt.format(new Date(list.created_at))}`} />
          <Fact label="Last added" value={latest ? ago(latest.created_at) : '—'} />
          <Fact label="Oldest open" value={oldestOpen ? oldestOpen.text : 'Nothing open'} hint={oldestOpen ? ago(oldestOpen.created_at) : undefined} />
        </dl>
      </section>

      <section className="overflow-hidden rounded-card bg-surface shadow-card">
        <Action icon={<Pencil />} onClick={onRename}>Rename list</Action>
        <Action icon={<Eraser />} onClick={onClear} disabled={!done}>Clear completed{done ? ` (${done})` : ''}</Action>
        <Action icon={<Trash2 />} onClick={onDelete} danger>Delete list</Action>
      </section>
    </aside>
  );
}

function Fact({label, value, hint}: {label: string; value: string; hint?: string}) {
  return (
    <div className="ml-4 flex items-baseline gap-3 py-2.5 pr-4 hairline last:shadow-none">
      <dt className="shrink-0 text-secondary">{label}</dt>
      <dd className="min-w-0 flex-1 text-right">
        <span className="line-clamp-2 break-words">{value}</span>
        {hint ? <span className="block text-caption text-tertiary">{hint}</span> : null}
      </dd>
    </div>
  );
}

function Action({icon, children, onClick, danger, disabled}: {icon: ReactNode; children: ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'group flex w-full items-center gap-3 pl-4 text-left text-subhead transition-colors hover:bg-fill/[0.06] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[17px]',
        danger ? 'text-danger' : 'text-label',
      )}
    >
      <span className={danger ? '' : 'text-tint'}>{icon}</span>
      <span className="flex flex-1 items-center justify-between py-2.5 pr-3 hairline group-last:shadow-none">
        {children}
        {danger ? null : <ChevronRight className="text-tertiary" aria-hidden />}
      </span>
    </button>
  );
}
