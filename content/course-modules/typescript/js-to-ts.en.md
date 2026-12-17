## Start by checking, not renaming

You don't have to rename a single file to get value from TypeScript. With `allowJs` and `checkJs` the compiler type-checks plain JavaScript using inference, or you can opt in file by file:

```js
// @ts-check
const total = items.reduce((sum, i) => sum + i.price, 0);
total.toFixed(2);
total.toUppercase(); // error: Property 'toUppercase' does not exist on type 'number'
```

Add `// @ts-nocheck` to a file you want to skip for now. Editors show these errors immediately, which makes `@ts-check` a cheap first step even in legacy code you'll never fully convert, such as old form scripts or web resources.

## JSDoc types

When inference isn't enough, JSDoc comments carry TypeScript types in `.js` files:

```js
/** @typedef {{ id: string; name: string; email?: string }} Contact */

/**
 * @param {Contact[]} contacts
 * @param {string} domain
 * @returns {Contact[]}
 */
export function byDomain(contacts, domain) {
  return contacts.filter((c) => c.email?.endsWith(`@${domain}`));
}

/** @type {Map<string, Contact>} */
const cache = new Map();

/** @template T @param {T[]} list @returns {T | undefined} */
const first = (list) => list[0];
```

`@import` (TypeScript 5.5) brings in types from other files without a runtime import: `/** @import { Account } from "./types" */`. Some teams stop here deliberately: the code stays JavaScript, needs no build step, and still gets checked in CI with `tsc --noEmit`.

## A migration plan that works

1. **Set up**: `tsconfig.json` with `allowJs: true`, `strict: true`, `noEmit: true`, and `tsc --noEmit` in CI. Expect a list of errors; that list is your backlog, not a blocker.
2. **Rename leaves first**: utilities, constants and types that import nothing else. Each renamed file gives better types to everything that imports it.
3. **Type the boundaries**: API responses, events, storage and third-party callbacks. Validate external data rather than trusting a type you wrote.
4. **Add types for dependencies**: `npm i -D @types/<package>`, or a small `declare module "legacy-lib";` with the few functions you use.
5. **Ratchet**: once a folder is clean, keep it clean. Lint rules such as `@typescript-eslint/no-explicit-any` can run on converted folders only, and a stricter `tsconfig` can cover them through project references.

Large codebases use codemods (Airbnb's `ts-migrate` converts a whole project and inserts `any` and `@ts-expect-error` where needed) and then pay that debt down gradually.

## Typical JavaScript patterns and their types

| JavaScript habit | TypeScript version |
| --- | --- |
| An object built up property by property | declare the full type first, or build it in one literal |
| `options = options \|\| {}` | default parameters: `function f(options: Options = {})` |
| A function that returns different shapes | a discriminated union, or overloads |
| `arguments` | rest parameters: `(...values: number[])` |
| Strings as enums (`"open"`, `"closed"`) | a union of literals |
| Mixins and monkey-patching | composition, or declaration merging if you must |

## Suppressing errors honestly

During a migration some errors have to wait. Prefer `// @ts-expect-error` with a reason over `// @ts-ignore`: it suppresses the error on the next line, and reports one itself once that line no longer has an error, so stale suppressions don't pile up. Count `any`, `as` casts and suppressions over time; the trend tells you whether the migration is progressing.
