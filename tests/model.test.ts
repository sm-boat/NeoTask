import {describe,it,expect} from 'vitest';
import {authError,cleanText,dbError,greeting,isEmail,openCount,progress,sortTasks,validateAuth,visibleTasks,type Task} from '../src/model';
const tasks:Task[]=[{id:'a',list_id:'1',text:'Open',done:false,created_at:''},{id:'b',list_id:'1',text:'Done',done:true,created_at:''}];
const t=(id:string,done:boolean,created_at:string):Task=>({id,list_id:'1',text:id,done,created_at});
describe('Task display',()=>{
 it('counts open tasks, not finished ones',()=>expect(openCount(tasks)).toBe(1));
 it('counts empty list',()=>expect(openCount([])).toBe(0));
 it('filters open, done and all',()=>{expect(visibleTasks(tasks,'open')).toEqual([tasks[0]]);expect(visibleTasks(tasks,'done')).toEqual([tasks[1]]);expect(visibleTasks(tasks,'all')).toEqual(tasks)});
 it('puts open tasks before completed ones, oldest first',()=>{
  const sorted=sortTasks([t('d1',true,'2026-01-01'),t('o2',false,'2026-01-03'),t('o1',false,'2026-01-02')]);
  expect(sorted.map(x=>x.id)).toEqual(['o1','o2','d1']);
 });
 it('computes progress and handles empty lists',()=>{expect(progress(tasks)).toBe(50);expect(progress([])).toBe(0);expect(progress([t('x',true,'')])).toBe(100);});
});
describe('Validation',()=>{
 it('trims input',()=>expect(cleanText('  groceries  ',100,'List')).toBe('groceries'));
 it('rejects blanks',()=>expect(()=>cleanText('  ',100,'List')).toThrow('cannot be empty'));
 it('rejects overlong inputs',()=>expect(()=>cleanText('abcd',3,'Task')).toThrow('3 characters'));
 it('allows max length',()=>expect(cleanText('abc',3,'Task')).toBe('abc'));
 it('checks email format',()=>{expect(isEmail('a@b.co')).toBe(true);expect(isEmail('a@b')).toBe(false);expect(isEmail('no at')).toBe(false);});
 it('validates sign-in and sign-up forms',()=>{
  expect(validateAuth({email:'',password:''},false)).toEqual({email:'Enter your email address.',password:'Enter your password.'});
  expect(validateAuth({email:'a@b.co',password:'short'},false)).toEqual({});
  expect(validateAuth({email:'a@b.co',password:'short',confirm:'short'},true).password).toMatch(/8 characters/);
  expect(validateAuth({email:'a@b.co',password:'longenough',confirm:'other'},true).confirm).toMatch(/do not match/);
  expect(validateAuth({name:'Ada',email:'a@b.co',password:'longenough',confirm:'longenough'},true)).toEqual({});
 });
});
describe('Auth messages',()=>{
 it('explains invalid credentials',()=>expect(authError({code:'invalid_credentials',message:'error'})).toMatch(/incorrect/));
 it('explains duplicate account',()=>expect(authError({code:'user_already_exists',message:'error'})).toMatch(/already exists/));
 it('explains confirmation',()=>expect(authError({code:'email_not_confirmed',message:'error'})).toMatch(/Confirm/));
 it('never shows raw server text',()=>expect(authError({message:'pq: internal stack trace'})).toBe('Something went wrong. Please try again.'));
});
describe('Database messages',()=>{
 it('keeps validation messages',()=>expect(dbError(new Error('Task cannot be empty.'))).toBe('Task cannot be empty.'));
 it('explains missing rows and network failures',()=>{expect(dbError({code:'PGRST116'})).toMatch(/no longer exists/);expect(dbError(new TypeError('Failed to fetch'))).toMatch(/connection/);});
 it('hides unknown errors',()=>expect(dbError({message:'relation "x" does not exist'})).toBe('Something went wrong. Please try again.'));
});
describe('Greeting',()=>{
 it('follows the time of day',()=>{expect(greeting(9)).toBe('Good morning');expect(greeting(14)).toBe('Good afternoon');expect(greeting(20)).toBe('Good evening');});
});
