Search as you type: the answers come in any order, and only the answer to the **last** question should be shown. Write two wrappers:

- `latest(fn)`: an outdated call never shows its result: its promise is fulfilled with `undefined` (errors of outdated calls are ignored too);
- `abortable(fn)`: `fn` receives `(...args, signal)`; a new call aborts the previous one through `AbortController`. An aborted call gives `undefined`; other errors go further.

## Expected output

```text
[ undefined, 'results for ca' ]
[
  { status: 'fulfilled', value: undefined },
  { status: 'fulfilled', value: 'results for ok' }
]
results for alone
[ undefined, undefined, 'page 3' ] finished: 1
server error
```
