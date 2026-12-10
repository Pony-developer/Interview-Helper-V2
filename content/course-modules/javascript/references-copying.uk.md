Змінна не містить самого об'єкта. У ній лежить **посилання**: адреса, де об'єкт живе.

```js
const a = { count: 1 };
const b = a;          // the address is copied, not the object
b.count = 99;
console.log(a.count); // 99
console.log({} === {}); // false: two different objects
```

## Передавання у функцію

Аргументи копіюються, але для об'єкта копіюється посилання. Функція може змінити вміст об'єкта, але не може змусити вашу змінну вказувати на інший.

```js
function rename(user) {
  user.name = "Changed";          // visible outside
  user = { name: "Brand new" };   // not visible outside
}
const u = { name: "Ann" };
rename(u);
console.log(u.name); // Changed
```

## Поверхнева копія

Spread копіює перший рівень. Вкладені об'єкти лишаються спільними.

```js
const original = { name: "Ann", address: { city: "Lviv" } };
const copy = { ...original };
copy.name = "Bob";
copy.address.city = "Kyiv";
console.log(original.name, original.address.city); // Ann Kyiv
```

## Глибока копія

```js
const deep = structuredClone({ date: new Date(0), tags: new Set(["a"]) });
console.log(deep.date instanceof Date, deep.tags.has("a")); // true true
```

`structuredClone` копіює вкладені об'єкти, дати, Map, Set і навіть циклічні посилання. Він не вміє копіювати функції та губить прототипи класів. Старий прийом `JSON.parse(JSON.stringify(x))` мовчки псує дані: дати стають рядками, `undefined` зникає, `Map` перетворюється на `{}`.

## Зміни без мутації

У React і Redux будують новий об'єкт уздовж шляху зміни:

```js
const state = { user: { name: "Ann", age: 20 }, theme: "dark" };
const next = { ...state, user: { ...state.user, age: 21 } };
console.log(state.user.age, next.user.age);  // 20 21
```

## Заморожування

`Object.freeze(obj)` забороняє зміни лише на першому рівні. У строгому режимі спроба кидає TypeError.
