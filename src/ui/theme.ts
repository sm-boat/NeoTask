import {useCallback, useEffect, useState} from 'react';

export type ThemePref = 'light' | 'dark' | 'system';
const KEY = 'neotask-theme';
const listeners = new Set<(p: ThemePref) => void>();

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'dark' || v === 'system' ? v : 'light';
  } catch {
    return 'light';
  }
}

/** Whether a preference resolves to dark, given what the system prefers. */
export const resolveDark = (pref: ThemePref, systemDark: boolean) => pref === 'dark' || (pref === 'system' && systemDark);

const systemDark = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;

function apply(pref: ThemePref) {
  const dark = resolveDark(pref, systemDark());
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#F5F5F7');
}

export function setThemePref(pref: ThemePref) {
  try { localStorage.setItem(KEY, pref); } catch { /* private mode: still apply for this visit */ }
  apply(pref);
  listeners.forEach(fn => fn(pref));
}

/** Current appearance preference, kept in sync across every component that uses it. */
export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(getThemePref);
  useEffect(() => {
    listeners.add(setPref);
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => { if (getThemePref() === 'system') apply('system'); };
    mq?.addEventListener?.('change', onChange);
    return () => { listeners.delete(setPref); mq?.removeEventListener?.('change', onChange); };
  }, []);
  const isDark = resolveDark(pref, systemDark());
  const toggle = useCallback(() => setThemePref(isDark ? 'light' : 'dark'), [isDark]);
  return {pref, isDark, setPref: setThemePref, toggle};
}
