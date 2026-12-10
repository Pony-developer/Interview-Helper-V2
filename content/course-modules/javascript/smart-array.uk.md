Два проксі:

- `smart(array)`: від'ємні індекси рахуються від кінця і для читання, і для запису (`arr[-1]`), решта працює як звичайно;
- `readonly(obj)`: будь-яка спроба запису чи видалення кидає `TypeError("read-only")`, зокрема у вкладених об'єктах.

## Очікуваний вивід

```text
z x x undefined
4 x-y-end-more [ 1, 1, 3, 4 ]
80 h
TypeError read-only
TypeError read-only
TypeError read-only
```
