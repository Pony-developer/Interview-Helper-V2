**Декоратор** обгортає функцію й додає поведінку, не чіпаючи вихідного коду. Щоб бути непомітним, він має передати далі і `this`, і всі аргументи.

```js
function logged(fn) {
  return function (...args) {
    const result = fn.apply(this, args);   // keep this!
    console.log(`${fn.name}(${args}) = ${result}`);
    return result;
  };
}
const calc = { k: 10, times: logged(function times(x) { return x * this.k; }) };
calc.times(3); // times(3) = 30
```

Зі стрілкою замість `function` або з `fn(...args)` замість `apply` метод утратив би `this`.

## Debounce: чекаємо на тишу

Виконує функцію лише тоді, коли викликів немає вже `ms` мілісекунд. Типово: пошук під час введення, збереження чернетки.

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
```

## Throttle: не частіше ніж

Виконує одразу, а далі щонайбільше раз на `ms`. Типово: прокручування, рух миші, індикатор поступу.

```js
function throttle(fn, ms) {
  let ready = true;
  return function (...args) {
    if (!ready) return;
    ready = false;
    fn.apply(this, args);
    setTimeout(() => (ready = true), ms);
  };
}
```

Тонкість: ця проста версія губить останній виклик. Справжня запам'ятовує останні аргументи й виконується ще раз наприкінці.

## Як обрати

| | Десять викликів за 100 мс | Коли |
| --- | --- | --- |
| `debounce(fn, 100)` | один, після останнього | важливий лише кінцевий стан |
| `throttle(fn, 100)` | один на початку (і, можливо, один наприкінці) | важливі регулярні оновлення |

Інші корисні декоратори: кешування, перевірка доступу, повторні спроби, вимірювання часу, обмеження кількості викликів.
