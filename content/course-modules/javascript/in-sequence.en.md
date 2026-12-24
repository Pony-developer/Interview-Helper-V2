Write `inSequence(tasks)` that runs functions **one after another**: the next one starts only when the previous one has finished. Build the promise chain yourself, without `async`/`await`.

- each function gets the result of the previous one (the first gets `undefined`);
- a function may return a promise or an ordinary value, or throw synchronously;
- the result is a promise with an array of **all** the results;
- after the first error the rest aren't started, and the error gets a property `done`: an array of the results collected so far.

## Expected output

```text
start a after undefined
start b after 1
[ 1, 2, 20 ]
[]
start c after undefined
broken [ 'C' ]
```
