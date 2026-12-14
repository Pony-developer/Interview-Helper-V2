## ES modules

TypeScript uses standard JavaScript modules. Any file with a top-level `import` or `export` is a module with its own scope:

```ts
// money.ts
export type Currency = "UAH" | "USD";
export function format(amount: number, currency: Currency) { /* ... */ }
export default class Wallet { /* ... */ }

// app.ts
import Wallet, { format, type Currency } from "./money";
```

A file **without** imports or exports is a global script: its declarations leak into every other file. Add `export {}` to turn it into a module.

## Type-only imports and exports

```ts
import type { Contact } from "./contact";        // whole import erased
import { createContact, type Contact } from "./contact"; // only Contact erased
export type { Contact };
```

`import type` guarantees that nothing is loaded at run time for it. With `verbatimModuleSyntax` (recommended for new projects), TypeScript requires `type` on type-only imports, so every tool can strip them without knowing the types.

## Module resolution

`"moduleResolution"` tells the compiler how to find `"./money"` or `"lodash"`:

| Setting | Use for |
| --- | --- |
| `"bundler"` | apps built by Vite, webpack, Next.js, esbuild |
| `"nodenext"` | code that Node runs directly; requires file extensions in relative imports (`"./money.js"`) |

## Declaration files

A `.d.ts` file contains only types: no implementation. It describes JavaScript that exists somewhere else.

```ts
// legacy-chart.d.ts
declare function drawChart(el: HTMLElement, data: number[]): void;
declare const CHART_VERSION: string;
```

`tsc --declaration` writes `.d.ts` files for your own library, so its users get types while running your compiled JavaScript.

## Where types for packages come from

1. The package ships its own types (`"types"` in its package.json). Nothing to install.
2. The community writes them in **DefinitelyTyped**: install `@types/<package>` as a dev dependency, for example `npm i -D @types/xrm` for the Dynamics 365 client API.
3. Neither: write a small declaration yourself:

```ts
// types/untyped-lib.d.ts
declare module "untyped-lib" {
  export function slugify(text: string): string;
}
```

## Augmenting existing types

Interfaces merge, so you can add to types you don't own:

```ts
// Add a property to the global Window
declare global {
  interface Window {
    appConfig: { apiUrl: string };
  }
}
export {};

// Add a field to a library's interface
declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string };
  }
}
```

## Namespaces

`namespace Contoso.Sales { … }` is the pre-module way of grouping code, and you'll see it in older Dynamics 365 web resources. In new code, use modules and let a bundler produce the single file the platform needs (see the Dynamics 365 module).
