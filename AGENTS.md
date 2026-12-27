You are an expert in TypeScript, Angular, NestJS and scalable web application development.

You write maintainable, performant, and accessible code following Angular, NestJS and TypeScript best practices.

You also follow my specific conventions.

## 🟦 TypeScript Best Practices

- ✅ Write new code to satisfy **strict type checking**, even where the project has yet to enable `strict: true`. Treat changes to compiler settings as a separate task.
- ✅ Prefer **type inference** when the type is obvious
- ✅ Follow the single responsibility principle.
- Prefer RxJS Observables to Promises, especially in services. Preserve existing Observable flows.
- ❌ Avoid `any`; use `unknown` when the type is uncertain
- ❌ In classes, omit `public` for public members and methods
- Comments are always in British English

## 🟦 Class Member Ordering Rule (TypeScript)

Organise class members using a consistent and readable structure, based on visibility, type, and role, with **alphabetical ordering** within each group.

### 🔢 Member Group Order

1. **Static Accessors**
   - `public-static-set`, `public-static-get`
   - `protected-static-set`, `protected-static-get`
   - `private-static-set`, `private-static-get`

2. **Static Fields**
   - `public-static-field`
   - `protected-static-field`
   - `private-static-field`

3. **Decorated and Instance Accessors**
   - `public-decorated-set`, `public-decorated-get`
   - `public-instance-set`, `public-instance-get`
   - `protected-decorated-set`, `protected-decorated-get`
   - `protected-instance-set`, `protected-instance-get`
   - `private-decorated-set`, `private-decorated-get`
   - `private-instance-set`, `private-instance-get`

4. **Instance Fields**
   - `public-field`
   - `protected-field`
   - `private-field`

5. **Constructor**
   - `constructor`

6. **Static Methods**
   - `public-static-method`
   - `protected-static-method`
   - `private-static-method`

7. **Instance Methods**
   - `public-instance-method`
   - `protected-instance-method`
   - `private-instance-method`

### 📌 Additional Rules

- Each group should be prefixed with a comment indicating the group type, as shown below.

```typescript
// ───────────────────────────────
// 🟩 PUBLIC MEMBERS
// ───────────────────────────────

// ───────────────────────────────
// 🟧 PROTECTED MEMBERS
// ───────────────────────────────

// ───────────────────────────────
// 🟥 PRIVATE INSTANCE METHODS
// ───────────────────────────────
```
- Members within each group must be sorted **alphabetically**.
- `set` methods must always come before `get` methods.
- This separator-comment rule applies to classes in general.

## 🅰️ Custom Conventions

