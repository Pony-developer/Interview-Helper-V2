## Thenable

Для JavaScript проміс — це будь-що з методом `then`. Саме так різні бібліотеки розуміють одна одну: `await` працює з будь-яким таким об'єктом.

```js
const thenable = { then(resolve) { setTimeout(resolve, 10, "done"); } };
console.log(await thenable); // done
```

Це й пастка: звичайний об'єкт із методом на ім'я `then` поводитиметься як проміс, якщо повернути його з `async`-функції.

## resolve — не те саме, що «виконати»

`resolve(value)` зі звичайним значенням виконує проміс. Але `resolve(anotherPromise)` лише **прив'язує** його до іншого: він очікує, доки той завершиться. Таке розгортання забирає додаткові мікрозавдання:

```js
const p = Promise.resolve();
p.then(() => Promise.resolve("returned promise")).then(console.log);
p.then(() => "a").then(console.log);
p.then(() => "b").then(() => console.log("b1")).then(() => console.log("b2"));
// a, b1, b2, returned promise
```

Повернення проміса з `then` коштує приблизно двох зайвих мікрозавдань. Не будуйте на цьому логіку: якщо порядок важливий, зробіть його явним.

## Як await побудовано на генераторах

`async`/`await` можна зібрати вручну: генератор віддає проміси, а маленький «бігун» чекає на них і повертає результати назад.

```js
function runGenerator(gen) {
  return new Promise((resolve, reject) => {
    const it = gen();
    function step(method, arg) {
      let result;
      try {
        result = it[method](arg);          // "next" or "throw"
      } catch (error) {
        return reject(error);
      }
      if (result.done) return resolve(result.value);
      Promise.resolve(result.value).then(
        (value) => step("next", value),
        (error) => step("throw", error),
      );
    }
    step("next");
  });
}
runGenerator(function* () {
  const a = yield Promise.resolve(2);
  const b = yield 3;
  return a * b;
}).then(console.log); // 6
```

Саме такий код Babel колись генерував для старих браузерів.

## Проміси, що висять

`save()` без `await` усередині `async`-функції означає: ніхто не чекає і ніхто не побачить помилки. Якщо так і задумано, скажіть про це: `void save().catch(report)`. Решту знайде правило ESLint `no-floating-promises`.
