`this` — прихований параметр, який отримує кожна звичайна функція. Його значення визначає **спосіб виклику**, а не місце, де функцію написано. Знайдіть виклик і йдіть таблицею згори вниз:

| Виклик | `this` — це |
| --- | --- |
| `new Fn()` | новий об'єкт |
| `fn.call(obj)`, `fn.apply(obj)`, `fn.bind(obj)` | `obj` |
| `obj.fn()` | `obj`, тобто те, що перед крапкою |
| `fn()` | `undefined` у строгому режимі, інакше глобальний об'єкт |

Стрілкова функція цю таблицю ігнорує: власного `this` у неї немає, вона бере його з коду довкола.

```js
function who() {
  return this?.name;
}
const ann = { name: "Ann", who };
const bob = { name: "Bob", who };
console.log(ann.who(), bob.who()); // Ann Bob: one function, two calls
console.log(who());                // undefined
console.log(who.call(ann));        // Ann
```

## Втрата this

Найпоширеніший баг: метод відірвали від об'єкта й викликали як звичайну функцію.

```js
const timer = {
  label: "Tea",
  ring() { return this?.label; },
};
const ring = timer.ring;        // no call yet, only a copy of the reference
console.log(ring());            // undefined
console.log(timer.ring());      // Tea
```

Те саме стається в `setTimeout(timer.ring, 100)`, у `button.addEventListener("click", obj.save)` та під час деструктуризації `const { ring } = timer`. Щоразу на момент виклику крапки вже немає.

## Три способи виправити

```js
const f1 = () => timer.ring();       // a wrapper arrow: called with a dot again
const f2 = timer.ring.bind(timer);   // a copy with a fixed this
console.log(f1(), f2());             // Tea Tea
```

Третій спосіб — поле класу зі стрілковою функцією — у модулі про класи.

## Вкладені функції

Внутрішня звичайна функція має **власний** `this`. Усередині методів вживайте стрілку:

```js
const team = {
  name: "Core",
  members: ["A", "B"],
  list() {
    return this.members.map((m) => `${this.name}:${m}`); // arrow: this is team
  },
};
console.log(team.list()); // [ 'Core:A', 'Core:B' ]
```
