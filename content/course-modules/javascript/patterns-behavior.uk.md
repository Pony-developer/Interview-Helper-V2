## Спостерігач: сповістити всіх, кому це важливо

Об'єкт тримає список підписників і повідомляє їх про зміни. Події DOM, RxJS, Redux та `Emitter`, який ви писали в модулі про класи, — усе це спостерігачі.

```js
function createSubject() {
  const subscribers = new Set();
  return {
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);   // always provide a way out
    },
    notify: (value) => subscribers.forEach((fn) => fn(value)),
  };
}
```

Головна небезпека — забуті підписки: витік.

## Команда: дія як об'єкт

Якщо дія — об'єкт із `do` та `undo`, її можна покласти в список, надіслати, повторити й скасувати:

```js
const addItem = (list, item) => ({
  do: () => list.push(item),
  undo: () => list.splice(list.lastIndexOf(item), 1),
});
```

«Скасувати» в редакторі — це стек таких команд.

## Middleware: ланцюжок обробників

Кожен обробник отримує контекст і `next`. Він може щось зробити до, після або зупинити ланцюжок. Так працюють Express, Koa та Redux:

```js
const logger = async (ctx, next) => {
  const start = Date.now();
  await next();                          // everything inside
  console.log(ctx.path, Date.now() - start, "ms");
};
const auth = async (ctx, next) => {
  if (!ctx.user) { ctx.status = 401; return; }  // next isn't called: stop
  await next();
};
```

## Сховище: стан в одному місці

1. Стан живе в одному об'єкті.
2. Змінюється він лише через `dispatch(action)`.
3. Чиста функція `reducer(state, action)` обчислює новий стан.
4. Підписники перемальовуються.

```js
function createStore(reducer, state) {
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((fn) => fn());
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
```

Це весь Redux у десяти рядках. Користь — передбачуваність: кожна зміна має ім'я, її можна записати й відтворити.

## Впровадження залежностей

Передавайте функції те, що їй потрібно, параметрами, а не імпортуйте всередині: `createApi({ fetch, baseUrl })`. Це найпростіший патерн тут і найкорисніший для тестування.
