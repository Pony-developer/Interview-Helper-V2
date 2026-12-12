Напишіть `spy(impl = () => undefined)` — функцію, що поводиться як `impl` і запам'ятовує, як нею користувалися:

- `calls`: масив списків аргументів; `results`: масив `{ type: "return", value }` або `{ type: "throw", value }`;
- `callCount` (гетер) і `calledWith(...args)`: чи викликали її хоч раз саме з цими аргументами (порівнюйте `Object.is` поелементно)?
- `returns(value)` замінює реалізацію на таку, що повертає `value`, `throws(error)` — на таку, що кидає; обидва повертають шпигуна;
- `reset()` забуває виклики.

`this` має передаватися реалізації.

## Очікуваний вивід

```text
4 10
[ [ 2 ], [ 5 ] ] 2 true false
stubbed [ 4, 10, 'stubbed' ]
caught disk full throw
0 []
3 false true
```
