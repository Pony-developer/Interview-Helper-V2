HTML веб-ресурс відкривають через `Xrm.Navigation.openWebResource(name, options, data)`, тож його URL має вигляд `?data=id%3D…%26mode%3Dedit%26title%3D…`. Початковий код розбиває рядки й кладе заголовок просто в HTML. Напишіть `readParams(search)`, де `search` — це `location.search`, що повертає або розібрані параметри, або помилку:

1. Прочитайте параметр `data` через `URLSearchParams`. Немає: `{ error: "no data parameter" }`.
2. Розберіть `data` ще раз через `URLSearchParams`: це теж рядок запиту.
3. `id` має бути рівно один раз: інакше `{ error: "id must appear once" }`.
4. Приберіть одну пару фігурних дужок навколо (`{…}`), переведіть у нижній регістр і перевірте за шаблоном GUID (`8-4-4-4-12` шістнадцяткових цифр): інакше `{ error: "bad id" }`.
5. `mode` — `"view"`, якщо його немає, і має бути `"view"` чи `"edit"`: інакше `{ error: "bad mode" }`.
6. `title` — `""`, якщо його немає, не довше 100 символів: інакше `{ error: "title too long" }`.
7. Поверніть `{ id, mode, heading }`, де `heading` — це `<h1>` + заголовок, закодований для HTML (`&`, `<`, `>`, `"`, `'`), + `</h1>`.

## Очікуваний вивід

```text
{"id":"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6","mode":"edit","heading":"<h1>Acme &amp; Co</h1>"}
{"id":"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6","mode":"view","heading":"<h1>&lt;img src=x onerror=alert(document.cookie)&gt;</h1>"}
{"error":"bad id"}
{"error":"bad mode"}
{"error":"title too long"}
{"error":"no data parameter"}
{"error":"id must appear once"}
```
