Напишіть перевірку, яку нова модель проходить перед випуском, і міру дрейфу для даних після нього.

- `changes(y, old, new)`: скільки відповідей правильні лише в нової моделі (виправлено) і скільки лише в старої (зламано);
- `interval(y, old, new, times, seed)`: 95-відсотковий бутстреп-проміжок для різниці точностей «нова мінус стара». Щоразу витягніть `len(y)` номерів рядків із повтореннями, `rng.integers(0, n, n)`, **ті самі рядки для обох моделей**, і порахуйте різницю. Поверніть квантилі 0,025 та 0,975 звичайними числами;
- `gate(y, old, new, groups)`: список причин не випускати:
  - `"no proof that it's better"`, якщо нижній кінець `interval(…, times=1000, seed=0)` не вищий за 0;
  - `"worse for NAME"` для кожної групи, за абеткою, де точність упала більш ніж на 0,03;
- `drift(usual, now, parts)`: PSI. Поділіть вісь на `parts` проміжків за квантилями `usual`; перший і останній відкриті, щоб нові крайні значення теж кудись потрапили. З частками `a` (звичні) та `b` (тепер) це `Σ (b − a) · ln(b / a)`. Частки, менші за 0,0001, замініть на 0,0001, щоб не ділити на нуль.

Третя модель у перевірках краща загалом і гірша для однієї мови: одне число цього не показало б.

## Очікуваний результат

```text
fixed and broken: (2, 1)
better: the interval is above zero: True
almost the same: zero is inside: True
a small gain is proven on 2000 rows: True | on 150 rows: False
better []
same ["no proof that it's better"]
only_english ['worse for uk']
drift, the same data: True
drift, shifted data: True
values outside the old range are counted: True
```
