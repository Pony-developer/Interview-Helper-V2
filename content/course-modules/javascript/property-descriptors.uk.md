Крім значення, кожна властивість має три прапорці:

| Прапорець | Якщо `false` |
| --- | --- |
| `writable` | значення не можна змінити |
| `enumerable` | прихована від `for...in`, `Object.keys`, spread і JSON |
| `configurable` | не можна видалити, а прапорці не можна повернути назад |

Звичайне присвоєння ставить усі три в `true`. `Object.defineProperty` невказані ставить у `false`.

```js
const user = { name: "Ann" };
Object.defineProperty(user, "id", { value: 7 });
console.log(user.id, Object.keys(user));  // 7 [ 'name' ]
console.log(Object.getOwnPropertyDescriptor(user, "id"));
// { value: 7, writable: false, enumerable: false, configurable: false }
user.id = 8;  // TypeError in strict mode, silently ignored otherwise
```

## Замки на весь об'єкт

| | Додати | Видалити | Змінити |
| --- | --- | --- | --- |
| `Object.preventExtensions` | ✗ | ✓ | ✓ |
| `Object.seal` | ✗ | ✗ | ✓ |
| `Object.freeze` | ✗ | ✗ | ✗ |

Усі вони поверхневі.

## Аксесори

Властивість може бути парою функцій замість значення. Ззовні вона має вигляд звичайних даних.

```js
const rect = {
  w: 3, h: 4,
  get area() { return this.w * this.h; },
  set square(side) { this.w = this.h = side; },
};
console.log(rect.area);   // 12: no parentheses
rect.square = 5;
console.log(rect.area);   // 25
```

Гетери зручні для **обчислюваних значень**, сетери — для **перевірок**. Якщо сетер зберігає значення, тримайте його в іншій властивості (`_name` або приватне `#name`): запис у самого себе — нескінченна рекурсія.

```js
const account = {
  _age: 0,
  get age() { return this._age; },
  set age(v) {
    if (v < 0) throw new RangeError("age must be positive");
    this._age = v;
  },
};
account.age = 20;
console.log(account.age); // 20
```

Гетер має бути швидким і без побічних ефектів: читач не чекає, що `user.name` надішле запит.