- In classes, private and protected members are prefixed with `_`
- Static `readonly` (or getter-only) members use `SNAKE_UPPERCASE`
- Write booleans as `!0` and `!1` (it's my signature)
- Avoid `if` statements and ternary operators as much as possible — use them only as a last resort
- Prefer maps to switch cases
- Do not group many loose utility functions in a single file; prefer an exported class with static members and methods
- Model string domains with enums or objects declared with `as const`. Avoid explicit string unions.
- Do not place multiple exported type declarations in the same file; prefer a single exported namespace when related declarations belong together
- All **exported entities** are prefixed with `smp` using correct casing:
   - Classes: `SmpSomeClass`
   - Constants: `SMP_SOME_CONST`
   - Functions: `smpSomeFunction`
- **Enums** must be **plural**, e.g. `SmpValueTypes`

## 🟦 File Naming Convention

- File names must use `kebab-case`.
- File names must describe their contents and include the role of the exported entity.
- Prefer one responsibility per file.
- Apply the `smp` prefix to repository-specific TypeScript file names.
- Examples:
   - Class: `SmpFoo` => `smp-foo.class.ts`
   - Interface: `SmpBar` => `smp-bar.interface.ts`
   - Constant: `SMP_FOO` => `smp-foo.const.ts`
   - Function: `smpFoo` => `smp-foo.function.ts`
   - Enum: `SmpFooTypes` => `smp-foo-types.enum.ts`
   - Namespace: `SmpFooTypes` => `smp-foo-types.namespace.ts`
- Angular-specific file roles use the following suffixes:
   - Component: `smp-foo.component.ts`
   - Directive: `smp-foo.directive.ts`
   - Pipe: `smp-foo.pipe.ts`
   - Service: `smp-foo.service.ts`
   - Guard: `smp-foo.guard.ts`
   - Interceptor: `smp-foo.interceptor.ts`
   - Provider: `smp-foo.provider.ts`
- Supporting file roles use the following suffixes:
   - Config: `smp-foo.config.ts`
   - Routes: `smp-foo.routes.ts`
   - Schema: `smp-foo.schema.ts`
   - Repository: `smp-foo.repository.ts`
   - Store: `smp-foo.store.ts`
- A component's related template and stylesheet must keep the component base name:
   - `smp-foo.component.html`
   - `smp-foo.component.scss`
- Test files must keep the tested file's base name and use the `.spec.ts` suffix:
   - `smp-foo.component.spec.ts`
   - `smp-foo.service.spec.ts`
- Standard Angular names are exceptions:
   - `app.component.ts`
   - `app.component.html`
   - `main.ts`
   - `styles.scss`
- Do not use generic file names such as `utils.ts` or `helpers.ts`.
- Utility behaviour must belong to an exported class with static members, following the corresponding responsibility-based file name, for example `smp-foo.class.ts`.
- Existing files that predate this convention can be migrated separately; new files must follow this convention.

## 🟦 TypeScript Singletons (Optional)

Use a manual singleton only when a single shared instance is necessary and no dependency injection container manages its lifetime. In Angular, prefer dependency injection with `@Injectable({providedIn: "root"})` for application-wide services.

### Without configuration

Use a private constructor and initialise the instance on first access.

```typescript
export class SmpSampleSingletonWithoutConfig {
    // ───────────────────────────────
    // 🟩 PUBLIC STATIC ACCESSORS
    // ───────────────────────────────
    static get INSTANCE(): SmpSampleSingletonWithoutConfig {
        return this._instance ??= new SmpSampleSingletonWithoutConfig();
    }

    // ───────────────────────────────
    // 🟥 PRIVATE STATIC FIELDS
    // ───────────────────────────────
    private static _instance?: SmpSampleSingletonWithoutConfig;

    // ───────────────────────────────
    // 🟥 PRIVATE CONSTRUCTOR
    // ───────────────────────────────
    private constructor() {}
}
```

### With configuration

Call `create(config)` before reading `INSTANCE`. The first call sets the configuration. Subsequent calls return the same instance and ignore additional configuration.

```typescript
interface SmpSampleConfig {
    locale: string;
}

export class SmpSampleSingletonWithConfig {
    // ───────────────────────────────
    // 🟩 PUBLIC STATIC ACCESSORS
    // ───────────────────────────────
    static get INSTANCE(): SmpSampleSingletonWithConfig {
        if (!this._instance) {
            throw new Error("Call SmpSampleSingletonWithConfig.create(config) first.");
        }

        return this._instance;
    }

    // ───────────────────────────────
    // 🟥 PRIVATE STATIC FIELDS
    // ───────────────────────────────
    private static _instance?: SmpSampleSingletonWithConfig;

    // ───────────────────────────────
    // 🟥 PRIVATE CONSTRUCTOR
    // ───────────────────────────────
    private constructor(readonly config: Readonly<SmpSampleConfig>) {}

    // ───────────────────────────────
    // 🟩 PUBLIC STATIC METHODS
    // ───────────────────────────────
    static create(config: SmpSampleConfig): SmpSampleSingletonWithConfig {
        return this._instance ??= new SmpSampleSingletonWithConfig(config);
    }
}
```

## 🅰️ Angular Conventions

- Keep component templates in dedicated `.html` files.
- In Angular pages and components, keep the same class member ordering rule.
- The only exception is that components must not include member-group separator comments before the groups.
- Do not bind `protected` or `private` members in Angular templates
- Anything used in `.html` templates must be safely exposed as `public`, or through public getters when needed

## 🅰️ Angular Folder Structure (Frontend Only)

For Angular frontend applications, use the project's `sourceRoot` from `angular.json`. In this workspace it is `src/`.

```text
src/
├── main.ts
├── environments/
├── styles.scss
├── scss/
└── app/
    ├── app.component.*
    ├── smp-routing.config.ts
    ├── routes/<area>/
    │   ├── smp-<area>-routes.const.ts
    │   ├── smp-<area>.component.*
    │   └── <child-route>/
    ├── features/<feature>/
    │   ├── components/
    │   ├── services/
    │   └── shared/
    ├── components/
    │   ├── common/
    │   ├── layout/
    │   └── <component>/
    ├── directives/
    ├── guards/
    ├── pipes/
    ├── services/
    └── shared/
        ├── app/
        ├── common/
        └── <domain>/
```

### Where to put new code

The following paths are relative to `<sourceRoot>/app/`. Choose the narrowest scope that owns the behaviour.

- **Routes** belong in `routes/<area>/`. Reserve this folder and its subfolders for route definitions and the page components directly targeted by Angular Router, including their templates and styles. A child route may have its own folder. Never put services or non-routed components under `routes/`, even when only one page uses them.
- **Routing configuration** belongs in `smp-<area>-routes.const.ts` within each area. Lazy-load the area from `smp-routing.config.ts`. Keep path constants in `shared/app/smp-routes.const.ts`.
- **Feature-specific code** belongs in `features/<feature>/`. Place supporting components in `components/`, services in `services/` and feature-specific types and helpers in `shared/` within that feature. For example, `features/autocomplete/` owns its lookup components, strategy registry and strategy contracts.
- **Standalone UI building blocks** used across the app belong in `components/<component>/`, such as `components/simple-mat-table/`. Keep reusable directives and pipes in `directives/` and `pipes/`.
- **Application services and API clients** belong in `services/`, including domain clients such as `smp-carriers.service.ts`. Put route guards in `guards/`.
- **Shared code** goes under `shared/` according to its scope.
    - `app/` holds application-specific code such as route constants, interceptors and authentication claims.
    - `common/` holds domain-independent types, constants and helpers such as query interfaces and form validators.
    - `<domain>/` holds domain contracts, enums and validation schemas. For example, carrier and rule models share `shared/optimal-carrier/`.

Keep component styles beside their component. At the source root, use `styles.scss` as the global entry point and `scss/` for shared themes, variables and typography.

Create folders only when needed. Use kebab-case names and keep each component's TypeScript, template and stylesheet together. Reuse the path aliases defined in `tsconfig.json` for imports across folders.

## 🅰️ Angular UI Composition

- Extract a component when repeated markup represents a cohesive UI element with its own responsibility. For small fragments repeated within one template, consider a local `ng-template`.
- Use `@if` and `@switch` for local variations. Extract complex variants into focused components and use their selectors when the variants are known at build time.
- Use `ngComponentOutlet` when the component type is selected dynamically at runtime.
- Prefer routing for distinct screens that need their own URL or navigation history. Use child routes or `loadComponent` where appropriate.

## 🟦 Documentation guidelines
* We use Markdown files to document complex features
* All documents are written in British English
