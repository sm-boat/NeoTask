import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Check, ChevronDown, CircleCheck, Pencil, Plus, Trash2, X} from 'lucide-react';
import {Button, IconButton} from '../ui/Button';
import {Dialog} from '../ui/Dialog';
import {Input} from '../ui/Field';
import {ProgressBar} from '../ui/Progress';
import {Segmented} from '../ui/Segmented';
import {cx} from '../ui/cx';
import {dbError, openCount, progress, sortTasks, visibleTasks, type Filter, type Task, type TaskList} from '../model';
import type {WorkspaceApi} from './useWorkspace';
import {RenameListDialog} from './ListDialogs';
import {Insights} from './Insights';

export function ListView({list, api, showInsights, onDeleted}: {list: TaskList; api: WorkspaceApi; showInsights: boolean; onDeleted: () => void}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [doneOpen, setDoneOpen] = useState(true);

  const open = openCount(list.tasks);
  const done = list.tasks.length - open;
  const pct = progress(list.tasks);
  const sorted = sortTasks(list.tasks);
  const openTasks = sorted.filter(t => !t.done);
  const doneTasks = sorted.filter(t => t.done);
  const filtered = visibleTasks(sorted, filter);

  return (
    <div className={cx('mx-auto w-full px-4 pb-28 pt-6 sm:px-8 sm:pt-9', showInsights ? 'max-w-[1240px] xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10' : 'max-w-[900px]')}>
      <div className="min-w-0">
        <header className="mb-6">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-title1 sm:text-large-title">{list.name}</h1>
              <p className="tabular mt-1 text-body text-secondary">
                {list.tasks.length === 0 ? 'No tasks yet' : <><span className="font-semibold text-label">{open}</span> open · {done} completed</>}
              </p>
            </div>
            <div className={cx('flex shrink-0 items-center gap-0.5 pt-1', showInsights && 'xl:hidden')}>
              <IconButton label="Rename list" onClick={() => setRenaming(true)}><Pencil /></IconButton>
              <IconButton label="Delete list" tone="danger" onClick={() => setDeleting(true)}><Trash2 /></IconButton>
            </div>
          </div>
          {list.tasks.length ? (
            <div className={cx('mt-4 flex items-center gap-3', showInsights && 'xl:hidden')}>
              <ProgressBar value={pct} label={`${list.name}: ${pct}% complete`} className="flex-1" />
              <span className="tabular w-10 text-right text-footnote font-medium text-secondary">{pct}%</span>
            </div>
          ) : null}
        </header>

        <AddTask list={list} api={api} />

        {list.tasks.length ? (
          <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label="Show tasks"
              value={filter}
              onChange={setFilter}
              className="w-full sm:w-[300px]"
              options={[{value: 'all', label: 'All', count: list.tasks.length}, {value: 'open', label: 'Open', count: open}, {value: 'done', label: 'Done', count: done}]}
            />
            {done ? <Button variant="plain" size="sm" onClick={() => setClearing(true)} className={cx(showInsights && 'xl:hidden')}>Clear completed</Button> : null}
          </div>
        ) : null}

        {list.tasks.length === 0 ? (
          <Empty title="Nothing on this list yet" body="Type a task above and press Return to add it." className="mt-6" />
        ) : filter === 'all' ? (
          <>
            {openTasks.length ? <TaskGroup tasks={openTasks} api={api} /> : <Empty title="All done" body="Every task on this list is complete." icon />}
            {doneTasks.length ? (
              <section className="mt-7">
                <button
                  type="button"
                  onClick={() => setDoneOpen(o => !o)}
                  aria-expanded={doneOpen}
                  className="mb-2 flex items-center gap-1.5 px-1 text-micro uppercase text-secondary hover:text-label"
                >
                  <ChevronDown className={cx('size-4 transition-transform duration-200', !doneOpen && '-rotate-90')} aria-hidden />
                  Completed <span className="tabular text-tertiary">{doneTasks.length}</span>
                </button>
                {doneOpen ? <TaskGroup tasks={doneTasks} api={api} /> : null}
              </section>
            ) : null}
          </>
        ) : filtered.length ? (
          <TaskGroup tasks={filtered} api={api} />
        ) : (
          <Empty title={filter === 'open' ? 'Nothing open' : 'Nothing completed yet'} body={filter === 'open' ? 'Every task on this list is complete.' : 'Tick a task to mark it done.'} icon={filter === 'open'} />
        )}

        <p className="mt-6 hidden text-center text-caption text-tertiary lg:block">
          Press <kbd className="font-sans font-semibold">/</kbd> to add a task · <kbd className="font-sans font-semibold">⌘K</kbd> to search
        </p>
      </div>

      {showInsights ? (
        <Insights
          list={list}
          className="sticky top-[76px] hidden self-start xl:block"
          onRename={() => setRenaming(true)}
          onClear={() => setClearing(true)}
          onDelete={() => setDeleting(true)}
        />
      ) : null}

      <RenameListDialog open={renaming} list={list} api={api} onClose={() => setRenaming(false)} />

      <Dialog
        open={deleting}
        onClose={() => setDeleting(false)}
        locked={api.isPending(list.id)}
        title={`Delete “${list.name}”?`}
        description={list.tasks.length ? `This permanently deletes the list and its ${list.tasks.length} ${list.tasks.length === 1 ? 'task' : 'tasks'}. You can’t undo this.` : 'This permanently deletes the list. You can’t undo this.'}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" disabled={api.isPending(list.id)} onClick={() => setDeleting(false)}>Cancel</Button>
          <Button
            variant="destructive" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" loading={api.isPending(list.id)}
            onClick={async () => { if (await api.deleteList(list)) { setDeleting(false); onDeleted(); } }}
          >
            Delete list
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={clearing}
        onClose={() => setClearing(false)}
        title="Clear completed tasks?"
        description={`This deletes the ${done} completed ${done === 1 ? 'task' : 'tasks'} on this list.`}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" onClick={() => setClearing(false)}>Cancel</Button>
          <Button variant="destructive" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" onClick={() => { setClearing(false); void api.clearCompleted(list); }}>Clear {done}</Button>
        </div>
      </Dialog>
    </div>
  );
}

