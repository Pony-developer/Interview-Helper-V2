Зображення, звук, мережеві пакети й файли — це байти. Звичайний масив для них завеликий: у ньому може бути що завгодно, і кожен елемент займає зайву пам'ять.

## Буфер та його подання

`ArrayBuffer` — це блок пам'яті сталого розміру. Прочитати його напряму не можна; потрібне **подання** (view), яке каже, як тлумачити байти.

```js
const buffer = new ArrayBuffer(4);       // 4 bytes, all zero
const bytes = new Uint8Array(buffer);
const numbers = new Uint16Array(buffer); // the same memory, two bytes per number
bytes[0] = 1;
bytes[1] = 1;
console.log(numbers[0]);                 // 257: 1 + 1 × 256
console.log(bytes.length, numbers.length); // 4 2
```

| Подання | Байтів | Діапазон |
| --- | --- | --- |
| `Uint8Array` | 1 | 0 … 255 |
| `Uint8ClampedArray` | 1 | 0 … 255, без переповнення |
| `Int16Array` | 2 | −32 768 … 32 767 |
| `Uint32Array` | 4 | 0 … близько 4,3 мільярда |
| `Float32Array`, `Float64Array` | 4, 8 | дробові |
| `BigInt64Array` | 8 | BigInt |

## Чим вони відрізняються від масивів

- Стала довжина: немає `push`, `pop`, `splice`.
- Лише числа одного типу. Завелике значення **переноситься по колу**: `new Uint8Array([256])[0]` — це `0`. Для зображень є *clamped*, де 300 стає 255.
- `map`, `filter`, `slice` і `for...of` працюють як звичайно.
- `subarray` дає подання **тієї самої** пам'яті, а `slice` — копію.

## DataView: змішані формати

Заголовок файлу може містити байт, далі двобайтове число, а потім чотирибайтове. `DataView` читає будь-який тип у будь-якому місці:

```js
const view = new DataView(new ArrayBuffer(6));
view.setUint8(0, 7);
view.setUint16(1, 1000);          // big-endian by default, as in networks
console.log(view.getUint16(1));        // 1000
console.log(view.getUint16(1, true));  // 59395: read in the wrong byte order
```

Порядок байтів називають **endianness**. Процесори зазвичай little-endian, мережеві формати — big-endian, тому методи й перепитують.
