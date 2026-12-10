## Text is bytes too

UTF-8 writes a character with one to four bytes: Latin letters take 1, Cyrillic 2, most other scripts 3, emoji 4.

```js
const enc = new TextEncoder();
console.log(enc.encode("A").length, enc.encode("Я").length, enc.encode("😀").length); // 1 2 4
console.log(new TextDecoder().decode(new Uint8Array([208, 175]))); // Я
```

So the limit "255 bytes" isn't "255 characters", and cutting bytes in the middle of a letter gives `�`.

## Base64 and hex

Binary data sometimes has to travel as text: in JSON, in an address, in a `data:` URL. **Base64** writes three bytes with four characters, so it is a third longer. **Hex** writes a byte with two characters. Neither is encryption: anyone can decode them.

## Files in a browser

```js
input.addEventListener("change", async () => {
  const file = input.files[0];              // a File is a Blob with a name
  console.log(file.name, file.size, file.type);
  const text = await file.text();           // or arrayBuffer(), stream()
  img.src = URL.createObjectURL(file);      // a temporary address
  img.onload = () => URL.revokeObjectURL(img.src);
});
```

`file.type` is guessed from the extension, so a server has to check the contents: for example, the first bytes of a PNG are `137 80 78 71`.

## Bits as flags

One number can hold 32 yes/no switches. This is how Unix permissions, WebGL and React itself work.

```js
const READ = 1, WRITE = 2, DELETE = 4;       // powers of two: 001, 010, 100
let rights = READ | WRITE;                   // switch on
console.log((rights & WRITE) !== 0);         // true: check
rights &= ~WRITE;                            // switch off
rights ^= DELETE;                            // flip
console.log(rights.toString(2).padStart(3, "0")); // 101
```

Bitwise operators turn numbers into **32-bit signed** ones, so `1 << 31` is negative. `>>> 0` makes it unsigned again.

## Memory shared between threads

`SharedArrayBuffer` is seen by several workers at once, and `Atomics` guarantees that they don't spoil each other's data. That is the only place in JavaScript with real data races. It is used for heavy computing, and requires special security headers.
