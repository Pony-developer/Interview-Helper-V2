Відчуйте, як CommonJS улаштовано всередині. `createRequire(files)` отримує об'єкт «назва → функція `(module, exports, require)`» і повертає функцію `require(name)`:

- вона створює `module = { exports: {} }`, виконує функцію й повертає `module.exports`;
- кожен модуль виконується **лише один раз**; далі повертається закешований результат;
- кладіть модуль у кеш **до** виконання, щоб циклічні імпорти отримували напівпорожній об'єкт, а не нескінченну рекурсію;
- невідома назва кидає `Error("Cannot find module 'x'")`.

## Очікуваний вивід

```text
counter runs
2
{ early: 1, seenByA: 'b', late: 2 } { name: 'b', sawLate: undefined, sawEarly: 1 }
Cannot find module 'nope'
```
