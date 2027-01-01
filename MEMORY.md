# Project memory: syllabus-admin-ui

For AI assistants. Holds only what the code does not make obvious. Not repeated here: coding rules (`CLAUDE.md`), setup, commands and folders (`README.md`), API details (`docs/openapi.yaml`).

**Before editing:** follow "Project Memory" in `CLAUDE.md`, which says when to update this file and in what format. This repo is public: no secrets, real names, real emails or private URLs.

## Status (2027-01-01)

- Rebuild of a React + Firebase admin panel. It runs on a mock API while the Express backend is built in the `syllabus-admin-api` repo, whose own `MEMORY.md` has its plans and login limits.
- Done: 1 foundation, 2 shell and login, 3 shared pieces, 4 subjects and school years, 5 syllabi and My files, 6 faculty and account, 7 dashboard and notifications, 8 browser tests per role and AXE. That completes the roadmap. Spartan/ui then replaced Angular Material on every page, and the frame around the pages took the design of its sidebar block. Server-side rendering of every page came next, as the first step of making the whole app faster.
- Separate later sessions: file upload, preview and download, avatars (people show as initials), and the search box in the header, which does nothing yet.

## Decisions

- Signup is open to anyone and always creates a faculty account. To be revisited.
- Login is an httpOnly cookie plus an XSRF token. Never keep anything sensitive in localStorage.
- State is signals in services and components. No NgRx.
- The server renders the first page of every visit, also for signed-in users, so production needs a Node server. Its settings are in `README.md`.
- The UI is spartan/ui: `mira` style, neutral greys with the app's blue, Lucide icons, and Geist, the font of spartan's own site. Do not add Angular Material again; `@angular/cdk` stays, because spartan needs it. The frame around the signed-in pages copies its block `sidebar-sticky-header`, with the 14px text of that block instead of the 12px of `mira`.
- The breadcrumb in the header is the way back. Pages have no back link above their title.
- Borders of fields stay as faint as spartan has them (1.26:1), although WCAG AA asks for 3:1.
- `src/app/core/models/` is the source of truth for data shapes; `docs/openapi.yaml` and `src/mocks/` must match it. Change all three together.
- Seed data is made up. Never commit real records. The backend's `src/testing/seed.ts` holds the same records: change both together.
- Syllabus status will later follow from criteria instead of being set by hand. Until then, keep the manual status as it is.
- Every merge into `master` gets a version tag and an entry in `CHANGELOG.md`, see `RELEASE.md`. Only the deploy key of the release workflow may push to `master` directly.

## Who can do what (the API must enforce it too)

- **administrator:** everything. **area-chair:** reads the lists, sets syllabus status, sees faculty of their own department only. **faculty:** only `/my-files` and `/account`.
- Edit or delete a syllabus: its author or an administrator (`canEditSyllabus`). Open a faculty page: `canOpenFaculty`.
- Editing a syllabus stores the old state as a past version and sets the status back to `needs-review`.
- Refused with 409: deleting a subject or school year that a syllabus still uses, and the last administrator changing role or deleting their account.
- Area chairs cannot change their own department (403), because it decides which users they see.
- Deleting an account keeps its syllabi and comments.
- Dashboard totals cover all departments for area chairs too. Notifications are only ever the user's own.

## Open questions (ask the owner, do not assume)

- "Open points" in `docs/openapi.yaml`.

## Reuse before writing

