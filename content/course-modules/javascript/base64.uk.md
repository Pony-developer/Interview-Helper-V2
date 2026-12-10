Без `btoa`, `atob` і `toBase64` напишіть:

- `toBase64(bytes)` для `Uint8Array`. Беріть три байти (24 біти) й діліть на чотири групи по 6 бітів; кожна — індекс в алфавіті. Якщо наприкінці бракує одного чи двох байтів, додайте `=` чи `==`;
- `fromBase64(text)`, яка повертає `Uint8Array`.

## Очікуваний вивід

```text
"" true
"TQ==" true
"TWE=" true
"TWFu" true
"SGVsbG8sINGB0LLRltGCISDwn5iA" true
Uint8Array(3) [ 0, 255, 128 ]
```
