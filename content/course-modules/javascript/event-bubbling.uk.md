Щоб зрозуміти події, напишіть їх самі. Клас `Node2` (елемент) має `name`, `parent` і методи:

- `on(type, fn, { capture = false, once = false } = {})`;
- `dispatch(type)`: створює подію з `type`, `target`, `currentTarget`, `defaultPrevented` і методами `stopPropagation()` та `preventDefault()`. Вона проходить занурення (від кореня вниз), потім спливання (від цілі вгору). На самій цілі спершу працюють обробники занурення. Повертає `!event.defaultPrevented`.

`stopPropagation` дає довиконатися решті обробників **того самого елемента й фази**.

## Очікуваний вивід

```text
capture page <- item
item item <- item
once list <- item
bubble page <- item
true
---
capture page <- item
item item <- item
false
--- true
```
