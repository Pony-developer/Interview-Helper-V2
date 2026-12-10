## Observer: tell everyone who cares

An object keeps a list of subscribers and notifies them of changes. DOM events, RxJS, Redux and the `Emitter` you wrote in the module on classes are all observers.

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

The main danger is forgotten subscriptions: a leak.

## Command: an action as an object

If an action is an object with `do` and `undo`, it can be put in a list, sent, repeated and cancelled:

```js
const addItem = (list, item) => ({
  do: () => list.push(item),
  undo: () => list.splice(list.lastIndexOf(item), 1),
});
```

An editor's "undo" is a stack of such commands.

## Middleware: a chain of handlers

Each handler gets the context and `next`. It may do something before, after, or stop the chain. Express, Koa and Redux work like this:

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

## Store: state in one place

1. State lives in one object.
2. It is changed only by `dispatch(action)`.
3. A pure `reducer(state, action)` calculates the new state.
4. Subscribers redraw.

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

That is all of Redux in ten lines. The benefit is predictability: every change has a name and can be logged and replayed.

## Dependency injection

Pass what a function needs as parameters instead of importing it inside: `createApi({ fetch, baseUrl })`. It is the simplest pattern here and the most useful for testing.
