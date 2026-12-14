Short, precise answers to the questions that come up in almost every TypeScript interview. Say the answer first, then one example.

## What is TypeScript, and what does it give you?

A superset of JavaScript with static types. The compiler checks the types and erases them; what runs is plain JavaScript. It catches mistakes while you type, makes refactoring safe, and gives the editor enough information for autocompletion and navigation. It does **not** check anything at run time.

## type or interface?

Both describe object shapes. `interface` can be extended with `extends` and merges when declared twice (useful for augmenting libraries). `type` can also name unions, tuples, primitives, mapped and conditional types. A common rule: `interface` for public object shapes, `type` for the rest; be consistent.

## any, unknown, never, void

- `any` turns checking off and spreads.
- `unknown` accepts anything but must be narrowed before use: the safe choice for untrusted data.
- `never` has no values: unreachable code, a function that always throws, an exhausted union.
- `void` means "the return value isn't used".

## What is structural typing?

Compatibility is decided by shape, not by name. Any value with the required properties fits a type; a class doesn't need `implements` to be assignable to an interface. The consequence: two different ids that are both `string` mix freely unless you brand them.

## How does narrowing work?

Control flow analysis follows checks like `typeof`, `instanceof`, `in`, equality, truthiness, discriminant properties and user-defined type predicates (`x is T`), and gives a narrower type inside each branch.

## What is a discriminated union, and why use it?

A union of object types with a common literal property (`kind`, `type`, `status`). Checking that property narrows the whole object, and a `never` check in `default` makes the compiler report every switch that forgot a new case. It models states so that impossible combinations can't be written.

## What are generics?

Type parameters that connect the types of inputs and outputs, so a function or class works for many types without losing information: `first<T>(xs: T[]): T | undefined`. Constraints (`T extends HasId`, `K extends keyof T`) say what the type must have.

## Name some utility types

`Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`. Be ready to write `Partial` (a mapped type) or `ReturnType` (a conditional type with `infer`) yourself.

## What does as do? What about satisfies?

`as` is a type assertion: you tell the compiler to trust you, and nothing is checked at run time. `satisfies` checks that a value matches a type but keeps its own, narrower inferred type. Prefer `satisfies` for constants and real validation for external data.

## How do you type data from an API?

Treat it as `unknown` and validate it at the border, with type guards or a schema library like Zod that also produces the type. A bare `as User` is only a promise.

## enum or union?

Unions of string literals have no runtime cost and work with type stripping. `enum` creates a real object, numeric enums have a reverse mapping and accept any number. Many teams prefer unions or `as const` objects; enums remain common in existing code.

## What is a declaration file?

A `.d.ts` file with types only, describing JavaScript that exists elsewhere. Types for packages come with the package or from `@types/*` (DefinitelyTyped); you can write `declare module "x"` for the rest.

## Which tsconfig options do you always turn on?

`strict`, then `noUncheckedIndexedAccess`, `noImplicitOverride`, and for modern bundlers `isolatedModules`/`verbatimModuleSyntax`. Type-check in CI with `tsc --noEmit`, because bundlers don't.
