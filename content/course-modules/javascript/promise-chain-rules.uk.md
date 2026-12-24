Увесь ланцюжок тримається на одному факті: `then`, `catch` і `finally` не змінюють проміс, а **повертають новий**. Навчіться бачити цей новий проміс, і магія зникне.

## Повна таблиця

| Метод | Коли викликає колбек | Що далі, якщо не викликає |
| --- | --- | --- |
| `then(ok)` | успіх | помилка проходить крізь нього |
| `then(ok, fail)` | успіх → `ok`, помилка → `fail` | — |
| `catch(fail)` | помилка; це те саме, що `then(undefined, fail)` | значення проходить крізь нього |
| `finally(fn)` | завжди | — |

І однаково для `ok` та `fail`: повернули значення → **успіх**, кинули → **помилка**, повернули проміс → чекаємо на нього. Тобто `catch`, який нічого не кинув, робить ланцюжок знову успішним.

## Ланцюжок чи розгалуження

```js
const p = Promise.resolve(1);

// a chain: each step gets the result of the previous one
p.then((n) => n + 1).then((n) => n * 10).then(console.log);  // 20

// branches: each one gets the original value
p.then((n) => n + 1);
p.then((n) => n * 10).then(console.log);                     // 10
```

У розгалуженні кожна гілка живе окремо, і **кожній потрібен свій `catch`**:

```js
const failed = Promise.reject(new Error("no network"));
failed.catch(() => console.log("handled"));
failed.then((v) => v);   // a second branch: its rejection is unhandled!
```

## Де ловити: catch проти другого аргументу

```js
load()
  .then(render, showOffline)  // showOffline: only errors of load
  .catch(report);             // also errors of render and showOffline

load()
  .then(render)
  .catch(showOffline);        // errors of load AND of render
```

Обидві форми правильні, але означають різне. Друга ховає помилку в `render` під написом «немає мережі». Перша форма чесніша, коли збої мають різні причини.

## Точка відновлення посередині

`catch` ловить усе, що **вище** за нього. Поставте його одразу після необов'язкового кроку, і решта ланцюжка піде далі:

```js
const getUser = () => Promise.resolve({ name: "Ann" });
const getAvatar = () => Promise.reject(new Error("404"));

getUser()
  .then((user) =>
    getAvatar(user)
      .catch(() => "default.png")            // only the avatar is optional
      .then((avatar) => ({ ...user, avatar })),
  )
  .then(console.log);                        // { name: 'Ann', avatar: 'default.png' }
```

Тут вкладений ланцюжок доречний: йому потрібна змінна `user` і власна обробка помилок. В інших випадках тримайте ланцюжок плоским.

## finally докладно

```js
Promise.resolve("value")
  .finally(() => "ignored")                  // the returned value is dropped
  .then(console.log);                        // value

Promise.resolve("value")
  .finally(() => { throw new Error("cleanup failed"); })
  .catch((e) => console.log(e.message));     // cleanup failed
```

- Аргументів немає: він не знає, успіх це чи помилка.
- Повернене значення ігнорується, але на повернений **проміс** ланцюжок чекає.
- Виняток або відхилений проміс **замінює** початковий результат.

Стан завантаження вмикайте перед ланцюжком, а вимикайте в `finally`.

## Не-функція в then

`then(2)` чи `then(save())` не дають помилки: аргумент, що не є функцією, просто ігнорується, і значення йде далі. У `then(save())` функцію викликано **одразу**, а в ланцюжок потрапив її результат. Потрібно `then(save)` або `then(() => save())`.

## Послідовність довільної довжини

Коли кроків наперед не знаєте, ланцюжок будує цикл:

```js
const steps = [(x) => x + 1, (x) => Promise.resolve(x * 2), (x) => `total ${x}`];
steps
  .reduce((chain, step) => chain.then(step), Promise.resolve(1))
  .then(console.log);                        // total 4
```

`reduce` пробігає масив миттєво, лише **сплановуючи** кроки. Виконуватися вони будуть по одному.

Докладніше: [Ланцюжок промісів](https://uk.javascript.info/promise-chaining).
