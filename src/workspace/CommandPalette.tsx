import {useEffect, useId, useMemo, useRef, useState, type ReactNode} from 'react';
import {CircleCheck, Circle, CornerDownLeft, List, LogOut, Moon, Plus, Search, Settings, Sun, SquarePen} from 'lucide-react';
import {cx} from '../ui/cx';
import {matches, openCount, type TaskList} from '../model';

type Item = {id: string; group: string; label: string; detail?: string; icon: ReactNode; run: () => void};

/** ⌘K search: jump to any list or task, or run a command, from the keyboard. */
export function CommandPalette({open, onClose, lists, current, onOpenList, onNewList, onNewTask, onToggleTheme, isDark, onSettings, onSignOut}: {
  open: boolean; onClose: () => void; lists: TaskList[]; current?: TaskList;
  onOpenList: (id: string) => void; onNewList: () => void; onNewTask: () => void;
  onToggleTheme: () => void; isDark: boolean; onSettings: () => void; onSignOut: () => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setQuery(''); setActive(0);
    requestAnimationFrame(() => input.current?.focus());
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; opener?.focus?.(); };
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const q = query.trim();
    const commands: Item[] = [
      ...(current ? [{id: 'new-task', group: 'Actions', label: `New task in “${current.name}”`, icon: <SquarePen />, run: onNewTask}] : []),
      {id: 'new-list', group: 'Actions', label: 'New list', icon: <Plus />, run: onNewList},
      {id: 'theme', group: 'Actions', label: isDark ? 'Switch to light appearance' : 'Switch to dark appearance', icon: isDark ? <Sun /> : <Moon />, run: onToggleTheme},
      {id: 'settings', group: 'Actions', label: 'Settings', icon: <Settings />, run: onSettings},
      {id: 'sign-out', group: 'Actions', label: 'Sign out', icon: <LogOut />, run: onSignOut},
    ];
    const listItems: Item[] = lists.map(l => ({
      id: 'list-' + l.id, group: 'Lists', label: l.name, detail: `${openCount(l.tasks)} open`, icon: <List />, run: () => onOpenList(l.id),
    }));
    if (!q) return [...listItems.slice(0, 6), ...commands];
    const taskItems: Item[] = lists.flatMap(l => l.tasks.filter(t => matches(t.text, q)).map(t => ({
      id: 'task-' + t.id, group: 'Tasks', label: t.text, detail: l.name,
      icon: t.done ? <CircleCheck className="text-tint" /> : <Circle />, run: () => onOpenList(l.id),
    }))).slice(0, 12);
    return [...listItems.filter(i => matches(i.label, q)), ...taskItems, ...commands.filter(c => matches(c.label, q))];
  }, [query, lists, current, isDark, onNewTask, onNewList, onToggleTheme, onSettings, onSignOut, onOpenList]);

  useEffect(() => { setActive(a => Math.min(a, Math.max(0, items.length - 1))); }, [items.length]);
  useEffect(() => { document.getElementById(`${listId}-${active}`)?.scrollIntoView({block: 'nearest'}); }, [active, listId]);

  if (!open) return null;
  const choose = (item: Item) => { onClose(); item.run(); };

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-black/25" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Search" className="relative w-full max-w-[600px] animate-rise overflow-hidden rounded-[16px] material-thick shadow-window">
        <div className="flex items-center gap-3 border-b border-separator/70 px-4">
          <Search className="size-5 shrink-0 text-tertiary" aria-hidden />
          <input
            ref={input}
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={e => {
              if (e.key === 'Escape') { e.preventDefault(); onClose(); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % Math.max(1, items.length)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a - 1 + items.length) % Math.max(1, items.length)); }
              else if (e.key === 'Enter' && items[active]) { e.preventDefault(); choose(items[active]); }
              else if (e.key === 'Tab') e.preventDefault();
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            aria-label="Search lists, tasks and actions"
            placeholder="Search lists, tasks and actions"
            className="h-14 flex-1 bg-transparent text-callout text-label outline-none placeholder:text-tertiary focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <kbd className="hidden rounded-md bg-fill/[0.12] px-1.5 py-0.5 font-sans text-caption text-secondary sm:block">esc</kbd>
        </div>
        <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(420px,55vh)] overflow-y-auto p-2">
          {items.length === 0 ? (
            <li className="px-3 py-8 text-center text-subhead text-secondary">No results for “{query.trim()}”</li>
          ) : items.map((item, i) => {
            const heading = item.group !== lastGroup ? item.group : '';
            lastGroup = item.group;
            return (
              <li key={item.id} role="presentation">
                {heading ? <p className="px-3 pb-1 pt-2.5 text-micro uppercase text-tertiary first:pt-1" role="presentation">{heading}</p> : null}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(item)}
                  className={cx('flex cursor-default items-center gap-3 rounded-[10px] px-3 py-2 text-subhead [&_svg]:size-[17px]', i === active ? 'bg-tint text-tint-ink' : 'text-label')}
                >
                  <span className={cx('shrink-0', i === active ? 'text-tint-ink [&_svg]:!text-tint-ink' : 'text-secondary')}>{item.icon}</span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.detail ? <span className={cx('shrink-0 truncate text-caption', i === active ? 'text-tint-ink/80' : 'text-tertiary')}>{item.detail}</span> : null}
                  {i === active ? <CornerDownLeft className="shrink-0 !size-3.5" aria-hidden /> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
