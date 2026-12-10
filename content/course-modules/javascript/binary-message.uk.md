Гра надсилає стан гравця у стислому вигляді: 1 байт `id`, 2 байти `score` (big-endian), 1 байт прапорців (біт 0 — `alive`, біт 1 — `shield`), 1 байт — довжина імені в байтах і саме ім'я в UTF-8.

Напишіть `encode(player)` → `Uint8Array` і `decode(bytes)` → гравець.

## Очікуваний вивід

```text
Uint8Array(11) [ 7, 3, 232, 1, 6, 208, 158, 208, 187, 209, 143 ]
{ id: 7, score: 1000, alive: true, shield: false, name: 'Оля' }
11 bytes instead of 62
{ id: 255, score: 65535, alive: false, shield: true, name: '' }
```
