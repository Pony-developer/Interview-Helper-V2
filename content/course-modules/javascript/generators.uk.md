**Генератор** — це функція, яка може зупинитися посередині й продовжити згодом. Її пишуть через `function*`, а паузу робить `yield`.

```js
function* greet() {
  console.log("start");
  yield "one";
  console.log("middle");
  yield "two";
}
const g = greet();          // nothing runs yet
console.log(g.next().value); // start, one
console.log(g.next().value); // middle, two
console.log(g.next().done);  // true
```

Об'єкт генератора — і ітератор, і ітерабельний об'єкт, тож діапазон із попередньої лекції стискається до трьох рядків:

```js
function* range(from, to, step = 1) {
  for (let i = from; i <= to; i += step) yield i;
}
console.log([...range(1, 10, 3)]); // [ 1, 4, 7, 10 ]
```

## Нескінченні послідовності та конвеєри

```js
function* naturals() { let n = 1; while (true) yield n++; }
function* filter(it, test) { for (const x of it) if (test(x)) yield x; }
function* take(it, count) {
  if (count <= 0) return;
  for (const x of it) {
    yield x;
    if (--count === 0) return;
  }
}
console.log([...take(filter(naturals(), (n) => n % 7 === 0), 3)]); // [ 7, 14, 21 ]
```

Кожне число проходить увесь конвеєр, перш ніж з'явиться наступне. Жодних проміжних масивів.

## Делегування

`yield*` віддає все з іншого ітерабельного об'єкта, і обхід дерева стає напрочуд простим:

```js
function* walk(node) {
  yield node.name;
  for (const child of node.children ?? []) yield* walk(child);
}
```

## Двосторонній зв'язок

`next(value)` передає значення **всередину** генератора: воно стає результатом `yield`. `throw(error)` кидає помилку в місці `yield`, а `return()` завершує генератор, виконавши `finally`.

```js
function* ask() {
  const name = yield "Your name?";
  yield `Hi, ${name}`;
}
const dialog = ask();
console.log(dialog.next().value);       // Your name?
console.log(dialog.next("Ann").value);  // Hi, Ann
```

Саме з цього виріс `async`/`await`: пауза на промісі, продовження з його значенням.
