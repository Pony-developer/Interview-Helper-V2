`fetchContact` simulates an API that fails in unpleasant ways: it throws an `HttpError`, a plain string or even `null`. Wrap it so the rest of the app never sees an exception:

- `errorMessage(error)`: `HTTP 404: Contact not found` for an `HttpError`, the `message` of any other `Error`, the text of a thrown string, otherwise `Unknown error`. The parameter is `unknown`: narrow it, don't cast it;
- `attempt(work)`: runs the async work and returns a `Result`: `{ ok: true, value }` or `{ ok: false, error: <message> }`;
- `loadMany(ids)`: loads all contacts **in parallel** and returns those that loaded (in the order of `ids`) and the failures as `"<id>: <message>"`.

## Expected output

```text
{ ok: true, value: { id: '7', name: 'Contact 7' } }
{ ok: false, error: 'HTTP 404: Contact not found' }
{ ok: false, error: 'the server sent garbage' }
{ ok: false, error: 'Unknown error' }
{
  loaded: [ { id: '1', name: 'Contact 1' }, { id: '2', name: 'Contact 2' } ],
  failed: [ '404: HTTP 404: Contact not found', 'boom: the server sent garbage' ]
}
Contact a & Contact b
```
