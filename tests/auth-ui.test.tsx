// @vitest-environment jsdom
import {describe,it,expect,vi,afterEach} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Auth} from '../src/App';
afterEach(cleanup);
const client=(auth:Record<string,unknown>)=>({auth} as unknown as SupabaseClient);
async function openSignup(){await userEvent.click(screen.getByRole('button',{name:'Create account'}));}
async function fillSignup(email:string,password:string,confirm=password,name='Ada Lovelace'){
 if(name) await userEvent.type(screen.getByLabelText('Name'),name);
 await userEvent.type(screen.getByLabelText('Email address'),email);
 await userEvent.type(screen.getByLabelText('Password'),password);
 await userEvent.type(screen.getByLabelText('Confirm password'),confirm);
}
describe('Authentication UI (mocked Supabase)',()=>{
 it('shows validation errors without calling a backend',async()=>{
  const signInWithPassword=vi.fn();
  render(<Auth client={client({signInWithPassword})}/>);
  await userEvent.click(screen.getByRole('button',{name:'Sign in'}));
  expect(screen.getByRole('alert').textContent).toMatch(/Enter your email/);
  expect(screen.getByText('Enter your password.')).toBeTruthy();
  expect(signInWithPassword).not.toHaveBeenCalled();
 });
 it('rejects a malformed email address',async()=>{
  const signInWithPassword=vi.fn();
  render(<Auth client={client({signInWithPassword})}/>);
  await userEvent.type(screen.getByLabelText('Email address'),'not-an-email');
  await userEvent.type(screen.getByLabelText('Password'),'whatever1');
  await userEvent.click(screen.getByRole('button',{name:'Sign in'}));
  expect(screen.getByRole('alert').textContent).toMatch(/valid email/);
  expect(signInWithPassword).not.toHaveBeenCalled();
 });
 it('reports wrong credentials returned by the backend',async()=>{
  const signInWithPassword=vi.fn().mockResolvedValue({data:{},error:{code:'invalid_credentials',message:'error'}});
  render(<Auth client={client({signInWithPassword})}/>);
  await userEvent.type(screen.getByLabelText('Email address'),'user@example.com');
  await userEvent.type(screen.getByLabelText('Password'),'invalid-password');
  await userEvent.click(screen.getByRole('button',{name:'Sign in'}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/incorrect/);
 });
 it('requires matching passwords on sign-up',async()=>{
  const signUp=vi.fn();
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('user@example.com','unique-password','different-password');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect(screen.getByRole('alert').textContent).toMatch(/do not match/);
  expect(signUp).not.toHaveBeenCalled();
 });
 it('reports duplicate signup if the service exposes it',async()=>{
  const signUp=vi.fn().mockResolvedValue({data:{},error:{code:'user_already_exists',message:'error'}});
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('user@example.com','unique-password');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/already exists/);
 });
 it('reports duplicate signup when confirmation hides it (no identities)',async()=>{
  const signUp=vi.fn().mockResolvedValue({data:{user:{id:'x',identities:[]},session:null},error:null});
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('taken@example.com','unique-password');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/already exists/);
 });
 it('requires a name on sign-up',async()=>{
  const signUp=vi.fn();
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('user@example.com','unique-password','unique-password','');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect(screen.getByRole('alert').textContent).toMatch(/Enter your name/);
  expect(signUp).not.toHaveBeenCalled();
 });
 it('sends the name with the sign-up request',async()=>{
  const signUp=vi.fn().mockResolvedValue({data:{user:{id:'x',identities:[{id:'i'}]},session:null},error:null});
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('new@example.com','unique-password','unique-password','  Ada Lovelace ');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  await screen.findByText('Check your inbox');
  expect(signUp).toHaveBeenCalledWith({email:'new@example.com',password:'unique-password',options:{data:{full_name:'Ada Lovelace'}}});
 });
 it('asks a new user to confirm their email',async()=>{
  const signUp=vi.fn().mockResolvedValue({data:{user:{id:'x',identities:[{id:'i'}]},session:null},error:null});
  render(<Auth client={client({signUp})}/>);
  await openSignup();
  await fillSignup('new@example.com','unique-password');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect(await screen.findByText('Check your inbox')).toBeTruthy();
  expect(screen.getByText('new@example.com')).toBeTruthy();
 });
});
