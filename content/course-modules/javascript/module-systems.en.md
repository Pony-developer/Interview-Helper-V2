## Two systems

Before ES modules (ESM) Node invented its own system, **CommonJS** (CJS). You still meet both.

| | ESM | CommonJS |
| --- | --- | --- |
| Syntax | `import` / `export` | `require` / `module.exports` |
| Loading | static, asynchronous | at run time, synchronous |
| Imported values | live bindings | a copy of the reference |
| Can be analysed without running | yes | not reliably |
| File | `.mjs`, or `"type": "module"` | `.cjs`, or the default in Node |

```js
// CommonJS
const fs = require("node:fs");
module.exports = { read: (path) => fs.readFileSync(path, "utf8") };
```

## Circular imports

If `a.js` imports `b.js` and `b.js` imports `a.js`, one of them runs before the other is ready. Using the import **at the top level** then throws a ReferenceError (in CommonJS you get a half-filled object). Using it later, inside a function, is fine. The proper cure is moving the shared part into a third file.

## Why bundlers

A browser could load 800 small files, but slowly. A **bundler** (Vite, webpack, esbuild, Rollup, Turbopack) does several jobs:

- joins modules into a few files;
- **tree shaking**: drops exports that nobody imports. It works thanks to the static structure of ESM and needs modules without side effects;
- **code splitting** by `import()`;
- minifies, and transforms TypeScript and JSX;
- adds hashes to the names: `app.3f9a.js` can be cached forever.

## npm in one minute

`package.json` describes a project. Versions follow **semver**: `MAJOR.MINOR.PATCH`.

- `^1.4.2` allows anything up to, but not including, 2.0.0;
- `~1.4.2` allows only patches: 1.4.x;
- the lock file records the exact versions, so commit it; `npm ci` installs precisely those.

`dependencies` are needed to run, `devDependencies` only to build and test. Every package is other people's code running with your rights: check what you install, and run `npm audit`.
