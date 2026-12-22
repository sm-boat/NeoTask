# NeoTask verification report

Environment: Node.js 22 and 24, npm 10+.

## Automated

| Suite | Tests | Result |
| --- | --- | --- |
| Model: counts, ordering, progress, filters, validation, messages | 19 | Pass |
| Helpers: names, search, weekly activity, appearance | 7 | Pass |
| Sign-in screen (mocked Supabase) | 9 | Pass |
| Undo after delete (mocked Supabase) | 2 | Pass |
| PostgreSQL row-level security (real migration in PGlite) | 6 | Pass |
| **Total** | **43** | **Pass** |

`npm run build` (TypeScript check and Vite production build) passes. CI runs both on every push and pull request.

The row-level security tests run the actual migration with a local `auth.uid()` shim. They cover cross-account reads, updates, deletes and inserts, forged ownership, moving tasks between owners, anonymous access and cascade deletion. `npm run test:integration` repeats these checks against a real, disposable Supabase project.

## Manual checks on the deployed app

Run these on the live URL, signed out, in a private window, and on a phone:

- Sign up with empty fields, no name, a malformed email, mismatched passwords and an existing email; confirm each message.
- After signing in, confirm the overview greets you by name; change the name in Settings and confirm the greeting updates.
- Sign in with a wrong password, then the right one; refresh and confirm you stay signed in.
- Create, rename and delete a list (cancel once, confirm once).
- Add, edit, complete, reopen and delete tasks; check the open count, the progress bar and the Completed section.
- Delete a task and press Undo; delete another and let the message close, then refresh to confirm it is gone.
- Filter All, Open and Done; clear completed.
- Press ⌘K (Ctrl+K), search for a task and press Return to open its list.
- Switch to dark mode, refresh, and confirm it stays dark; switch back to light.
- Sign in on a second browser and confirm the same data appears after a refresh.
- Sign in as a second user and confirm none of the first user's lists appear, including by pasting the first user's `?list=` address.
- Sign out and confirm no list data remains on screen.
