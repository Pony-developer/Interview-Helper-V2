Кожен об'єкт має приховане посилання на інший об'єкт, свій **прототип** (або на `null`). Коли ви читаєте властивість, якої в об'єкта немає, JavaScript шукає її в прототипі, далі в прототипі прототипу, і так до `null`.

```js
const animal = {
  legs: 4,
  describe() { return `${this.name} has ${this.legs} legs`; },
};
const cat = Object.create(animal); // cat's prototype is animal
cat.name = "Murko";
console.log(cat.describe());       // Murko has 4 legs
console.log(Object.getPrototypeOf(cat) === animal); // true
```

Це **делегування**, а не копіювання. Змініть `animal.legs` — і кіт одразу побачить зміну.

## Запис іде в сам об'єкт

```js
cat.legs = 3;                       // creates an own property
console.log(cat.legs, animal.legs); // 3 4
delete cat.legs;
console.log(cat.legs);              // 4: the prototype shows through again
```

Читання піднімається ланцюгом, запис — ні. Виняток — сетер у прототипі: викликається він, а `this` у ньому — вихідний об'єкт.

## this не зважає на прототипи

У `cat.describe()` метод знайдено в `animal`, але `this` — це `cat`, тобто те, що перед крапкою. Тому один спільний метод працює для тисяч об'єктів.

## Пастка: спільне змінюване значення

```js
const base = { tags: [] };
const a = Object.create(base);
const b = Object.create(base);
a.tags.push("x");          // reads tags from base and changes it there
console.log(b.tags);       // [ 'x' ]
```

Методи тримайте в прототипах, а дані — в самих об'єктах.

## Повний ланцюг

```js
// [1, 2] → Array.prototype → Object.prototype → null
console.log(Object.getPrototypeOf([]) === Array.prototype);  // true
console.log([].map === Array.prototype.map);                 // true
console.log(Object.getPrototypeOf(Object.prototype));        // null
```

`for...in` відвідує й успадковані перелічувані властивості, а `Object.keys` та `Object.hasOwn` дивляться лише на власні. `Object.create(null)` створює об'єкт зовсім без прототипу: чистий словник. `__proto__` — старий аксесор до того самого посилання; краще `Object.getPrototypeOf`.
