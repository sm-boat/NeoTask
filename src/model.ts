export type Task = {id:string;list_id:string;text:string;done:boolean;created_at:string};
export type TaskList = {id:string;user_id:string;name:string;created_at:string;tasks:Task[]};
export type Filter = 'all'|'open'|'done';

export const openCount = (tasks: Task[]) => tasks.filter(t=>!t.done).length;
export const visibleTasks = (tasks:Task[],filter:Filter) => tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done));

/** Open tasks first, then completed ones; oldest first within each group. */
export function sortTasks(tasks:Task[]){
  return [...tasks].sort((a,b)=>Number(a.done)-Number(b.done)||a.created_at.localeCompare(b.created_at));
}

/** Share of tasks completed, as a whole percentage. An empty list is 0%. */
export function progress(tasks:Task[]){
  return tasks.length?Math.round(((tasks.length-openCount(tasks))/tasks.length)*100):0;
}

export function cleanText(value:string,max:number,label:string){
  const v=value.trim(); if(!v) throw new Error(label+' cannot be empty.'); if(v.length>max) throw new Error(label+' must be '+max+' characters or fewer.'); return v;
}

export const isEmail = (value:string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export type AuthForm = {name?:string;email:string;password:string;confirm?:string};
export type AuthErrors = Partial<Record<'name'|'email'|'password'|'confirm',string>>;

/** Client-side checks run before anything is sent to the server. */
export function validateAuth(form:AuthForm,signup:boolean):AuthErrors{
  const e:AuthErrors={};
  if(signup&&!form.name?.trim()) e.name='Enter your name.';
  else if(signup&&(form.name?.trim().length??0)>60) e.name='Use 60 characters or fewer.';
  if(!form.email.trim()) e.email='Enter your email address.';
  else if(!isEmail(form.email)) e.email='Enter a valid email address, like name@example.com.';
  if(!form.password) e.password='Enter your password.';
  else if(signup&&form.password.length<8) e.password='Use at least 8 characters.';
  if(signup&&form.password&&form.confirm!==form.password) e.confirm='Passwords do not match.';
  return e;
}

export function authError(error:{message:string;code?:string;status?:number}) {
  if(error.code==='invalid_credentials'||/invalid login credentials/i.test(error.message)) return 'Email or password is incorrect.';
  if(error.code==='user_already_exists'||/already registered|already exists/i.test(error.message)) return 'An account with this email already exists. Sign in instead.';
  if(error.code==='email_not_confirmed') return 'Confirm your email before signing in. Check your inbox for the link.';
  if(error.code==='weak_password') return 'Choose a stronger password.';
  if(error.code==='over_email_send_rate_limit'||error.status===429) return 'Too many attempts. Wait a minute and try again.';
  if(/fetch|network/i.test(error.message)) return 'Can’t reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

/** Turns database and network errors into messages people can act on. */
export function dbError(error:unknown){
  const e=error as {message?:string;code?:string};
  if(e?.message&&/cannot be empty|characters or fewer/.test(e.message)) return e.message;
  if(e?.code==='PGRST116') return 'That item no longer exists. It may have been deleted on another device.';
  if(e?.code==='23514') return 'That text is empty or too long.';
  if(e?.code==='42501') return 'You don’t have access to that.';
  if(e?.message&&/fetch|network/i.test(e.message)) return 'Can’t reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

export function greeting(hour:number){
  return hour<5?'Good evening':hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
}

type UserLike = {email?: string | null; user_metadata?: Record<string, unknown> | null};

/** The name to greet someone by: what they gave at sign-up, else a tidy version of their email name. */
export function displayName(user: UserLike) {
  const given = user.user_metadata?.full_name;
  if (typeof given === 'string' && given.trim()) return given.trim();
  const local = (user.email ?? '').split('@')[0].replace(/[._-]+/g, ' ').replace(/\d+/g, ' ').trim();
  return local ? local.replace(/\b\w/g, ch => ch.toUpperCase()) : '';
}

export const firstName = (user: UserLike) => displayName(user).split(/\s+/)[0] ?? '';

export function initials(user: UserLike) {
  const parts = displayName(user).split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0]?.slice(0, 1) ?? (user.email ?? '?').slice(0, 1)).toUpperCase();
}

/** Case- and accent-insensitive match on every word of the query, for the command palette. */
export function matches(text: string, query: string) {
  const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hay = norm(text);
  return norm(query).split(/\s+/).filter(Boolean).every(word => hay.includes(word));
}

/** Count of tasks created on each of the last `days` days, oldest first. */
export function addedPerDay(tasks: Task[], days = 7, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const counts = Array.from({length: days}, (_, i) => ({date: new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), count: 0}));
  for (const t of tasks) {
    const d = new Date(t.created_at);
    const i = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start.getTime()) / 86400000);
    if (i >= 0 && i < days) counts[i].count++;
  }
  return counts;
}

/** "today", "yesterday", "3 days ago", "2 weeks ago" … */
export function ago(iso: string, now = new Date()) {
  const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(new Date(iso).toDateString()).getTime()) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return days + ' days ago';
  if (days < 60) return Math.floor(days / 7) + ' weeks ago';
  return Math.floor(days / 30) + ' months ago';
}
