Проміс дає **одне** значення. А кліки, введені літери, повідомлення чату й ціни на біржі — це **багато** значень у часі. Для них є ідея **Observable**, найвідоміша з бібліотеки RxJS (вона входить до Angular).

| | Одне значення | Багато значень |
| --- | --- | --- |
| Ви питаєте | функція | ітератор |
| Вам повідомляють | проміс | Observable |

## Ідея на двадцять рядків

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

Важливі дві властивості:

- він **лінивий**: нічого не відбувається, доки хтось не підпишеться;
- підписка повертає спосіб **відписатися**. Забули викликати? Маєте витік.

## За що його люблять

Поле пошуку в RxJS — майже речення:

```js
input$.pipe(
  map((e) => e.target.value),
  debounceTime(300),             // wait for a pause
  distinctUntilChanged(),        // ignore repeats
  switchMap((q) => search(q)),   // a new request cancels the old one
).subscribe(show);
```

Без нього це були б таймер, змінна, порівняння й `AbortController`.

| Оператор | Нове значення, поки старе завдання ще триває |
| --- | --- |
| `switchMap` | кидає старе (пошук) |
| `concatMap` | чекає черги (збереження) |
| `mergeMap` | виконує обидва (завантаження файлів) |
| `exhaustMap` | ігнорує нове (кнопка «Оплатити») |

## Гарячі й холодні

**Холодний** Observable починається заново для кожного підписника (запит, таймер). **Гарячий** живе сам собою, і підписники чують лише те, що сказано після їхньої появи (кліки, радіо).

Чи потрібен RxJS у кожному проєкті? Ні. Для двох-трьох подій зрозуміліші звичайні обробники.
