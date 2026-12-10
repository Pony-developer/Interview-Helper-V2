Pictures, sound, network packets and files are bytes. An ordinary array is too loose for them: it may hold anything, and every element takes extra memory.

## A buffer and its views

`ArrayBuffer` is a block of memory of a fixed size. You can't read it directly; you need a **view** which says how to interpret the bytes.

```js
const buffer = new ArrayBuffer(4);       // 4 bytes, all zero
const bytes = new Uint8Array(buffer);
const numbers = new Uint16Array(buffer); // the same memory, two bytes per number
bytes[0] = 1;
bytes[1] = 1;
console.log(numbers[0]);                 // 257: 1 + 1 × 256
console.log(bytes.length, numbers.length); // 4 2
```

| View | Bytes | Range |
| --- | --- | --- |
| `Uint8Array` | 1 | 0 … 255 |
| `Uint8ClampedArray` | 1 | 0 … 255, without overflow |
| `Int16Array` | 2 | −32 768 … 32 767 |
| `Uint32Array` | 4 | 0 … about 4.3 billion |
| `Float32Array`, `Float64Array` | 4, 8 | fractions |
| `BigInt64Array` | 8 | BigInt |

## How they differ from arrays

- Fixed length: no `push`, `pop` or `splice`.
- Only numbers of one type. An extra-large value **wraps around**: `new Uint8Array([256])[0]` is `0`. Picture editing uses the *clamped* kind, where 300 becomes 255.
- `map`, `filter`, `slice` and `for...of` work as usual.
- `subarray` gives a view of the **same** memory, and `slice` a copy.

## DataView: mixed formats

A file header may contain a byte, then a two-byte number, then a four-byte one. `DataView` reads any type at any place:

```js
const view = new DataView(new ArrayBuffer(6));
view.setUint8(0, 7);
view.setUint16(1, 1000);          // big-endian by default, as in networks
console.log(view.getUint16(1));        // 1000
console.log(view.getUint16(1, true));  // 59395: read in the wrong byte order
```

The byte order is called **endianness**. Processors are usually little-endian, network formats big-endian, and that is why the methods ask.