function AddTask({list, api}: {list: TaskList; api: WorkspaceApi}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(''); setError(''); }, [list.id]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) { setError('Type a task first.'); input.current?.focus(); return; }
    setError('');
    const value = text;
    setText('');
    input.current?.focus();
    try {
      // The task appears at once; if saving fails it is removed again and the text restored.
      if (!(await api.addTask(list, value))) setText(t => t || value);
    } catch (err) {
      setText(value);
      setError(dbError(err));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className={cx('flex items-center gap-2 rounded-card bg-surface p-1.5 pl-4 shadow-card transition-shadow focus-within:shadow-[0_0_0_2px_rgb(var(--tint))]', error && 'shadow-[0_0_0_1.5px_rgb(var(--danger))]')}>
        <Plus className="size-5 shrink-0 text-tint" aria-hidden />
        <label htmlFor="new-task" className="sr-only">New task</label>
        <input
          ref={input}
          id="new-task"
          value={text}
          maxLength={500}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="Add a task"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? 'new-task-error' : undefined}
          onChange={e => { setText(e.target.value); if (error) setError(''); }}
          className="h-11 min-w-0 flex-1 bg-transparent text-body-lg text-label outline-none placeholder:text-tertiary sm:text-body"
        />
        <Button type="submit" size="md" disabled={!text.trim()}>Add</Button>
      </div>
      {error ? <p id="new-task-error" role="alert" className="mt-2 px-1 text-footnote text-danger">{error}</p> : null}
    </form>
  );
}

