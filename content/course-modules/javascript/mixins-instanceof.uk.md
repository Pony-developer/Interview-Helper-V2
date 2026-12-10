## Домішки (mixins)

Батько в класу лише один, але поведінку можна додавати з кількох джерел. **Домішка** — це функція, яка приймає клас і повертає розширений:

```js
const Serializable = (Base) => class extends Base {
  toJSON() { return { type: this.constructor.name, ...this }; }
};
const Timestamped = (Base) => class extends Base {
  createdAt = 0;
};
class Note {
  constructor(text) { this.text = text; }
}
class SavedNote extends Serializable(Timestamped(Note)) {}
console.log(JSON.stringify(new SavedNote("hi")));
// {"type":"SavedNote","text":"hi","createdAt":0}
```

`extends` приймає будь-який вираз, тому це й працює. Простіша форма — `Object.assign(SomeClass.prototype, methods)`, але в ній немає `super`.

## instanceof і коли він бреше

`obj instanceof Class` перевіряє ланцюг прототипів. Він підводить:

- між iframe та воркерами, де `Array` — інша функція (тож беріть `Array.isArray`);
- коли встановлено дві копії одного пакета;
- для об'єктів із JSON: вони звичайні.

Часто кращою є **качина типізація**: чи має об'єкт те, що мені потрібно? Наприклад, `typeof x?.then === "function"`.

## Розширення вбудованих класів

```js
class Stack extends Array {
  get top() { return this.at(-1); }
}
const s = Stack.from([1, 2, 3]);
console.log(s.top, s.filter((x) => x > 1) instanceof Stack); // 3 true
```

Вбудовані методи створюють результати *вашого* класу. Вимкнути це можна через `static get [Symbol.species]() { return Array; }`. Найкорисніше розширювати `Error`; про це наступний модуль.

## Абстрактні класи та інтерфейси

У JavaScript немає ні тих, ні тих. Абстрактний клас можна зімітувати через `new.target`:

```js
class Repo {
  constructor() {
    if (new.target === Repo) throw new TypeError("Repo is abstract");
  }
}
```

Інтерфейси існують лише в TypeScript і лише під час компіляції.
