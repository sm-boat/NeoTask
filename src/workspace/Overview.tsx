import {ArrowRight, ListPlus, Plus} from 'lucide-react';
import {Button} from '../ui/Button';
import {ProgressBar, Ring} from '../ui/Progress';
import {DayBars} from '../ui/BarChart';
import {Skeleton} from '../ui/Skeleton';
import {addedPerDay, ago, greeting, openCount, progress, sortTasks, type TaskList} from '../model';

const today = () => new Intl.DateTimeFormat(undefined, {weekday: 'long', day: 'numeric', month: 'long'}).format(new Date());

export function Overview({lists, loading, name, onOpen, onNewList}: {
  lists: TaskList[]; loading: boolean; name: string; onOpen: (id: string) => void; onNewList: () => void;
}) {
  const all = lists.flatMap(l => l.tasks);
  const open = openCount(all);
  const done = all.length - open;
  const pct = progress(all);
  const week = addedPerDay(all);
  const waiting = lists
    .flatMap(l => l.tasks.filter(t => !t.done).map(t => ({task: t, list: l})))
    .sort((a, b) => a.task.created_at.localeCompare(b.task.created_at))
    .slice(0, 5);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-24 pt-6 sm:px-8 sm:pt-9">
      <header className="mb-7">
        <p className="text-footnote font-semibold uppercase tracking-[0.04em] text-tint">{today()}</p>
        <h1 className="mt-1 text-title1 sm:text-large-title">{greeting(new Date().getHours())}{name ? `, ${name}` : ''}</h1>
        {!loading && lists.length ? (
          <p className="mt-1 text-body text-secondary">
            {open
              ? <>You have <span className="font-semibold text-label">{open}</span> {open === 1 ? 'task' : 'tasks'} open across {lists.length} {lists.length === 1 ? 'list' : 'lists'}.</>
              : 'Everything is done. Nice work.'}
          </p>
        ) : null}
      </header>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <Skeleton className="h-48 rounded-card" />
          <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-40 rounded-card" /><Skeleton className="h-40 rounded-card" /></div>
        </div>
      ) : lists.length === 0 ? (
        <section className="rounded-card bg-surface px-6 py-14 text-center shadow-card">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-tint/10 text-tint"><ListPlus className="size-7" aria-hidden /></span>
          <h2 className="mt-5 text-title3">Create your first list</h2>
          <p className="mx-auto mt-2 max-w-sm text-body text-secondary">Lists keep related tasks together. Start with one, like “This week” or “Groceries”.</p>
          <Button size="lg" className="mt-7" onClick={onNewList}><Plus aria-hidden />New list</Button>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] xl:gap-6">
          <div className="space-y-4">
            <section aria-label="Overall progress" className="rounded-card bg-surface p-5 shadow-card">
              <div className="flex items-center gap-5">
                <Ring value={pct} size={96} stroke={10} label={`${pct}% of all tasks complete`}>
                  <span className="tabular text-title2">{pct}<span className="text-subhead text-secondary">%</span></span>
                </Ring>
                <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3">
                  <Stat label="Open" value={open} accent />
                  <Stat label="Completed" value={done} />
                  <Stat label="Lists" value={lists.length} />
                  <Stat label="All tasks" value={all.length} />
                </dl>
              </div>
            </section>

            <section className="rounded-card bg-surface p-5 shadow-card">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-micro uppercase text-tertiary">Added this week</h2>
                <span className="tabular text-caption text-secondary">{week.reduce((n, d) => n + d.count, 0)} tasks</span>
              </div>
              <DayBars data={week} label="Tasks added across all lists in the last 7 days" height={110} />
            </section>

            {waiting.length ? (
              <section className="overflow-hidden rounded-card bg-surface shadow-card">
                <h2 className="px-5 pb-1 pt-4 text-micro uppercase text-tertiary">Waiting longest</h2>
                <ul>
                  {waiting.map(({task, list}) => (
                    <li key={task.id}>
                      <button type="button" onClick={() => onOpen(list.id)} className="group flex w-full items-center gap-3 pl-5 text-left transition-colors hover:bg-fill/[0.06]">
                        <span className="size-2 shrink-0 rounded-full bg-tint/70" aria-hidden />
                        <span className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-4 hairline group-last:shadow-none">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-subhead">{task.text}</span>
                            <span className="block truncate text-caption text-tertiary">{list.name} · added {ago(task.created_at)}</span>
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-tertiary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <section aria-labelledby="lists-heading" className="order-first min-w-0 lg:order-none">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 id="lists-heading" className="text-micro uppercase text-tertiary">Your lists</h2>
              <Button variant="plain" size="sm" onClick={onNewList}><Plus aria-hidden />New list</Button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {lists.map(l => <ListCard key={l.id} list={l} onOpen={() => onOpen(l.id)} />)}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

function Stat({label, value, accent}: {label: string; value: number; accent?: boolean}) {
  return (
    <div>
      <dt className="text-caption text-secondary">{label}</dt>
      <dd className={'tabular text-title2 ' + (accent ? 'text-tint' : '')}>{value}</dd>
    </div>
  );
}

function ListCard({list, onOpen}: {list: TaskList; onOpen: () => void}) {
  const total = list.tasks.length;
  const open = openCount(list.tasks);
  const pct = progress(list.tasks);
  const preview = sortTasks(list.tasks).filter(t => !t.done).slice(0, 3);
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${list.name}: ${total ? `${open} open of ${total}` : 'no tasks yet'}`}
        className="flex h-full w-full flex-col rounded-card bg-surface p-4 text-left shadow-card transition-[box-shadow,transform] duration-200 hover:shadow-float active:scale-[0.99]"
      >
        <div className="flex w-full items-start gap-3">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-headline">{list.name}</span>
            <span className="tabular block text-footnote text-secondary">{total ? `${open} open · ${total - open} done` : 'No tasks yet'}</span>
          </span>
          <Ring value={pct} size={36} stroke={4} />
        </div>
        <ul className="mt-3 w-full space-y-1.5 sm:min-h-[66px]" aria-hidden>
          {preview.length ? preview.map(t => (
            <li key={t.id} className="flex items-center gap-2 text-footnote text-secondary">
              <span className="size-3.5 shrink-0 rounded-full border-[1.5px] border-tertiary/50" />
              <span className="truncate">{t.text}</span>
            </li>
          )) : <li className="text-footnote text-tertiary">{total ? 'All done' : 'Add your first task'}</li>}
        </ul>
        <div className="mt-3 flex w-full items-center gap-3" aria-hidden>
          <ProgressBar value={pct} label="" className="flex-1" />
          <span className="tabular text-caption text-tertiary">{pct}%</span>
        </div>
      </button>
    </li>
  );
}
