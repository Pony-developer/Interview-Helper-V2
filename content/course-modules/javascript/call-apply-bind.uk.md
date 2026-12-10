## Виклик з обраним this

```js
function intro(greeting, mark) {
  return `${greeting}, ${this.name}${mark}`;
}
const user = { name: "Ann" };
console.log(intro.call(user, "Hi", "!"));     // arguments one by one
console.log(intro.apply(user, ["Hi", "!"]));  // arguments as an array
const bound = intro.bind(user, "Hello");      // doesn't call: returns a new function
console.log(bound("?"));                      // Hello, Ann?
```

`bind` закріплює `this` назавжди: виклик результату на іншому об'єкті чи повторний `bind` нічого не змінять. Ним можна закріпити й перші аргументи, це називають **частковим застосуванням**.

## Запозичення методів

`call` дає змогу застосувати метод одного об'єкта до іншого. Відомі приклади:

```js
const type = (v) => Object.prototype.toString.call(v).slice(8, -1);
console.log(type([]), type(null), type(new Date(0))); // Array Null Date

const arrayLike = { 0: "a", 1: "b", length: 2 };
console.log(Array.prototype.join.call(arrayLike, "+")); // a+b
```

## Стрілкові функції

Стрілка відрізняється від звичайної функції не лише записом:

- немає власного `this`: `call`, `apply` і `bind` його не змінять;
- немає `arguments`: беріть `...args`;
- не можна викликати з `new`, немає `prototype`;
- не може бути генератором.

Тому вона ідеальна для колбеків і непридатна для методів об'єктів:

```js
const counter = {
  n: 5,
  bad: () => typeof this,       // this of the surrounding module
  good() { return this.n; },
};
console.log(counter.bad(), counter.good()); // undefined 5
```

| Стрілка — для | Звичайна функція — для |
| --- | --- |
| колбеків `map`, `then`, таймерів | методів об'єктів і класів |
| функцій усередині методів | функцій, які викликають з `new` |
| коротких виразів | обробників, де `this` — це елемент |
