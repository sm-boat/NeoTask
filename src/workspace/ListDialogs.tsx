import {useEffect, useState, type FormEvent} from 'react';
import {Button} from '../ui/Button';
import {Dialog} from '../ui/Dialog';
import {Field} from '../ui/Field';
import {dbError, type TaskList} from '../model';
import type {WorkspaceApi} from './useWorkspace';

/** Shared form for naming a list: validates, shows the error inline and blocks double submits. */
function NameForm({initial, submitLabel, busy, onCancel, onSubmit}: {
  initial: string; submitLabel: string; busy: boolean; onCancel: () => void; onSubmit: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) { setError('Give your list a name.'); return; }
    try { await onSubmit(name); } catch (err) { setError(dbError(err)); }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field
        id="list-name" label="Name" autoFocus maxLength={100} placeholder="e.g. Groceries, Work, Weekend"
        value={name} error={error} announce
        onChange={e => { setName(e.target.value); setError(''); }}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" disabled={busy} onClick={onCancel}>Cancel</Button>
        <Button type="submit" size="lg" className="sm:h-9 sm:px-4 sm:text-subhead" loading={busy}>{submitLabel}</Button>
      </div>
    </form>
  );
}

export function NewListDialog({open, api, onClose, onCreated}: {open: boolean; api: WorkspaceApi; onClose: () => void; onCreated: (id: string) => void}) {
  const busy = api.isPending('new-list');
  const [key, setKey] = useState(0);
  useEffect(() => { if (open) setKey(k => k + 1); }, [open]);
  return (
    <Dialog open={open} onClose={onClose} locked={busy} title="New list" description="Group related tasks, like a project or a place.">
      <NameForm key={key} initial="" submitLabel="Create list" busy={busy} onCancel={onClose}
        onSubmit={async name => { const id = await api.createList(name); if (id) { onClose(); onCreated(id); } }} />
    </Dialog>
  );
}

export function RenameListDialog({open, list, api, onClose}: {open: boolean; list: TaskList; api: WorkspaceApi; onClose: () => void}) {
  const busy = api.isPending(list.id);
  return (
    <Dialog open={open} onClose={onClose} locked={busy} title="Rename list">
      <NameForm key={list.id + String(open)} initial={list.name} submitLabel="Save" busy={busy} onCancel={onClose}
        onSubmit={async name => { if (await api.renameList(list, name)) onClose(); }} />
    </Dialog>
  );
}
