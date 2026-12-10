**Proxy** обгортає об'єкт і перехоплює операції з ним: читання, запис, видалення, виклик. Кожне перехоплення — це функція, яку називають **пасткою** (trap).

```js
const user = { name: "Ann" };
const safe = new Proxy(user, {
  get(target, key, receiver) {
    if (!(key in target)) throw new ReferenceError(`No field "${String(key)}"`);
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    if (key === "age" && value < 0) throw new RangeError("bad age");
    return Reflect.set(target, key, value, receiver);
  },
});
console.log(safe.name);  // Ann
safe.age = 30;           // passes through to user
console.log(user.age);   // 30
```

| Пастка | Перехоплює |
| --- | --- |
| `get`, `set` | `p.x`, `p.x = 1` |
| `has` | `"x" in p` |
| `deleteProperty` | `delete p.x` |
| `ownKeys` | `Object.keys(p)`, `for...in` |
| `apply`, `construct` | `p()`, `new p()` |

## Reflect

У `Reflect` для кожної пастки є функція з такими самими аргументами, яка виконує типову дію. Беріть її замість `target[key]`: переданий `receiver` дає гетерам правильний `this`.

`set` має повернути `true` у разі успіху, інакше у строгому режимі буде TypeError. `Reflect.set` уже повертає потрібне значення.

## Де це застосовують

- реактивність у Vue: читання запам'ятовує, хто залежить від даних, запис їх сповіщає;
- перевірки, значення за замовчуванням, журнал доступу;
- від'ємні індекси, подання лише для читання, підробки в тестах.

```js
const withDefault = (obj, value) => new Proxy(obj, {
  get: (t, k, r) => (Reflect.has(t, k) ? Reflect.get(t, k, r) : value),
});
const counts = withDefault({}, 0);
for (const ch of "hello") counts[ch]++;
console.log(counts.l, counts.z); // 2 0
```

## Обмеження

- `proxy !== target`: для `===`, `Set` і `WeakMap` це різні об'єкти.
- `Map`, `Set`, `Date` і класи з полями `#private` тримають дані у прихованих слотах, тож простий проксі на них кидає TypeError під час виклику методів. У `get` прив'язуйте методи до target.
- Це повільніше за звичайний доступ. Не вживайте в гарячих циклах.
