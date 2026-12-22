import {useEffect, useState, type FormEvent} from 'react';
import type {SupabaseClient, User} from '@supabase/supabase-js';
import {LogOut} from 'lucide-react';
import {Button} from '../ui/Button';
import {Dialog} from '../ui/Dialog';
import {Field} from '../ui/Field';
import {Segmented} from '../ui/Segmented';
import {useToast} from '../ui/Toast';
import {useTheme, type ThemePref} from '../ui/theme';
import {displayName} from '../model';

/** Account and app settings: display name, appearance, shortcuts and sign out. */
export function SettingsDialog({open, onClose, client, user, onUserChange, signingOut, onSignOut}: {
  open: boolean; onClose: () => void; client: SupabaseClient; user: User; onUserChange: (u: User) => void; signingOut: boolean; onSignOut: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const saved = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';
  const [name, setName] = useState(saved);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (open) { setName(saved); setError(''); } }, [open, saved]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) { setError('Enter your name.'); return; }
    if (clean.length > 60) { setError('Use 60 characters or fewer.'); return; }
    if (clean === saved) return;
    setSaving(true);
    const {data, error: err} = await client.auth.updateUser({data: {full_name: clean}});
    setSaving(false);
    if (err || !data.user) { setError('Couldn’t save your name. Try again.'); return; }
    onUserChange(data.user);
    toast('ok', 'Name updated');
  }

  return (
    <Dialog open={open} onClose={onClose} title="Settings">
      <div className="space-y-6">
        <section>
          <h3 className="mb-2 text-micro uppercase text-tertiary">Account</h3>
          <form onSubmit={save} noValidate className="space-y-3">
            <Field
              id="settings-name" label="Name" autoComplete="name" maxLength={60} value={name} error={error} announce
              placeholder={displayName(user)} hint="Used to greet you on the overview."
              onChange={e => { setName(e.target.value); setError(''); }}
            />
            <div>
              <p className="mb-1.5 text-footnote font-medium text-secondary">Email</p>
              <p className="truncate rounded-xl bg-fill/[0.06] px-3.5 py-2.5 text-body text-secondary">{user.email}</p>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" loading={saving} disabled={name.trim() === saved}>Save name</Button>
            </div>
          </form>
        </section>

        <section>
          <h3 className="mb-2 text-micro uppercase text-tertiary">Appearance</h3>
          <Segmented<ThemePref>
            label="Appearance"
            value={theme.pref}
            onChange={theme.setPref}
            options={[{value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}, {value: 'system', label: 'Automatic'}]}
          />
        </section>

        <section className="hidden sm:block">
          <h3 className="mb-2 text-micro uppercase text-tertiary">Keyboard shortcuts</h3>
          <dl className="overflow-hidden rounded-xl bg-fill/[0.06] text-subhead">
            {[['Search', '⌘ K'], ['New list', 'N'], ['Add a task', '/'], ['Close a dialog', 'esc']].map(([k, v]) => (
              <div key={k} className="ml-3.5 flex items-center justify-between py-2 pr-3.5 hairline last:shadow-none">
                <dt>{k}</dt>
                <dd><kbd className="rounded-md bg-surface px-1.5 py-0.5 font-sans text-caption text-secondary shadow-card dark:bg-raised">{v}</kbd></dd>
              </div>
            ))}
          </dl>
        </section>

        <Button variant="secondary" size="lg" className="w-full !text-danger" loading={signingOut} onClick={onSignOut}>
          {signingOut ? 'Signing out…' : <><LogOut aria-hidden />Sign out</>}
        </Button>
      </div>
    </Dialog>
  );
}
