A test is code that checks other code. The common shape is **Arrange, Act, Assert**:

```js
import { describe, expect, it } from "vitest";
import { withDiscount } from "./cart.js";

describe("withDiscount", () => {
  it("gives 10% off above 1000", () => {
    const cart = { total: 2000 };          // Arrange
    const result = withDiscount(cart);     // Act
    expect(result.total).toBe(1800);       // Assert
  });
  it("doesn't change the original cart", () => {
    const cart = { total: 2000 };
    withDiscount(cart);
    expect(cart).toEqual({ total: 2000 });
  });
});
```

`toBe` compares with `Object.is`, `toEqual` compares contents.

## Kinds of tests

| Kind | Checks | Speed | How many |
| --- | --- | --- | --- |
| Unit | one function | milliseconds | many |
| Integration | several parts together | fast | enough |
| End-to-end (Playwright) | the whole app in a browser | slow | a few key scenarios |

## What to test

Behaviour rather than implementation: "after a click the cart has one item", not "the method `_update` was called". Then refactoring doesn't break tests. Check the borders: an empty list, zero, `null`, a very long string, an error.

## Code that is easy to test

The main thing is to pass **dependencies in** rather than take them from inside:

```js
// hard: depends on the real clock
const isOpen = () => new Date().getHours() < 18;
// easy: pass the time
const isOpen2 = (now = new Date()) => now.getHours() < 18;
```

The same goes for `fetch`, random numbers and storage. Pure functions need no tricks at all.

## Mocks

A **stub** returns prepared data, a **spy** remembers how it was called. Replace only what is slow or unpredictable: the network, time, randomness. If a test consists of mocks only, it checks the mocks.

Tests of asynchronous code must be `async` and `await` the result, otherwise the test ends before the check and is always green.
