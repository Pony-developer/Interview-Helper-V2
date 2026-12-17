## Declarations with the same name can merge

Some declarations don't clash when they share a name in the same scope; the compiler merges them into one entity:

| Pair | Merges? |
| --- | --- |
| `interface` + `interface` | yes: the members are combined |
| `namespace` + `namespace` | yes |
| `namespace` + `function`, `class` or `enum` | yes: the namespace adds static members |
| `class` + `interface` | yes: the interface adds instance members (types only) |
| `type` + anything | **no**: a type alias can't be reopened |

```ts
interface Contact { name: string }
interface Contact { email: string }
const c: Contact = { name: "Ann", email: "ann@contoso.com" }; // both members required
```

If two merged interfaces declare the same property, the types must be identical. Merged method overloads are combined, with the later declaration's overloads placed first.

## Functions with properties

Merging a namespace into a function describes the common JavaScript pattern of a function that also carries properties:

```ts
function format(value: number): string {
  return format.prefix + value.toFixed(2);
}
namespace format {
  export let prefix = "€";
}
format.prefix = "$";
```

In new code you can usually get the same type without a namespace: TypeScript understands `format.prefix = "€"` assignments right after a function declaration.

## Module augmentation

Interfaces stay open across files, which is how you add members to a library's types without editing `node_modules`. In a **module** file (one with an `import` or `export`):

```ts
// express.d.ts
import "express";

declare module "express" {
  interface Request {
    user?: { id: string; roles: string[] };
  }
}
```

Now `req.user` type-checks in every handler. The same pattern adds custom matchers to a test library, fields to a session type, or new options to a router's meta object.

Two rules trip people up. First, the file must be a module: without any `import` or `export`, `declare module "express"` declares a brand-new ambient module instead of augmenting the real one, and the library's own exports seem to disappear. Second, you can only add to existing declarations (new interface members, new overloads). You can't remove a member or change its type.

## Global augmentation

From inside a module, `declare global` reaches the global scope:

```ts
export {};

declare global {
  interface Window {
    appVersion: string;
  }
  var __APP_CONFIG__: { apiUrl: string };
}

window.appVersion = "1.4.0";
```

Use `var` (not `let` or `const`) for global variables: only `var` declarations become properties of `globalThis`.

## Ambient modules for non-code imports

Bundlers let you import images, styles or other files that TypeScript can't read. A wildcard ambient module gives them a type:

```ts
// assets.d.ts (a script file: no import or export)
declare module "*.svg" {
  const url: string;
  export default url;
}
declare module "*.module.css" {
  const classes: Record<string, string>;
  export default classes;
}
```

## In practice

Reach for augmentation when a library asks you to (many document it: "extend this interface to add your fields"), and keep those declarations in one obvious file such as `src/types/augment.d.ts`, included by your `tsconfig`. Augmentations are global: one edit changes the types for the whole program, so treat them like configuration, not like everyday code.
