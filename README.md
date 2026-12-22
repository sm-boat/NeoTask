# NeoTask

A calm, private to-do list. Sign up, create lists, add tasks and tick them off on any device. Every list and task is stored in PostgreSQL and protected by row-level security, so each person only ever sees their own data.

**Live app:** https://neo-task.vercel.app
**Repository:** https://github.com/sm-boat/NeoTask

## What's included

**Accounts**
- Sign up with your name, email and password, with password confirmation and email-format checks before anything is sent. The overview greets you by name, and you can change it in Settings.
- Clear messages for empty fields, a wrong password, an existing account and an unconfirmed email.
- The session survives a refresh and lasts until you sign out or it expires.
- Signing out clears all list data from the page. Signed-out visitors only ever see the sign-in screen.

**Lists**
- Create, rename and delete lists. Deleting asks for confirmation and says how many tasks go with it.
- The overview shows overall progress as a ring, open and completed totals, a chart of tasks added this week, the tasks waiting longest, and a card for every list with its next open tasks.
- On wide screens a list opens with a details panel: progress, a 7-day chart, when the list was created, its oldest open task, and the list actions. The panel can be hidden from the toolbar.
- The sidebar shows each list with its progress and open count. On a phone, lists open from the title bar.
- The selected list is kept in the address (`?list=…`), so refresh and the back button keep your place.

**Tasks**
- Add a task with Return or the Add button. Edit it in place: double-click the text or use the pencil, then Return saves and Escape cancels.
- Tick a task to complete it and tick again to reopen it. Completed tasks are struck through and moved to a separate, collapsible Completed section below open tasks.
- Delete a task and undo it from the message that appears for 5 seconds, or clear all completed tasks in a list after a confirmation.
- Filter by All, Open or Done, with counts.

**Feel**
- Changes appear immediately. If the server rejects one, it is undone and a message explains why, so the screen never shows something that wasn't saved.
- Only the row being changed is busy, not the whole page, and double clicks can't send the same change twice.
- Light by default, with a dark mode switch in the toolbar and a Light / Dark / Automatic choice in Settings. The choice is remembered and applied before the page draws, so there is no flash.
- Search with ⌘K (Ctrl+K on Windows): jump to any list or task, or run an action such as New list or Sign out. `/` jumps to the add-task field and `N` starts a new list.
- Works with the keyboard throughout: dialogs trap focus, close with Escape and return focus to where you were. Icon buttons have screen-reader labels, and motion and translucency respect the system's reduce-motion and reduce-transparency settings.

## Stack and hosting

| Part | Choice |
| --- | --- |
| Front end | React 19, TypeScript, Vite, Tailwind CSS, Lucide icons. Type uses the system font (SF Pro on Apple devices), with Inter bundled for other platforms. |
| Auth and database | Supabase Auth (email and password) and Supabase PostgreSQL with row-level security |
| Hosting | Vercel (static build served over HTTPS) |
| Tests | Vitest, Testing Library, PGlite (a real PostgreSQL in the test process) |
| CI | GitHub Actions runs the tests and a production build on every push and pull request |

There is no custom server. The browser talks to Supabase with the public (publishable) key, and the database decides what each signed-in user may read or change.

## How the data is protected

- **Passwords** are handled by Supabase Auth and stored hashed. The app's own tables never contain them.
- **Row-level security** is on for both tables (`supabase/migrations/001_neotask.sql`):
  - a list can only be read, created, renamed or deleted by its owner;
  - a task can only be read, added, edited or deleted when its parent list belongs to the signed-in user, and the check runs on both the old and new row, so a task can't be moved into someone else's list.
- **Nothing relies on the browser.** Changing a list id in the address or replaying a request with another user's ids returns nothing. The app then falls back to the overview.
- **Secrets stay out of the repository.** `.env*` files are ignored; only the public key is used in the browser. The service-role key is only for the optional local scripts below and must never be put in Vercel or committed.
- **Headers:** `vercel.json` sets a Content Security Policy (scripts from this site only, network calls only to Supabase), HSTS, `X-Frame-Options: DENY`, `nosniff` and a strict referrer policy.

## Run it locally

You need Node.js 24 (see `.nvmrc`) and a Supabase project.

1. **Create the database.** In the Supabase dashboard, open SQL Editor and run the whole of `supabase/migrations/001_neotask.sql` once. It creates the `lists` and `tasks` tables, indexes, constraints and row-level security policies.
2. **Configure sign-in.** Under Authentication, enable email sign-up with a minimum password length of 8. Under URL Configuration, set the Site URL to `http://localhost:5173` for local work, and add your deployed URL to the redirect list when you deploy.
3. **Set the keys.** Copy the project URL and publishable key from Project Settings → API:

   ```sh
   cp .env.example .env.local
   # then edit .env.local:
   # VITE_SUPABASE_URL=https://<your-project>.supabase.co
   # VITE_SUPABASE_PUBLISHABLE_KEY=<publishable or anon key>
   ```

4. **Install and start:**

   ```sh
   npm ci
   npm run dev
   ```

   Open the address Vite prints (usually http://localhost:5173).

Other commands:

```sh
npm test          # unit, UI and PostgreSQL row-level security tests
npm run build     # type-check and production build into dist/
npm run preview   # serve the production build locally
```

## Deploy

1. Import the repository into Vercel. `vercel.json` already sets the Vite preset, build command, output folder and headers.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as environment variables, then deploy.
3. In Supabase, set the Site URL to the deployed address and add it to the allowed redirect URLs, so confirmation emails link back to the live app.

## Tests

`npm test` runs 43 tests:

- **Model** (19): open counts, open-before-done ordering, progress for empty and full lists, filters, input trimming and limits, email and sign-up form checks, friendly auth and database messages.
- **Helpers** (7): display names and their email fallback, search matching, the weekly activity counts, "how long ago" wording, and light-by-default appearance.
- **Sign-in screen** (9, with a mocked Supabase client): empty fields, malformed email, wrong password, mismatched passwords, a missing name, the name being sent with sign-up, duplicate accounts (both when Supabase reports them and when email confirmation hides them), and the "check your inbox" step.
- **Undo** (2): a deleted task comes back with Undo and is never deleted on the server, and is deleted once the undo window passes.
- **Row-level security** (6): runs the real migration in PGlite and checks that one user can't read, edit, delete or insert into another's lists and tasks, can't forge ownership or move tasks between owners, and that deleting a list deletes its tasks.

`npm run test:integration` runs the same isolation checks against a real, **disposable** Supabase project. Put its URL, publishable key and service-role key in `.env.test` (see `.env.test.example`); the script creates two throwaway users and removes them afterwards. Don't run it against production.

## Test account

A judge account with sample lists and a mix of open and completed tasks is provided privately with the submission, not in this repository. To create your own, set `JUDGE_EMAIL`, `JUDGE_PASSWORD` and the Supabase keys in `.env.test` on a trusted machine and run `npm run seed:judge`.

## Known issues and limits

- Email confirmation uses Supabase's built-in mailer unless a custom SMTP provider is configured, and the built-in mailer only sends a few emails an hour.
- Changes made on another device appear after a refresh. There is no live sync.
- No password reset, list sharing, due dates or drag-to-reorder yet.
- Accounts created before names were added are greeted by the first part of their email address until they set a name in Settings.
- Tasks have no "last updated" time, because the schema only records when they were created.
