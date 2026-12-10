Масив — це впорядкований список. Це об'єкт із числовими ключами та особливою властивістю `length`.

```js
const list = ["a", "b", "c"];
console.log(list[0], list.at(-1), list.length); // a c 3
console.log(list[10]);                          // undefined, no error
```

## Додавання та видалення

| Де | Додати | Видалити | Швидкість |
| --- | --- | --- | --- |
| Кінець | `push(x)` | `pop()` | швидко |
| Початок | `unshift(x)` | `shift()` | повільно: зсуваються всі елементи |
| Середина | `splice(i, 0, x)` | `splice(i, count)` | повільно |

Завдяки `push`/`pop` масив працює як **стек**, а з `push`/`shift` — як **черга** (для невеликих підійде).

## slice і splice

Одна літера, а різниця велика: `slice` **копіює** частину, `splice` **ріже сам масив**.

```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.slice(1, 3));  // [ 2, 3 ], nums is unchanged
console.log(nums.splice(1, 2)); // [ 2, 3 ], removed
console.log(nums);              // [ 1, 4, 5 ]
```

## Створення

```js
console.log(Array.from({ length: 3 }, (_, i) => i * 10)); // [ 0, 10, 20 ]
console.log([..."abc"]);            // [ 'a', 'b', 'c' ]
console.log(new Array(3).fill(0));  // [ 0, 0, 0 ]
const bad = new Array(2).fill([]);  // the same inner array twice!
bad[0].push("x");
console.log(bad);                   // [ [ 'x' ], [ 'x' ] ]
```

`new Array(3)` робить три **дірки**, а не три значення `undefined`, і `map` їх пропускає. Беріть `Array.from`.

## Копії та порівняння

```js
const a = [1, 2];
const same = a;        // the same array, two names
const copy = [...a];   // a new array
copy.push(3);
console.log(a, same === a, copy === a); // [ 1, 2 ] true false
console.log([] === []);                 // false: different objects
```

Масиви порівнюються за посиланням. Щоб порівняти вміст, порівнюйте поелементно.
