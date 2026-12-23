A component loads a list. With three separate flags (`isLoading`, `error`, `data`) impossible combinations appear, so the state is a discriminated union. Write the reducer:

- `start` moves to `loading` and remembers `requestId`. If there was data (`success`, or `loading` with `previous`), keep it in `previous`, so the old list stays on the screen; without data there is no `previous` key;
- `resolve` gives `success`, `reject` gives `error`;
- an answer to a request that is **not the current one** changes nothing. So does an answer that nobody waits for.

**What the interviewer looks at:** the race condition. The user quickly changes a filter, and the slow first answer must not replace the second one.

Expected output:

```text
{"status":"loading","requestId":1}
{"status":"success","data":["a"]}
{"status":"error","message":"Offline"}
{"status":"loading","requestId":2}
{"status":"loading","requestId":2,"previous":["a"]}
{"status":"idle"}
```
