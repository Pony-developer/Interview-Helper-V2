**Замикання** — це функція разом зі змінними, які оточували її під час створення. Функція зберігає до них доступ, навіть коли зовнішня функція вже завершилася.

```js
function createCounter() {
  let count = 0;
  return () => ++count;
}
const a = createCounter();
const b = createCounter();
console.log(a(), a(), b()); // 1 2 1
```

`createCounter` завершилася, але `count` живе, бо повернута функція досі посилається на своє середовище. Кожен виклик `createCounter` створив нове середовище, тож `a` і `b` рахують окремо.

## Запам'ятовується змінна, а не значення

```js
let name = "Ann";
const hello = () => console.log("Hi,", name);
name = "Bob";
hello(); // Hi, Bob
```

## Навіщо це потрібно

**Приватні дані.** Дістатися до `balance` можна лише через методи:

```js
function createAccount(balance) {
  return {
    deposit(sum) { balance += sum; },
    get total() { return balance; },
  };
}
const acc = createAccount(100);
acc.deposit(50);
console.log(acc.total, acc.balance); // 150 undefined
```

**Налаштовані функції.** `const addTax = (rate) => (sum) => sum * (1 + rate);`

**Колбеки**, що пам'ятають свій контекст: кожен обробник події та `setTimeout` — це замикання.

## Пастка циклу

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));  // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));  // 0 1 2
```

`var` створює одну змінну на весь цикл, і коли колбеки виконуються, вона вже дорівнює 3. `let` створює нову змінну **на кожній ітерації**. Це, мабуть, найчастіше питання про JavaScript на співбесідах.

## Пам'ять

Поки живе замикання, живуть і змінні, якими воно користується. Зазвичай це саме те, що треба, але забутий обробник чи таймер може годинами тримати величезний масив. Знімайте непотрібні обробники й зупиняйте таймери.
