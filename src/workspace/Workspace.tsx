import {useCallback, useEffect, useState, type ReactNode} from 'react';
import type {Session, SupabaseClient} from '@supabase/supabase-js';
import {ChevronDown, ChevronRight, CircleAlert, LayoutGrid, LogOut, Moon, PanelRight, Plus, Search, Settings, Sun} from 'lucide-react';
import {Button, IconButton} from '../ui/Button';
import {Dialog} from '../ui/Dialog';
import {LogoMark, Wordmark} from '../ui/Logo';
import {Ring} from '../ui/Progress';
import {Skeleton} from '../ui/Skeleton';
import {cx} from '../ui/cx';
import {useTheme} from '../ui/theme';
import {displayName, firstName, initials, openCount, progress, type TaskList} from '../model';
import {useWorkspace, type WorkspaceApi} from './useWorkspace';
import {Overview} from './Overview';
import {ListView} from './ListView';
import {NewListDialog} from './ListDialogs';
import {CommandPalette} from './CommandPalette';
import {SettingsDialog} from './SettingsDialog';

/** The selected list lives in the URL (?list=…) so a refresh or the back button keeps your place. */
function useSelectedList() {
  const read = () => new URLSearchParams(window.location.search).get('list') ?? '';
  const [id, setId] = useState(read);
  useEffect(() => {
    const onPop = () => setId(read());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const select = useCallback((next: string, replace = false) => {
    const url = next ? '?list=' + encodeURIComponent(next) : window.location.pathname;
    if (replace) window.history.replaceState(null, '', url); else window.history.pushState(null, '', url);
    setId(next);
    window.scrollTo({top: 0});
  }, []);
  return [id, select] as const;
}

function useStoredFlag(key: string, initial: boolean) {
  const [value, setValue] = useState(() => { try { const v = localStorage.getItem(key); return v === null ? initial : v === '1'; } catch { return initial; } });
  const set = (v: boolean) => { setValue(v); try { localStorage.setItem(key, v ? '1' : '0'); } catch { /* ignore */ } };
  return [value, set] as const;
}

export function Workspace({client, session}: {client: SupabaseClient; session: Session}) {
  const api = useWorkspace(client, session.user.id);
  const [selectedId, select] = useSelectedList();
  const [creating, setCreating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [insights, setInsights] = useStoredFlag('neotask-insights', true);
  const [user, setUser] = useState(session.user);
  const theme = useTheme();
  const selected = api.lists.find(l => l.id === selectedId);

  useEffect(() => setUser(session.user), [session.user]);

  // An id that isn't one of this user's lists (mistyped, deleted, or someone else's) falls back to the overview.
  useEffect(() => { if (!api.loading && selectedId && !selected) select('', true); }, [api.loading, selectedId, selected, select]);

  // ⌘K / Ctrl+K opens search; "/" jumps to the add-task field; "N" starts a new list.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(o => !o); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('[role="dialog"]')) return;
      if (e.key === '/') { const field = document.getElementById('new-task'); if (field) { e.preventDefault(); field.focus(); } }
      if (e.key.toLowerCase() === 'n') { e.preventDefault(); setCreating(true); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const signOut = useCallback(async () => {
    setSigningOut(true);
    api.flushDeletes();
    window.history.replaceState(null, '', window.location.pathname);
    const {error} = await client.auth.signOut();
    if (error) setSigningOut(false);
  }, [api, client]);

  const go = (id: string) => { setMenuOpen(false); select(id); };
  const name = displayName(user);

  const search = (
    <button
      type="button"
      onClick={() => setPaletteOpen(true)}
      className="flex h-8 w-full items-center gap-2 rounded-lg bg-fill/[0.1] px-2.5 text-left text-subhead text-tertiary transition-colors hover:bg-fill/[0.14]"
    >
      <Search className="size-4" aria-hidden />
      <span className="flex-1">Search</span>
      <kbd className="rounded bg-surface/80 px-1.5 font-sans text-caption text-tertiary shadow-card dark:bg-raised">⌘K</kbd>
    </button>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="material sticky top-0 hidden h-dvh flex-col border-r border-separator/70 lg:flex" aria-label="Lists">
        <div className="flex items-center justify-between px-4 pb-3 pt-4">
          <Wordmark />
        </div>
        <div className="px-3 pb-2">{search}</div>
        <Nav api={api} selectedId={selected?.id ?? ''} onSelect={go} onNewList={() => setCreating(true)} />
        <Account name={name} email={user.email ?? ''} initials={initials(user)} onSettings={() => setSettingsOpen(true)} onSignOut={signOut} signingOut={signingOut} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="material sticky top-0 z-30 flex h-[52px] items-center gap-2 border-b border-separator/70 px-3 sm:px-5">
          <LogoMark className="size-7 shrink-0 lg:hidden" />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            className="flex min-w-0 items-center gap-1 rounded-lg px-2 py-1.5 text-left text-headline hover:bg-fill/10 lg:hidden"
          >
            <span className="truncate">{selected ? selected.name : 'Overview'}</span>
            <ChevronDown className="size-4 shrink-0 text-secondary" aria-hidden />
            <span className="sr-only">, switch list</span>
          </button>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-subhead lg:flex">
            {selected ? (
              <>
                <button type="button" onClick={() => select('')} className="rounded-md px-1.5 py-0.5 text-secondary hover:bg-fill/10 hover:text-label">Overview</button>
                <ChevronRight className="size-3.5 shrink-0 text-tertiary" aria-hidden />
                <span className="truncate font-semibold" aria-current="page">{selected.name}</span>
              </>
            ) : <span className="px-1.5 font-semibold" aria-current="page">Overview</span>}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <IconButton label="Search" onClick={() => setPaletteOpen(true)} className="lg:hidden"><Search /></IconButton>
            {selected ? (
              <IconButton
                label={insights ? 'Hide details' : 'Show details'}
                aria-pressed={insights}
                onClick={() => setInsights(!insights)}
                className={cx('hidden xl:inline-flex', insights && 'bg-fill/[0.12] text-label')}
              >
                <PanelRight />
              </IconButton>
            ) : null}
            <IconButton label={theme.isDark ? 'Switch to light appearance' : 'Switch to dark appearance'} onClick={theme.toggle}>{theme.isDark ? <Sun /> : <Moon />}</IconButton>
            <IconButton label="New list" onClick={() => setCreating(true)} className="lg:hidden"><Plus /></IconButton>
            <Button size="sm" variant="secondary" onClick={() => setCreating(true)} className="hidden lg:inline-flex"><Plus aria-hidden />New list</Button>
          </div>
        </header>

        <main id="main" className="flex-1">
          {api.loadError ? (
            <div className="mx-auto max-w-[560px] px-4 pt-16 text-center">
              <CircleAlert className="mx-auto size-9 text-danger" aria-hidden />
              <h1 className="mt-4 text-title2">Couldn’t load your lists</h1>
              <p className="mt-2 text-secondary">{api.loadError}</p>
              <Button className="mt-6" onClick={() => void api.reload()}>Try again</Button>
            </div>
          ) : selected ? (
            <ListView key={selected.id} list={selected} api={api} showInsights={insights} onDeleted={() => select('', true)} />
          ) : (
            <Overview lists={api.lists} loading={api.loading} name={firstName(user)} onOpen={go} onNewList={() => setCreating(true)} />
          )}
        </main>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Lists">
        <div className="-mx-2">
          <Nav api={api} selectedId={selected?.id ?? ''} onSelect={go} onNewList={() => { setMenuOpen(false); setCreating(true); }} compact />
        </div>
        <div className="-mx-5 -mb-5 mt-4 border-t border-separator sm:-mx-6 sm:-mb-6">
          <Account name={name} email={user.email ?? ''} initials={initials(user)} onSettings={() => { setMenuOpen(false); setSettingsOpen(true); }} onSignOut={signOut} signingOut={signingOut} />
        </div>
      </Dialog>

      <NewListDialog open={creating} api={api} onClose={() => setCreating(false)} onCreated={id => select(id)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        lists={api.lists}
        current={selected}
        onOpenList={go}
        onNewList={() => setCreating(true)}
        onNewTask={() => setTimeout(() => document.getElementById('new-task')?.focus(), 50)}
        onToggleTheme={theme.toggle}
        isDark={theme.isDark}
        onSettings={() => setSettingsOpen(true)}
        onSignOut={signOut}
      />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        client={client}
        user={user}
        onUserChange={setUser}
        signingOut={signingOut}
        onSignOut={signOut}
      />
    </div>
  );
}

function Nav({api, selectedId, onSelect, onNewList, compact}: {
  api: WorkspaceApi; selectedId: string; onSelect: (id: string) => void; onNewList: () => void; compact?: boolean;
}) {
  return (
    <nav className={cx('min-h-0 flex-1 overflow-y-auto pb-3', compact ? '' : 'px-3')}>
      <NavItem active={!selectedId} onClick={() => onSelect('')} icon={<span className="grid size-[22px] place-items-center rounded-md bg-tint text-tint-ink"><LayoutGrid className="size-[13px]" aria-hidden /></span>}>
        <span className="flex-1">Overview</span>
      </NavItem>
      <div className="mb-1 mt-5 flex items-center justify-between pl-2.5 pr-1">
        <h2 className="text-micro uppercase text-tertiary">My lists</h2>
        <IconButton label="New list" onClick={onNewList} className="size-7 [&_svg]:size-4"><Plus /></IconButton>
      </div>
      {api.loading ? (
        <div className="space-y-2 px-2.5 py-1">{[0, 1, 2].map(i => <Skeleton key={i} className="h-6 w-full" />)}</div>
      ) : api.lists.length === 0 ? (
        <p className="px-2.5 py-2 text-footnote text-tertiary">No lists yet.</p>
      ) : (
        <ul className="space-y-px">
          {api.lists.map(l => <li key={l.id}><ListLink list={l} active={l.id === selectedId} onClick={() => onSelect(l.id)} /></li>)}
        </ul>
      )}
    </nav>
  );
}

function ListLink({list, active, onClick}: {list: TaskList; active: boolean; onClick: () => void}) {
  const open = openCount(list.tasks);
  return (
    <NavItem active={active} onClick={onClick} icon={<Ring value={progress(list.tasks)} size={22} stroke={3} />}>
      <span className="min-w-0 flex-1 truncate">{list.name}</span>
      <span className={cx('tabular text-footnote', active ? 'text-label/70' : 'text-tertiary')} aria-label={`${open} open`}>{open || ''}</span>
    </NavItem>
  );
}

function NavItem({active, onClick, icon, children}: {active: boolean; onClick: () => void; icon: ReactNode; children: ReactNode}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-callout transition-colors lg:h-8 lg:text-subhead',
        active ? 'bg-fill/[0.16] font-semibold text-label' : 'text-label/90 hover:bg-fill/[0.08]',
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Account({name, email, initials, onSettings, onSignOut, signingOut}: {
  name: string; email: string; initials: string; onSettings: () => void; onSignOut: () => void; signingOut: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 border-t border-separator/70 px-3 py-3">
      <button type="button" onClick={onSettings} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 text-left hover:bg-fill/[0.08]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-b from-tint/80 to-tint text-footnote font-semibold text-tint-ink" aria-hidden>{initials}</span>
        <span className="min-w-0">
          <span className="block truncate text-subhead font-semibold">{name}</span>
          <span className="block truncate text-caption text-tertiary" title={email}>{email}</span>
        </span>
      </button>
      <IconButton label="Settings" onClick={onSettings} className="size-8"><Settings /></IconButton>
      <IconButton label="Sign out" onClick={onSignOut} disabled={signingOut} className="size-8"><LogOut /></IconButton>
    </div>
  );
}
