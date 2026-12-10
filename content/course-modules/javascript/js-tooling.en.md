## Debugging is a method

1. **Reproduce** the bug reliably.
2. **Read** the whole error message: the type, the text, the top line of the stack in *your* code.
3. **Narrow** it down: is the data already wrong here? Halve the area each time.
4. **Make a guess** and test it with one change.
5. **Write a test** so that the bug doesn't come back.

## DevTools beyond console.log

- A **breakpoint**: click a line number in *Sources*. A conditional one (right click) stops only when, say, `user.id === 7`.
- **Step over / into / out**: run a line, go inside a function, leave it.
- **Pause on exceptions** stops exactly where an error is thrown.
- *Network*: what was sent, what came back, and how long it took. *Slow 3G* shows what users see.
- *Performance*: what the page spent time on. *Memory*: leaks.

The worst bugs are in expectations: you are sure that a variable holds one thing while it holds another. Look rather than guess.

## Tools of every project

| Tool | Job | Examples |
| --- | --- | --- |
| Linter | finds suspicious code | ESLint, Biome |
| Formatter | one style, no arguments | Prettier, Biome |
| Type checker | finds type errors without running | TypeScript |
| Bundler / dev server | builds and reloads | Vite, Next.js |
| Tests | check behaviour | Vitest, Playwright |
| CI | runs all of that on every push | GitHub Actions |

## Types without TypeScript

Plain JavaScript can be checked too, with JSDoc comments:

```js
// @ts-check
/**
 * @param {number} price
 * @param {{ percent: number }} discount
 * @returns {number}
 */
function apply(price, discount) {
  return price * (1 - discount.percent / 100);
}
apply("100", { percent: 10 }); // the editor underlines the mistake
```

## Old browsers

**Transpiling** (Babel, SWC) rewrites new *syntax* into old. A **polyfill** adds missing *functions*. Arrow functions are transpiled; `structuredClone` is polyfilled. What is supported where: caniuse.com and MDN's "Baseline" label.
