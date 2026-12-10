Екран має три стани, які неможливо змішати: `{ status: "loading" }`, `{ status: "error", message, retries }` і `{ status: "ready", items }`. Напишіть:

- `view(state)`: `"Loading..."`; `"Error: <message>"`, а якщо `retries` 3 або більше, ще й ` (gave up)`; для `ready` — елементи через `", "` або `"Nothing here"`, якщо список порожній. Невідомий статус кидає `Error("Unknown status: x")`;
- `next(state, event)`: **новий** стан. Події `{ type: "loaded", items }` і `{ type: "failed", message }` діють лише з `loading`; `{ type: "retry" }` — лише з `error`, де менше 3 спроб. Інші події повертають **той самий** стан. Пам'ятайте кількість невдач поспіль: стан `loading` після `retry` теж зберігає `retries`.

## Очікуваний вивід

```text
failed -> Error: no network 
loaded -> Error: no network (same)
retry  -> Loading... 
failed -> Error: no network 
retry  -> Loading... 
failed -> Error: server is down (gave up) 
retry  -> Error: server is down (gave up) (same)
tea, bun
Nothing here
Unknown status: sleeping
```
