import {describe,it,expect} from 'vitest';
import {addedPerDay,ago,displayName,firstName,initials,matches,validateAuth,type Task} from '../src/model';
import {resolveDark} from '../src/ui/theme';

const task=(created_at:string,done=false):Task=>({id:created_at,list_id:'l',text:'t',done,created_at});

describe('Names',()=>{
 it('prefers the name given at sign-up',()=>{
  expect(displayName({email:'neo@example.com',user_metadata:{full_name:'  Ada Lovelace '}})).toBe('Ada Lovelace');
  expect(firstName({email:'x@y.z',user_metadata:{full_name:'Ada Lovelace'}})).toBe('Ada');
  expect(initials({email:'x@y.z',user_metadata:{full_name:'Ada King Lovelace'}})).toBe('AL');
 });
 it('falls back to a tidy version of the email name',()=>{
  expect(displayName({email:'neo@example.com'})).toBe('Neo');
  expect(displayName({email:'jane.doe_42@example.com'})).toBe('Jane Doe');
  expect(initials({email:'neo@example.com'})).toBe('N');
  expect(displayName({email:'1234@example.com'})).toBe('');
 });
 it('requires a short name on sign-up only',()=>{
  expect(validateAuth({email:'a@b.co',password:'longenough'},true).name).toMatch(/Enter your name/);
  expect(validateAuth({name:'x'.repeat(61),email:'a@b.co',password:'longenough',confirm:'longenough'},true).name).toMatch(/60/);
  expect(validateAuth({email:'a@b.co',password:'longenough'},false).name).toBeUndefined();
 });
});

describe('Search matching',()=>{
 it('matches every word, ignoring case and accents',()=>{
  expect(matches('Review the onboarding docs','DOCS review')).toBe(true);
  expect(matches('Café run','cafe')).toBe(true);
  expect(matches('Groceries','work')).toBe(false);
 });
});

describe('Activity',()=>{
 const now=new Date(2026,11,22,15);
 it('counts tasks added on each of the last 7 days',()=>{
  const days=addedPerDay([task(new Date(2026,11,22,9).toISOString()),task(new Date(2026,11,22,10).toISOString()),task(new Date(2026,11,16,9).toISOString()),task(new Date(2026,11,10).toISOString())],7,now);
  expect(days.map(d=>d.count)).toEqual([1,0,0,0,0,0,2]);
 });
 it('describes how long ago something happened',()=>{
  expect(ago(new Date(2026,11,22,8).toISOString(),now)).toBe('today');
  expect(ago(new Date(2026,11,21).toISOString(),now)).toBe('yesterday');
  expect(ago(new Date(2026,11,18).toISOString(),now)).toBe('4 days ago');
  expect(ago(new Date(2026,10,24).toISOString(),now)).toBe('4 weeks ago');
 });
});

describe('Appearance',()=>{
 it('defaults to light and only follows the system when asked',()=>{
  expect(resolveDark('light',true)).toBe(false);
  expect(resolveDark('dark',false)).toBe(true);
  expect(resolveDark('system',true)).toBe(true);
  expect(resolveDark('system',false)).toBe(false);
 });
});