function TaskGroup({tasks, api}: {tasks: Task[]; api: WorkspaceApi}) {
  return (
    <ul className="overflow-hidden rounded-card bg-surface shadow-card">
      {tasks.map(t => <TaskRow key={t.id} task={t} api={api} />)}
    </ul>
  );
}

function TaskRow({task, api}: {task: Task; api: WorkspaceApi}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [error, setError] = useState('');
  const temp = task.id.startsWith('temp-');
  const busy = api.isPending(task.id);

  function startEdit() { setDraft(task.text); setError(''); setEditing(true); }

  async function save(e?: FormEvent) {
    e?.preventDefault();
    if (!draft.trim()) { setError('A task can’t be empty.'); return; }
    try {
      if (await api.editTask(task, draft)) setEditing(false);
    } catch (err) {
      setError(dbError(err));
    }
  }

  if (editing) {
    return (
      <li className="hairline last:shadow-none">
        <form onSubmit={save} className="flex items-center gap-2 px-3 py-2">
          <label htmlFor={'edit-' + task.id} className="sr-only">Edit task</label>
          <Input
            id={'edit-' + task.id}
            autoFocus
            onFocus={e => e.currentTarget.select()}
            value={draft}
            maxLength={500}
            invalid={!!error}
            aria-describedby={error ? 'edit-error-' + task.id : undefined}
            onChange={e => { setDraft(e.target.value); setError(''); }}
            onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setEditing(false); } }}
            className="h-10"
          />
          <IconButton label="Save task" type="submit" className="text-tint hover:text-tint"><Check /></IconButton>
          <IconButton label="Cancel editing" onClick={() => setEditing(false)}><X /></IconButton>
        </form>
        {error ? <p id={'edit-error-' + task.id} role="alert" className="-mt-1 px-4 pb-2 text-footnote text-danger">{error}</p> : null}
      </li>
    );
  }

  return (
    <li className={cx('group flex min-h-[50px] items-center gap-3 pl-3.5 pr-2', temp && 'opacity-60')}>
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? `Mark “${task.text}” as not done` : `Mark “${task.text}” as done`}
        disabled={temp || busy}
        onClick={() => void api.toggleTask(task)}
        className="-m-2 grid size-11 shrink-0 place-items-center rounded-full"
      >
        <span className={cx(
          'grid size-[22px] place-items-center rounded-full border-[1.5px] transition-colors duration-150',
          task.done ? 'border-tint bg-tint text-tint-ink' : 'border-tertiary/60 group-hover:border-tint',
        )}>
          {task.done ? <Check className="size-3.5 animate-pop" style={{strokeWidth: 3}} aria-hidden /> : null}
        </span>
      </button>
      {/* The separator starts at the text, not the checkbox, like grouped lists on iOS. */}
      <span className="flex min-w-0 flex-1 items-center gap-2 self-stretch hairline group-last:shadow-none">
        <span
          onDoubleClick={() => !temp && startEdit()}
          className={cx('min-w-0 flex-1 break-words py-3 text-body-lg leading-snug transition-colors sm:text-body', task.done ? 'text-secondary line-through decoration-secondary/50' : 'text-label')}
        >
          {task.text}
        </span>
        <span className="flex shrink-0 items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          <IconButton label={`Edit “${task.text}”`} disabled={temp || busy} onClick={startEdit}><Pencil /></IconButton>
          <IconButton label={`Delete “${task.text}”`} tone="danger" disabled={temp || busy} onClick={() => api.deleteTask(task)}><Trash2 /></IconButton>
        </span>
      </span>
    </li>
  );
}

function Empty({title, body, icon, className}: {title: string; body: string; icon?: boolean; className?: string}) {
  return (
    <div className={cx('rounded-card bg-surface px-6 py-12 text-center shadow-card', className)}>
      {icon ? <CircleCheck className="mx-auto mb-3 size-9 text-tint" aria-hidden /> : null}
      <p className="text-headline">{title}</p>
      <p className="mt-1 text-subhead text-secondary">{body}</p>
    </div>
  );
}
