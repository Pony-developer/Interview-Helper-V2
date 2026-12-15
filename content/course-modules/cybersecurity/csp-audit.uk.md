Перш ніж увімкнути CSP для порталу й набору веб-ресурсів, команда хоче швидко перевірити кандидатів у політики. Напишіть `audit(header)`, що повертає масив проблем (рядків) у такому порядку:

1. **Розберіть** заголовок: директиви розділено `;`, перше слово — назва (без урахування регістру), решта — джерела через пробільні символи. Порожні частини пропускайте. Якщо директива повторюється, браузер бере першу — ви теж.
2. **Джерела скриптів** — це `script-src` або `default-src`, коли `script-src` немає. Якщо немає жодної: `no script-src or default-src: scripts load from anywhere`. Інакше перевірте джерела скриптів:
   - `'unsafe-inline'` без жодного джерела nonce чи хешу (`'nonce-…'`, `'sha256-…'`, `'sha384-…'`, `'sha512-…'`): `script-src allows 'unsafe-inline'`;
   - `'unsafe-eval'`: `script-src allows 'unsafe-eval'`;
   - `*`, `https:` чи `http:`: `script-src allows any host`;
   - `data:`: `script-src allows data: URLs`.
3. Немає `object-src`, хіба що `default-src` містить `'none'`: `object-src should be 'none'`.
4. Немає `base-uri`: `base-uri is missing`.
5. Немає `frame-ancestors`: `frame-ancestors is missing: the page can be framed`.

## Очікуваний вивід

```text
strict: OK
legacy portal: 6 issue(s)
  - script-src allows 'unsafe-inline'
  - script-src allows 'unsafe-eval'
  - script-src allows any host
  - object-src should be 'none'
  - base-uri is missing
  - frame-ancestors is missing: the page can be framed
web resource: OK
frame only: 3 issue(s)
  - no script-src or default-src: scripts load from anywhere
  - object-src should be 'none'
  - base-uri is missing
cdn: 2 issue(s)
  - script-src allows any host
  - script-src allows data: URLs
```
