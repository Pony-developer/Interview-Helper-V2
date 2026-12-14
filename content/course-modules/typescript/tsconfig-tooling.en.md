## A sensible tsconfig for a new project

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

## What strict turns on

| Flag | Catches |
| --- | --- |
| `strictNullChecks` | using a value that may be `null` or `undefined` |
| `noImplicitAny` | parameters and variables that silently became `any` |
| `strictFunctionTypes` | passing a callback with incompatible parameter types |
| `strictPropertyInitialization` | class fields never assigned |
| `strictBindCallApply` | wrong arguments to `bind`, `call`, `apply` |
| `useUnknownInCatchVariables` | treating a caught value as `Error` without checking |
| `alwaysStrict` | emits `"use strict"` |

## Flags worth adding

- `noUncheckedIndexedAccess`: `arr[0]` and `record[key]` are `T | undefined`. Catches the classic "empty array" bug, at the cost of a few extra checks.
- `exactOptionalPropertyTypes`: `{ phone?: string }` doesn't accept `phone: undefined` explicitly. Matters when "missing" and "set to undefined" mean different things (a PATCH request).
- `noImplicitOverride`: `override` becomes mandatory.
- `noFallthroughCasesInSwitch`: a `case` without `break` or `return` is an error.

## Settings for fast build tools

esbuild, SWC, Babel and Node compile **one file at a time** without looking at the others. They can't know whether an imported name is a type. These flags keep your code compatible:

- `isolatedModules`: forbids constructs that need other files to compile (re-exporting a type without `type`, `const enum` across files);
- `verbatimModuleSyntax`: type-only imports must say `type`, everything else is kept as written;
- `erasableSyntaxOnly` (TypeScript 5.8+): forbids syntax that generates code (enums, namespaces, parameter properties), so plain type stripping works.

## The toolchain

| Job | Usual tool |
| --- | --- |
| Type checking | `tsc --noEmit` (or `tsc -b` for project references) |
| Building | Vite, esbuild, Next.js, webpack with `ts-loader` |
| Running scripts | `tsx`, or Node's own type stripping |
| Linting | ESLint with **typescript-eslint** |
| Formatting | Prettier |
| Tests | Vitest or Jest with ts-jest |

Bundlers don't check types, so CI needs a separate `tsc --noEmit` step: otherwise a type error ships. The editor runs the same checker continuously through the TypeScript language service.

## typescript-eslint rules that matter

- `no-floating-promises`: an un-awaited promise;
- `no-misused-promises`: an async function passed where a sync callback is expected (an event handler that hides errors);
- `no-explicit-any`, `no-unsafe-*`: where `any` leaks into your code;
- `switch-exhaustiveness-check`: a missing `case` for a union.

## Migrating a JavaScript project

1. Add a `tsconfig.json` with `allowJs: true` and `checkJs: false`.
2. Rename files to `.ts` one at a time, starting with the leaves (utilities with no imports).
3. Use `// @ts-expect-error` with a comment for the few places you'll fix later; unlike `@ts-ignore`, it fails once the error is gone.
4. Turn on `strict` early, even if it means a temporary list of errors to burn down.
