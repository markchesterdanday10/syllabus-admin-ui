You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## Project Memory

@MEMORY.md

`MEMORY.md` holds the project's status, decisions, permissions, open questions and known traps. Read it before starting work.

### When to update it

Update `MEMORY.md` in the same change, without being asked, when you:

- Add, change or remove a feature, page or shared piece
- Settle or reverse a decision, or find a new open question
- Change who can do what, or a rule the API must enforce
- Hit a trap that cost time and that the code does not make obvious
- Change a working agreement, a required check or the bundle size

Do NOT update it for refactors, styling, small fixes, or anything already clear from the code, Git history, `README.md` or `docs/openapi.yaml`.

### Format

- One fact per bullet, in one or two short sentences of plain English. No paragraphs, tables or code blocks
- Start with the subject or the rule, then the reason if it is not obvious: `- Area chairs cannot change their own department (403), because it decides which users they see.`
- Put names of files, functions, routes and commands in backticks. Point to code instead of copying it
- Start a bullet with a bold label only in lists where the others have one: `- **Lists:** ...`
- Write dates as `YYYY-MM-DD`, and update the date in the Status heading whenever that section changes
- Search the file first. Edit the existing bullet instead of adding a second one, and delete what is no longer true
- Keep the file under 80 lines. When it is full, shorten or remove the least useful lines
- The repo is public: no secrets, real names, real emails or private URLs

Put each fact in the section it belongs to, and add a new section only when none fits:

- **Status:** finished steps, deferred work and what comes next. No change log
- **Decisions:** choices the owner has made. Never record an assumption as a decision
- **Who can do what:** roles and rules the API must enforce
- **Open questions:** what only the owner can answer. Move the answer to Decisions once there is one
- **Reuse before writing:** shared pieces and examples to copy
- **Traps:** mistakes that are easy to repeat, each with its fix
- **Working agreements:** how changes are planned, checked and committed

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Name files and classes with their type, as Angular did before v20: `login.component.ts` with `LoginComponent`, `table-cell.directive.ts` with `TableCellDirective`, `auth.service.ts` with `AuthService`
- Give every component its own folder, named after it, with one file per concern. Never declare these in the `.ts` file of a component, directive or service:
  - Template: `<name>.component.html`, also when it is one line. Only test hosts in specs have an inline template
  - Styles, if Tailwind classes cannot do it: `<name>.component.css`
  - Top-level constants: `<name>.constant.ts`
  - Interfaces and types: `<name>.interface.ts` and `<name>.type.ts`
- Move a constant, interface or type that another file also uses to `src/app/shared/constant/`, `shared/interface/` or `shared/type/`. Specs do not count as another file. Data shapes of the API stay in `core/models/`
- In `libs/ui/` the same files stay inside their library, and its `index.ts` exports what is public. Its names stay spartan's own, such as `hlm-button.ts` with `HlmButton`, because the code that its CLI adds imports them
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Releases

- Every merge into `master` gets a version tag, such as `v0.4.0`, and an entry in `CHANGELOG.md`, worked out from its commit messages
- `feat` raises the minor number and other types the patch number. Mark a breaking change with `!`, such as `feat(faculty)!: ...`
- Pick the commit type with care, and never create, move or delete a tag unless the owner asks
- Never add an entry to `CHANGELOG.md` yourself, because the release workflow does it after the merge
- `RELEASE.md` explains how it works. Read it before changing anything about releases, and update it in the same change
