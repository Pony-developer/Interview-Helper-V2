A promise gives **one** value. But clicks, letters typed in, messages of a chat and prices on an exchange are **many** values over time. For those there is the idea of an **observable**, best known from the library RxJS (it's a part of Angular).

| | One value | Many values |
| --- | --- | --- |
| You ask | a function | an iterator |
| You are told | a promise | an observable |

## The idea in twenty lines

```js
class Observable {
  constructor(start) { this.start = start; }
  subscribe(fn) { return this.start(fn) ?? (() => {}); }
  map(change) {
    return new Observable((emit) => this.subscribe((v) => emit(change(v))));
  }
  filter(test) {
    return new Observable((emit) => this.subscribe((v) => test(v) && emit(v)));
  }
}
const clock = new Observable((emit) => {
  let n = 0;
  const id = setInterval(() => emit(++n), 10);
  return () => clearInterval(id);           // how to stop
});
const stop = clock.filter((n) => n % 2 === 0).map((n) => n * 100)
  .subscribe((v) => console.log(v));        // 200, 400, 600…
setTimeout(stop, 70);
```

Two properties matter:

- it is **lazy**: nothing happens until somebody subscribes;
- a subscription returns a way to **unsubscribe**. Forgot to call it? You've got a leak.

## Why it's loved

A search box in RxJS is almost a sentence:

```js
input$.pipe(
  map((e) => e.target.value),
  debounceTime(300),             // wait for a pause
  distinctUntilChanged(),        // ignore repeats
  switchMap((q) => search(q)),   // a new request cancels the old one
).subscribe(show);
```

Without it, that would be a timer, a variable, a comparison and an `AbortController`.

| Operator | On a new value, while the old task is running |
| --- | --- |
| `switchMap` | drops the old one (search) |
| `concatMap` | waits its turn (saving) |
| `mergeMap` | runs both (uploading files) |
| `exhaustMap` | ignores the new one (the "Pay" button) |

## Hot and cold

A **cold** observable starts anew for each subscriber (a request, a timer). A **hot** one lives by itself, and subscribers hear only what is said after they arrive (clicks, a radio).

Is RxJS needed in every project? No. For two or three events, ordinary listeners are clearer.
