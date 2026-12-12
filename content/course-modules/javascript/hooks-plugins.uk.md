Напишіть клас `Hooks` із трьома видами хуків. `add(name, kind)` оголошує хук (`"waterfall"`, `"parallel"` або `"bail"`) і повертає `this`; `tap(name, plugin, fn)` додає обробник. Виклики:

- `waterfall(name, value)`: кожен обробник отримує результат попереднього; `undefined` від обробника означає «без змін»;
- `parallel(name, ...args)`: викликає всі обробники й нічого не повертає;
- `bail(name, ...args)`: повертає перший результат, що не є `undefined`, не викликаючи решти.

Виклик неоголошеного хука або виклик не того виду кидає `Error("Hook x is not y")`. `list(name)` дає назви плагінів по порядку.

## Очікуваний вивід

```text
HI 🙂
saved 7
words 3
file ./util | package react
[ 'emoji', 'noop', 'shout' ]
Hook render is not bail
Hook missing is not waterfall
```