- **Examples to copy:** `features/subjects/` for list, detail, form and specs; `features/syllabi/` for one set of pages under two addresses (`areaPath` from route data).
- **Lists:** `shared/data-table`. Its state lives in the URL. `[load]` must be a stable function, and filter options must exist before the table renders.
- **Loading on a page:** give every `resource()` an `id: handedOver('<name>')`, unique on its page. Without it the browser loads again what the server already sent, and the page flashes. Read its value only after `hasValue()`, because a failed one throws.
- **Forms:** signal forms with `submitForm` (puts API `fieldErrors` on their fields), `rules.ts`, `FormActionsComponent`, `PasswordFieldComponent`, `SelectFieldComponent`. Copy the markup of a field from `subject-form.component.html`. A text area needs `field-sizing-fixed`, or it ignores `rows`.
- **Pages:** `PageHeaderComponent` (the only h1), `LoadStateComponent`, `ConfirmService`, `NotifyService`, `DetailListDirective`, `AvatarComponent`, `StatusChipComponent`, `format.ts`. Give every route a `title`, and `parentTitle` when it is two levels below its sidebar link: the breadcrumb shows them.
- **Charts:** `ChartCardComponent` in `features/dashboard/` shows counts as bars and as a table. Never ship a chart without its table, because the canvas is hidden from screen readers.
- **Browser tests:** `e2e/fixtures.ts` (`openAs`, `field`, `choose`, `expectMessage`), and `signIn` in `e2e/server-rendering.spec.ts` for a page that comes from the server. Add every new page to the list in `e2e/accessibility.spec.ts`.
- **Specs:** `shared/testing.ts` (`press`, `openDialog`, `chooseMenuItem`: by role and name, never by a library's tags), `shared/forms/testing.ts` (`openFormPage`, `apiFailure`), `layout/test-user.ts`, `features/syllabi/testing.ts`, `mocks/testing.ts`, `stubCanvas` for charts.

## Traps

- **Bundle:** the first download is about 440 kB and warns at 500 kB. Once any lazy page uses an Angular package file, all of it lands in the main chunk. Avoid `DatePipe` and `formatDate`. Keep `chart.js` inside the dashboard page and `toast` inside `core/notify/messages/messages.component.ts`.
- Code for the browser only (`window`, sizes, writing to an element) belongs in `afterNextRender`. An error on the server shows only in its terminal, and the page still looks right once the app starts.
- Only `serverApiInterceptor` may pass on the session, and only to `API_ORIGIN`. The host of a request can be made up, so never build the address of the API from it.
- Forms never call `preventDefault()`, which throws when Angular repeats a submit from before the app started: `index.html` does it for all. Fields need `hlmInput` or `hlmTextarea`, or they lose text typed that early.
- Spartan's components are copied into `libs/ui` and are ours to edit. Add only the ones in use with `pnpm ng g @spartan-ng/cli:ui <name>`, because Tailwind puts the classes of all of them in the first download. Then split them like the others, delete the parts that nothing uses and the `.nx` folder, and restore the comments it removes from the `tsconfig` files.
- Style with Tailwind classes in the template, not with component styles, which win over any class. A class that competes with a component's own host class may need `!`, because the order in the CSS decides.
- A text link must not have a class: `src/tailwind.css` colors and underlines `a:not([class])` only. It also draws the focus of everything, so do not add focus styles.
- The build inlines the `:root` colors in `index.html` but not the `.dark` ones. A color that the page needs before its styles load must use `light-dark()`, like `--background`.
- A busy button gets `aria-disabled`, because `disabled` drops the focus. A menu opens anyway, so give its button `null` instead of the menu (see `status-menu.component.html`).
- Spartan's spinner is a `role="status"` and its select a `<button role="combobox">`. Find a spinner by its name, and do not count every button.
- `ConfirmService` reports a failed `action` itself. To show the error on a field, see `delete-account.component.ts`.
- Services must not cache user data, or it survives logout. Module-level variables must not either, because on the server everyone shares them.
- `Router` redirects run before guards, so they must wait for `AuthService.loadSession()`.
- Header components are created after the first `NavigationEnd`, so they must load once by themselves, after `whenStable()` so that they do not hold up the page (see `NotificationsMenuComponent`).
- Do not poll the API on a timer: it could keep the session of someone who walked away alive.
- In browser tests, move between pages by clicking, because the mock resets on reload. Run AXE only after the h1 shows, or it reports false findings.
- The mock fails `/api` calls that have no handler. Add the handler in `src/mocks/handlers/`. If nobody can log in to it, delete an httpOnly `sid` cookie that the real API left on `localhost`.
- In specs, preload lazy imports in `beforeAll`. Do not wait on `whenStable` while a request is unanswered.

## Working agreements

- Plan first, then build. Atomic commits: each one builds and passes its tests. Messages like `feat(faculty): add faculty list`, without attribution or co-author lines.
- Branch from `master` and open a pull request. Commit, push or merge only when the owner asks.
- UI text is plain English in sentence case. Comments only say why.
- **Before a pull request:** `pnpm lint`, `pnpm format:check`, `pnpm type-check`, `pnpm build`, `pnpm test --watch=false`, `pnpm test:scripts`, `pnpm e2e`. `.husky/pre-push` runs the first three, and CI the build and the unit tests, which a merge into `master` needs. Nothing runs `pnpm e2e` for you.
- UI changes are also looked at in a browser. `pnpm e2e` covers roles, light and dark, 320px and AXE, but not whether it looks right.
