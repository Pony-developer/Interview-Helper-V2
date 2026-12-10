A game sends a player's state in a compact form: 1 byte of `id`, 2 bytes of `score` (big-endian), 1 byte of flags (bit 0 is `alive`, bit 1 is `shield`), 1 byte with the length of the name in bytes, and the name in UTF-8.

Write `encode(player)` → `Uint8Array` and `decode(bytes)` → a player.

## Expected output

```text
Uint8Array(11) [ 7, 3, 232, 1, 6, 208, 158, 208, 187, 209, 143 ]
{ id: 7, score: 1000, alive: true, shield: false, name: 'Оля' }
11 bytes instead of 62
{ id: 255, score: 65535, alive: false, shield: true, name: '' }
```
