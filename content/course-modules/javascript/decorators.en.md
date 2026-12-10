A **decorator** wraps a function and adds behaviour without touching the original code. To be transparent, it must pass on both `this` and all the arguments.

```js
function logged(fn) {
  return function (...args) {
    const result = fn.apply(this, args);   // keep this!
    console.log(`${fn.name}(${args}) = ${result}`);
    return result;
  };
}
const calc = { k: 10, times: logged(function times(x) { return x * this.k; }) };
calc.times(3); // times(3) = 30
```

With an arrow instead of `function`, or with `fn(...args)` instead of `apply`, the method would lose `this`.

## Debounce: wait for silence

Runs the function only after the calls have stopped for `ms`. Typical use: search as you type, saving a draft.

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
```

## Throttle: not more often than

Runs at once, then at most once every `ms`. Typical use: scroll, mouse movement, progress.

```js
function throttle(fn, ms) {
  let ready = true;
  return function (...args) {
    if (!ready) return;
    ready = false;
    fn.apply(this, args);
    setTimeout(() => (ready = true), ms);
  };
}
```

A subtle point: this simple version drops the last call. A production version remembers the last arguments and runs once more at the end.

## How to choose

| | Ten calls within 100 ms | Use when |
| --- | --- | --- |
| `debounce(fn, 100)` | one, after the last | only the final state matters |
| `throttle(fn, 100)` | one, at the start (and maybe one at the end) | regular updates matter |

Other useful decorators: caching, access checks, retries, timing, limiting the number of calls.
