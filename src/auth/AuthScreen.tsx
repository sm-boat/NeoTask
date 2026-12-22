import {useRef, useState, type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {ArrowRight, ChartColumn, CircleAlert, Lock, MailCheck, MonitorSmartphone} from 'lucide-react';
import {Button} from '../ui/Button';
import {Field} from '../ui/Field';
import {LogoMark, Wordmark} from '../ui/Logo';
import {ProductPreview} from './ProductPreview';
import {authError, validateAuth, type AuthErrors} from '../model';

type Mode = 'signin' | 'signup';

export function Auth({client}: {client: SupabaseClient}) {
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [failure, setFailure] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const signup = mode === 'signup';
  const firstError = (['name', 'email', 'password', 'confirm'] as const).find(k => errors[k]);

  function switchMode(next: Mode) {
    setMode(next); setErrors({}); setFailure(''); setConfirm('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure('');
    const found = validateAuth({name, email, password, confirm}, signup);
    setErrors(found);
    const firstInvalid = (['name', 'email', 'password', 'confirm'] as const).find(k => found[k]);
    if (firstInvalid) { form.current?.querySelector<HTMLInputElement>(`#auth-${firstInvalid}`)?.focus(); return; }

    setBusy(true);
    try {
      const credentials = {email: email.trim(), password};
      if (signup) {
        const {data, error} = await client.auth.signUp({...credentials, options: {data: {full_name: name.trim()}}});
        if (error) throw error;
        // With email confirmation on, Supabase answers an existing address with a user that has no identities.
        if (data.user && data.user.identities?.length === 0) throw {code: 'user_already_exists', message: 'already exists'};
        if (!data.session) setSentTo(credentials.email);
      } else {
        const {error} = await client.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
    } catch (err) {
      setFailure(authError(err as {message: string; code?: string; status?: number}));
    } finally {
      setBusy(false);
    }
  }

  const formCard = sentTo ? (
    <div className="text-center" role="status">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-tint/10 text-tint"><MailCheck className="size-6" aria-hidden /></div>
      <p className="mt-4 text-body text-secondary">
        We sent a confirmation link to <span className="font-semibold text-label">{sentTo}</span>. Open it to activate your account, then sign in here.
      </p>
      <Button variant="secondary" size="lg" className="mt-6 w-full" onClick={() => { setSentTo(''); switchMode('signin'); }}>Back to sign in</Button>
    </div>
  ) : (
    <form ref={form} noValidate onSubmit={submit} className="space-y-4">
      {signup ? (
        <Field
          id="auth-name" label="Name" autoComplete="name" autoCapitalize="words" maxLength={60}
          placeholder="What should we call you?" value={name} error={errors.name} announce={firstError === 'name'}
          onChange={e => { setName(e.target.value); if (errors.name) setErrors({...errors, name: undefined}); }}
        />
      ) : null}
      <Field
        id="auth-email" label="Email address" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false}
        placeholder="name@example.com" value={email} error={errors.email} announce={firstError === 'email'}
        onChange={e => { setEmail(e.target.value); if (errors.email) setErrors({...errors, email: undefined}); }}
      />
      <Field
        id="auth-password" label="Password" password autoComplete={signup ? 'new-password' : 'current-password'}
        placeholder={signup ? 'At least 8 characters' : 'Your password'} value={password} error={errors.password} announce={firstError === 'password'}
        hint={signup ? 'Use 8 or more characters.' : undefined}
        onChange={e => { setPassword(e.target.value); if (errors.password) setErrors({...errors, password: undefined}); }}
      />
      {signup ? (
        <Field
          id="auth-confirm" label="Confirm password" password autoComplete="new-password" placeholder="Type it again"
          value={confirm} error={errors.confirm} announce={firstError === 'confirm'}
          onChange={e => { setConfirm(e.target.value); if (errors.confirm) setErrors({...errors, confirm: undefined}); }}
        />
      ) : null}

      {failure ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-danger/10 px-3.5 py-3 text-subhead text-danger">
          <CircleAlert className="mt-px size-[18px] shrink-0" aria-hidden />
          <span>{failure}</span>
        </div>
      ) : null}

      <Button type="submit" size="lg" className="w-full" loading={busy}>
        {busy ? (signup ? 'Creating account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
        {busy ? null : <ArrowRight aria-hidden />}
      </Button>
    </form>
  );

  return (
    <main className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(440px,1fr)]">
      {/* Product side: what NeoTask is, shown with a still picture of the real interface. */}
      <section className="relative hidden overflow-hidden border-r border-separator/60 bg-gradient-to-b from-tint/[0.07] via-canvas to-canvas lg:flex lg:flex-col">
        <div className="px-12 pt-10"><Wordmark /></div>
        <div className="flex flex-1 flex-col justify-center px-12 py-10 xl:px-16">
          <h2 className="max-w-[520px] text-large-title xl:text-[44px] xl:leading-[50px] xl:tracking-[-0.028em]">Everything you need to do, in one calm place.</h2>
          <ul className="mt-6 space-y-3 text-body text-secondary">
            {[
              [MonitorSmartphone, 'Your lists stay in sync on your phone and computer.'],
              [ChartColumn, 'See progress at a glance, list by list.'],
              [Lock, 'Private by design: only you can see your tasks.'],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Lock;
              return (
                <li key={text as string} className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-surface text-tint shadow-card"><I className="size-[17px]" aria-hidden /></span>
                  {text as string}
                </li>
              );
            })}
          </ul>
          <div className="mt-10 max-w-[640px] [perspective:1600px]">
            <div className="origin-left [transform:rotateY(-6deg)_rotateX(2deg)]"><ProductPreview /></div>
          </div>
        </div>
      </section>

      {/* Form side */}
      <section className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[380px] animate-rise">
          <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
            <LogoMark className="size-14 lg:hidden" />
            <h1 className="mt-5 text-title1 lg:mt-0">
              {sentTo ? 'Check your inbox' : signup ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-1.5 text-body text-secondary">
              {sentTo ? 'One last step before you start.' : signup ? 'Free, private, and ready in under a minute.' : 'Sign in to pick up where you left off.'}
            </p>
          </div>

          <div className="rounded-[20px] bg-surface p-6 shadow-card sm:p-7 lg:bg-transparent lg:p-0 lg:shadow-none">{formCard}</div>

          {sentTo ? null : (
            <p className="mt-6 text-center text-subhead text-secondary lg:text-left">
              {signup ? 'Already have an account?' : 'New to NeoTask?'}{' '}
              <button type="button" className="font-semibold text-tint hover:underline hover:underline-offset-4" onClick={() => switchMode(signup ? 'signin' : 'signup')}>
                {signup ? 'Sign in' : 'Create account'}
              </button>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
