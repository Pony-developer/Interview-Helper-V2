## Текст — теж байти

UTF-8 записує символ від одного до чотирьох байтів: латинка займає 1, кирилиця 2, більшість інших писемностей 3, емодзі 4.

```js
const enc = new TextEncoder();
console.log(enc.encode("A").length, enc.encode("Я").length, enc.encode("😀").length); // 1 2 4
console.log(new TextDecoder().decode(new Uint8Array([208, 175]))); // Я
```

Тож обмеження «255 байтів» — це не «255 символів», а якщо розрізати байти посередині літери, вийде `�`.

## Base64 і hex

Інколи бінарні дані мають подорожувати як текст: у JSON, в адресі, у `data:` URL. **Base64** записує три байти чотирма символами, тож виходить на третину довше. **Hex** записує байт двома символами. Це не шифрування: розкодувати їх може будь-хто.

## Файли у браузері

```js
input.addEventListener("change", async () => {
  const file = input.files[0];              // a File is a Blob with a name
  console.log(file.name, file.size, file.type);
  const text = await file.text();           // or arrayBuffer(), stream()
  img.src = URL.createObjectURL(file);      // a temporary address
  img.onload = () => URL.revokeObjectURL(img.src);
});
```

`file.type` вгадується за розширенням, тож сервер має перевіряти вміст: наприклад, перші байти PNG — `137 80 78 71`.

## Біти як прапорці

Одне число може містити 32 перемикачі «так/ні». Так працюють права в Unix, WebGL і навіть сам React.

```js
const READ = 1, WRITE = 2, DELETE = 4;       // powers of two: 001, 010, 100
let rights = READ | WRITE;                   // switch on
console.log((rights & WRITE) !== 0);         // true: check
rights &= ~WRITE;                            // switch off
rights ^= DELETE;                            // flip
console.log(rights.toString(2).padStart(3, "0")); // 101
```

Побітові оператори перетворюють числа на **32-бітні зі знаком**, тож `1 << 31` від'ємне. `>>> 0` знову робить його беззнаковим.

## Спільна пам'ять потоків

`SharedArrayBuffer` бачать кілька воркерів одночасно, а `Atomics` гарантує, що вони не зіпсують дані один одного. Це єдине місце в JavaScript зі справжньою гонитвою за даними. Його вживають для важких обчислень, і він потребує особливих заголовків безпеки.
