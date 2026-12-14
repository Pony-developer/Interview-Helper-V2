**TypeScript** is JavaScript with a type system on top. You write `.ts` files, a compiler checks them and produces ordinary JavaScript. Every valid JavaScript program is almost always a valid TypeScript program too: you can adopt it one file at a time.

```ts
function greet(name: string): string {
  return `Hello, ${name.toUpperCase()}`;
}
greet(42); // error: Argument of type 'number' is not assignable to parameter of type 'string'
```

The mistake shows up in the editor as you type, not in production when a user clicks a button.

## Two jobs of the compiler

1. **Type checking.** The compiler reads your code, works out the type of every expression and reports what doesn't fit.
2. **Emitting JavaScript.** It removes the annotations and, if asked, rewrites modern syntax for older runtimes.

The two are independent. By default `tsc` writes the JavaScript **even when there are type errors** (`noEmitOnError` changes that). Build tools such as esbuild, Vite, SWC and Node itself only do step 2: they **strip** the types very fast and leave the checking to `tsc --noEmit` in the editor and in CI.

## Types are erased

After compilation nothing of the types is left:

```ts
type User = { id: number; name: string };
const u: User = { id: 1, name: "Ann" };
```

becomes

```js
const u = { id: 1, name: "Ann" };
```

So you can't ask at run time "is this value a `User`?" and data from the network is not checked by the type you wrote. We'll come back to this many times.

## Running TypeScript

| Tool | What it does |
| --- | --- |
| `tsc` | the official compiler: checks and emits |
| `tsc --noEmit` | checks only; the usual CI step |
| `tsx`, `ts-node` | run a `.ts` file in Node in one command |
| `node file.ts` | recent Node versions strip types themselves (no `enum` or `namespace` without a flag) |
| Vite, Next.js, esbuild | strip types while bundling, much faster than `tsc` |

## tsconfig.json

A project is described by `tsconfig.json` (`npx tsc --init` writes one):

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

`"strict": true` turns on a family of checks, the most important being `strictNullChecks` (`null` and `undefined` are not in every type) and `noImplicitAny` (a parameter without a type is an error, not a silent `any`). Always start a new project with it.

## How practices in this course work

You write TypeScript in the editor. When you press Run, your browser erases the types and runs the JavaScript; the task checks **what your program prints**. Types are not checked here, so a type error won't stop the run: write the types anyway, the way you would at work, and treat them as part of the answer.
