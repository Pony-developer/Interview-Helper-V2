A test suite can be all green and still useless: it may check too little, or check the wrong things. How do you know your tests are good? Break the code on purpose and see whether the tests notice.

## Mutation testing

A tool (Stryker for JavaScript) makes small changes in your code, **mutants**: `<` becomes `<=`, `+` becomes `-`, a condition becomes `true`, a `return` returns nothing. Then it runs the tests against each mutant.

- The tests failed: the mutant is **killed**, good.
- The tests passed: the mutant **survived**: you have a place that no test really checks.

The share of killed mutants is a far more honest measure than line coverage. A line can be "covered" by a test that never looks at its result.

## What makes a test strong

1. **It checks the result**, not just that nothing threw.
2. **It checks the edges**: 0, 1, empty, the largest, exactly at the border (`>=` vs `>`).
3. **It has one reason to fail**, and its name says which.
4. **It doesn't depend on others**, on the order, the time or the network.

```js
// weak: passes for almost any implementation
it("works", () => {
  expect(discount(1000)).toBeDefined();
});
// strong: kills the mutants `>` → `>=` and `0.1` → `0.2`
it("gives 10% only above 1000", () => {
  expect(discount(1000)).toBe(0);
  expect(discount(1001)).toBe(100.1);
});
```

## Test doubles

| Kind | What it does |
| --- | --- |
| Stub | returns prepared answers |
| Spy | remembers how it was called |
| Mock | a spy that also checks the expected calls |
| Fake | a working light version: a database in memory |
| Fake timers | time that the test moves by hand |

Fake timers make time-dependent code testable in milliseconds: `debounce(fn, 5000)` is checked without waiting five seconds. You'll build your own in this module, along with a spy, and you'll write tests that must kill a set of mutants.
