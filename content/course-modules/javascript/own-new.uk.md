Напишіть дві функції без `new`, `instanceof` і `Reflect.construct`:

- `create(Fn, ...args)` робить те саме, що `new Fn(...args)`, зокрема коли конструктор повертає об'єкт;
- `isInstance(obj, Fn)` робить те саме, що `obj instanceof Fn`. Примітиви ніколи не є екземплярами.

## Очікуваний вивід

```text
3 7 true
{ replaced: true } true
true true false
true false false
```
