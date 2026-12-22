import {useCallback, useEffect, useRef, useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {cleanText, dbError, type Task, type TaskList} from '../model';
import {useToast} from '../ui/Toast';

const SELECT = 'id,user_id,name,created_at,tasks(id,list_id,text,done,created_at)';
export const UNDO_MS = 5000;
const must = <T,>(r: {data: T; error: unknown}) => { if (r.error) throw r.error; return r.data; };

/**
 * Loads the signed-in user's lists once, then applies every change optimistically:
 * the screen updates immediately, and if the server rejects the change it is rolled
 * back and a message explains why. Row Level Security on the server decides what
 * each user can read or change; nothing here relies on hiding data in the browser.
 */
export function useWorkspace(client: SupabaseClient, userId: string) {
  const [lists, setLists] = useState<TaskList[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const pending = useRef(new Set<string>());
  const [, force] = useState(0);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoadError('');
    const {data, error} = await client.from('lists').select(SELECT).order('created_at').order('created_at', {referencedTable: 'tasks'});
    if (error) setLoadError(dbError(error));
    else setLists((data ?? []) as TaskList[]);
    setLoading(false);
  }, [client]);

  useEffect(() => { setLoading(true); void load(); }, [load, userId]);

  const mapList = (id: string, fn: (l: TaskList) => TaskList) => setLists(ls => ls.map(l => (l.id === id ? fn(l) : l)));
  const mapTask = (listId: string, taskId: string, fn: (t: Task) => Task | null) =>
    mapList(listId, l => ({...l, tasks: l.tasks.flatMap(t => (t.id === taskId ? (fn(t) ?? []) : [t]))}));

  /** Runs one server change; marks `key` busy so the same row can't be changed twice at once. */
  async function run<T>(key: string, work: () => Promise<T>, rollback?: () => void, done?: string): Promise<T | undefined> {
    pending.current.add(key); force(n => n + 1);
    try {
      const result = await work();
      if (done) toast('ok', done);
      return result;
    } catch (e) {
      rollback?.();
      toast('error', dbError(e));
      return undefined;
    } finally {
      pending.current.delete(key); force(n => n + 1);
    }
  }

  const isPending = (key: string) => pending.current.has(key);

  async function createList(rawName: string) {
    const name = cleanText(rawName, 100, 'List name');
    return run('new-list', async () => {
      const row = must(await client.from('lists').insert({name, user_id: userId}).select('id,user_id,name,created_at').single()) as Omit<TaskList, 'tasks'>;
      setLists(ls => [...ls, {...row, tasks: []}]);
      return row.id;
    }, undefined, 'List created');
  }

  async function renameList(list: TaskList, rawName: string) {
    const name = cleanText(rawName, 100, 'List name');
    if (name === list.name) return true;
    mapList(list.id, l => ({...l, name}));
    return (await run(list.id, async () => { must(await client.from('lists').update({name}).eq('id', list.id).select('id').single()); return true; },
      () => mapList(list.id, l => ({...l, name: list.name})), 'List renamed')) ?? false;
  }

  async function deleteList(list: TaskList) {
    return (await run(list.id, async () => {
      must(await client.from('lists').delete().eq('id', list.id).select('id').single());
      setLists(ls => ls.filter(l => l.id !== list.id));
      return true;
    }, undefined, `Deleted “${list.name}”`)) ?? false;
  }

  async function addTask(list: TaskList, rawText: string) {
    const text = cleanText(rawText, 500, 'Task');
    const temp: Task = {id: 'temp-' + crypto.randomUUID(), list_id: list.id, text, done: false, created_at: new Date().toISOString()};
    mapList(list.id, l => ({...l, tasks: [...l.tasks, temp]}));
    return run(temp.id, async () => {
      const row = must(await client.from('tasks').insert({list_id: list.id, text}).select('id,list_id,text,done,created_at').single()) as Task;
      mapTask(list.id, temp.id, () => row);
      return row;
    }, () => mapTask(list.id, temp.id, () => null));
  }

  async function toggleTask(task: Task) {
    if (isPending(task.id) || task.id.startsWith('temp-')) return;
    const done = !task.done;
    mapTask(task.list_id, task.id, t => ({...t, done}));
    await run(task.id, async () => { must(await client.from('tasks').update({done}).eq('id', task.id).select('id').single()); },
      () => mapTask(task.list_id, task.id, t => ({...t, done: task.done})));
  }

  async function editTask(task: Task, rawText: string) {
    const text = cleanText(rawText, 500, 'Task');
    if (text === task.text) return true;
    mapTask(task.list_id, task.id, t => ({...t, text}));
    return (await run(task.id, async () => { must(await client.from('tasks').update({text}).eq('id', task.id).select('id').single()); return true; },
      () => mapTask(task.list_id, task.id, t => ({...t, text: task.text})))) ?? false;
  }

  // Deleted tasks wait a few seconds before the server delete, so Undo can bring them back.
  const pendingDeletes = useRef(new Map<string, {task: Task; timer: ReturnType<typeof setTimeout>}>());

  const commitDelete = useCallback(async (task: Task) => {
    pendingDeletes.current.delete(task.id);
    try {
      must(await client.from('tasks').delete().eq('id', task.id).select('id').single());
    } catch (e) {
      setLists(ls => ls.map(l => (l.id === task.list_id && !l.tasks.some(t => t.id === task.id) ? {...l, tasks: [...l.tasks, task]} : l)));
      toast('error', dbError(e));
    }
  }, [client, toast]);

  function deleteTask(task: Task) {
    if (task.id.startsWith('temp-') || pendingDeletes.current.has(task.id)) return;
    mapTask(task.list_id, task.id, () => null);
    const timer = setTimeout(() => void commitDelete(task), UNDO_MS);
    pendingDeletes.current.set(task.id, {task, timer});
    toast('ok', 'Task deleted', {duration: UNDO_MS, action: {label: 'Undo', onClick: () => undoDelete(task.id)}});
  }

  function undoDelete(id: string) {
    const pending = pendingDeletes.current.get(id);
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingDeletes.current.delete(id);
    mapList(pending.task.list_id, l => ({...l, tasks: [...l.tasks, pending.task]}));
  }

  /** Sends any deletes still waiting on Undo, e.g. before signing out or leaving the page. */
  const flushDeletes = useCallback(() => {
    for (const {task, timer} of pendingDeletes.current.values()) { clearTimeout(timer); void commitDelete(task); }
  }, [commitDelete]);

  useEffect(() => {
    // Closing or reloading with a delete still waiting on Undo: send it now, and ask the browser
    // to confirm leaving so the request has time to go out instead of being cancelled.
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (!pendingDeletes.current.size) return;
      flushDeletes();
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    window.addEventListener('pagehide', flushDeletes);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      window.removeEventListener('pagehide', flushDeletes);
      flushDeletes();
    };
  }, [flushDeletes]);

  async function clearCompleted(list: TaskList) {
    const removed = list.tasks.filter(t => t.done);
    if (!removed.length) return;
    mapList(list.id, l => ({...l, tasks: l.tasks.filter(t => !t.done)}));
    await run(list.id, async () => { must(await client.from('tasks').delete().eq('list_id', list.id).eq('done', true).select('id')); },
      () => mapList(list.id, l => ({...l, tasks: [...l.tasks, ...removed]})), `Cleared ${removed.length} completed ${removed.length === 1 ? 'task' : 'tasks'}`);
  }

  return {lists, loading, loadError, reload: load, isPending, createList, renameList, deleteList, addTask, toggleTask, editTask, deleteTask, undoDelete, flushDeletes, clearCompleted};
}

export type WorkspaceApi = ReturnType<typeof useWorkspace>;
