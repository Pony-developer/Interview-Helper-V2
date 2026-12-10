```js
class Shape {
  constructor(name) { this.name = name; }
  area() { return 0; }
  toString() { return `${this.name}: ${this.area()}`; }
}
class Square extends Shape {
  constructor(side) {
    super("square");        // must come before this
    this.side = side;
  }
  area() { return this.side ** 2; }   // override
}
class LabeledSquare extends Square {
  toString() { return `[${super.toString()}]`; } // extend the parent's method
}
console.log(String(new Square(3)));        // square: 9
console.log(String(new LabeledSquare(2))); // [square: 4]
```

Зверніть увагу: `Shape.toString` викликає `this.area()` й отримує версію нащадка. Це **поліморфізм**: батько задає кістяк, нащадки — подробиці.

## Навіщо потрібен super()

У класі-нащадку об'єкт створює **батьківський** конструктор. Доки `super()` не виконано, `this` не існує, і звертання до нього кидає ReferenceError. Якщо конструктора не написати, JavaScript додасть такий, що передає всі аргументи в `super`.

## Пастка: поля та батьківський конструктор

```js
class Parent {
  constructor() { this.init(); }
  init() {}
}
class Child extends Parent {
  items = [];
  init() { console.log(this.items); }
}
new Child(); // undefined
```

Поля нащадка встановлюються лише **після** повернення з `super()`. Перевизначений метод уже працює, а поля ще немає. Не викликайте перевизначувані методи з конструкторів.

## Статичні члени теж успадковуються

`extends` зв'язує два ланцюги: `Child.prototype → Parent.prototype` для методів і `Child → Parent` для статичних членів.

## Композиція замість успадкування

Глибокі ієрархії негнучкі: у класу рівно один батько. Запитайте: «це **є** чимось чи **має** щось?». Автомобіль *має* двигун, тож зробіть його полем:

```js
class Car {
  #engine;
  constructor(engine) { this.#engine = engine; }
  start() { return this.#engine.start(); }
}
console.log(new Car({ start: () => "electric hum" }).start()); // electric hum
```

Тепер підійде будь-який двигун, зокрема підробний у тестах.
