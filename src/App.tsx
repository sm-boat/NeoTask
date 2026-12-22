import {useEffect, useState} from 'react';
import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabase';
import {Auth} from './auth/AuthScreen';
import {Workspace} from './workspace/Workspace';
import {ToastProvider} from './ui/Toast';
import {LogoMark} from './ui/Logo';

export {Auth};

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!supabase) return;
    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  if (!supabase) {
    return (
      <main className="grid min-h-dvh place-items-center bg-canvas p-5">
        <div className="max-w-md rounded-[20px] bg-surface p-8 shadow-card">
          <LogoMark className="size-12" />
          <h1 className="mt-5 text-title2">Connect your Supabase project</h1>
          <p className="mt-2 text-secondary">NeoTask needs a database and sign-in service. Set the project URL and publishable key described in the README, then restart or redeploy.</p>
        </div>
      </main>
    );
  }

  if (session === undefined) {
    return (
      <main className="grid min-h-dvh place-items-center bg-canvas" aria-busy="true">
        <LogoMark className="size-12 animate-pulse" />
        <span className="sr-only" role="status">Loading NeoTask…</span>
      </main>
    );
  }

  return (
    <ToastProvider>
      {/* Keyed by user so nothing from one account survives a sign-out into another. */}
      {session ? <Workspace key={session.user.id} client={supabase} session={session} /> : <Auth client={supabase} />}
    </ToastProvider>
  );
}
