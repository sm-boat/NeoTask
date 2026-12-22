// @vitest-environment jsdom
import {describe,it,expect,vi,afterEach,beforeEach} from 'vitest';
import {renderHook,act,waitFor,cleanup} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {ToastProvider} from '../src/ui/Toast';
import {useWorkspace,UNDO_MS} from '../src/workspace/useWorkspace';

const task={id:'t1',list_id:'l1',text:'Buy milk',done:false,created_at:'2026-12-20T10:00:00Z'};
function fakeClient(){
 const deleted:string[]=[];
 const list=[{id:'l1',user_id:'u',name:'Home',created_at:'2026-12-01T00:00:00Z',tasks:[task]}];
 const from=()=>({
  select:()=>({order:()=>({order:()=>Promise.resolve({data:list,error:null})})}),
  delete:()=>({eq:(_:string,id:string)=>({select:()=>({single:()=>{deleted.push(id);return Promise.resolve({data:{id},error:null});}})})}),
 });
 return {client:{from} as unknown as SupabaseClient,deleted};
}
const wrapper=({children}:{children:ReactNode})=><ToastProvider>{children}</ToastProvider>;
beforeEach(()=>{vi.useFakeTimers({shouldAdvanceTime:true});});
afterEach(()=>{cleanup();vi.useRealTimers();});

describe('Undo after deleting a task',()=>{
 it('restores the task and never deletes it on the server',async()=>{
  const {client,deleted}=fakeClient();
  const {result}=renderHook(()=>useWorkspace(client,'u'),{wrapper});
  await waitFor(()=>expect(result.current.lists[0]?.tasks).toHaveLength(1));
  act(()=>result.current.deleteTask(task));
  expect(result.current.lists[0].tasks).toHaveLength(0);
  act(()=>result.current.undoDelete('t1'));
  expect(result.current.lists[0].tasks).toHaveLength(1);
  await act(async()=>{vi.advanceTimersByTime(UNDO_MS+100);});
  expect(deleted).toEqual([]);
 });
 it('deletes on the server once the undo window passes',async()=>{
  const {client,deleted}=fakeClient();
  const {result}=renderHook(()=>useWorkspace(client,'u'),{wrapper});
  await waitFor(()=>expect(result.current.lists[0]?.tasks).toHaveLength(1));
  act(()=>result.current.deleteTask(task));
  await act(async()=>{vi.advanceTimersByTime(UNDO_MS+100);});
  expect(deleted).toEqual(['t1']);
  expect(result.current.lists[0].tasks).toHaveLength(0);
 });
});
