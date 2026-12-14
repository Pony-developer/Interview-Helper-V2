`fetchContact` імітує API, що збоїть неприємними способами: кидає `HttpError`, звичайний рядок або навіть `null`. Загорніть його так, щоб решта застосунку ніколи не бачила винятків:

- `errorMessage(error)`: `HTTP 404: Contact not found` для `HttpError`, `message` будь-якого іншого `Error`, текст кинутого рядка, інакше `Unknown error`. Параметр має тип `unknown`: звужуйте його, а не приводьте;
- `attempt(work)`: виконує асинхронну роботу й повертає `Result`: `{ ok: true, value }` або `{ ok: false, error: <message> }`;
- `loadMany(ids)`: завантажує всі контакти **паралельно** й повертає ті, що завантажилися (у порядку `ids`), і збої у вигляді `"<id>: <message>"`.

## Очікуваний результат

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
