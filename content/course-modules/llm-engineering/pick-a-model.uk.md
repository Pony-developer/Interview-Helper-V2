П'ять моделей пройшли тест на 200 випадках. Оберіть потрібну, і не за відчуттям, а за розрахунком.

Ціни вигадані: справжні дивіться на сторінці провайдера. У `Model` вони вказані за **мільйон** токенів.

- `report(model, runs)`: частка правильних відповідей, середня ціна запиту × 1000 і 95-й перцентиль часу: відсортуйте час і візьміть елемент номер `ceil(0.95 * n)`, рахуючи від 1;
- `full_cost(report, failure)`: ціна 1000 задач, якщо кожну неправильну відповідь людина виправляє за `failure`;
- `pareto(reports)`: приберіть модель, якщо є інша, яка **не гірша** за всіма трьома властивостями й **краща** хоча б за однією. Порядок збережіть. Дві однакові лишаються обидві;
- `pick(...)`: перегляньте моделі й запишіть, чому якась не підходить; рахується лише перша причина:
  1. бракує можливості з `needs`: `no images` (кілька — за абеткою, через кому);
  2. якість нижча за потрібну: `quality 0.80`;
  3. надто повільна: `p95 6.1 s`.

  Серед решти візьміть ту, у якої найменша `full_cost`. Якщо нічого не лишилося — `ValueError("nothing fits: …")` зі словником причин;
- `cascade(...)`: `first` відповідає на всі випадки. Де `trusted` хибне, випадок іде ще й до `second`: рахується її відповідь, а гроші й час додаються. Назва — `small+large`.

Погляньте на результат: каскад майже такий самий добрий, як велика модель, за частку її ціни. Чим йому довелося заплатити?

## Очікуваний результат

```text
by hand: Report(name='quick', quality=0.5, cost=3.0, p95=9)
p95 of 1..40: 38
small          quality 75.0%, 1000 requests   0.50, p95  1.2 s, with failures 125.50
middle         quality 92.5%, 1000 requests   5.99, p95  2.5 s, with failures  43.49
large          quality 97.0%, 1000 requests  20.06, p95  5.1 s, with failures  35.06
old-large      quality 87.5%, 1000 requests  31.78, p95  7.7 s, with failures  94.28
own-server     quality 70.5%, 1000 requests   1.26, p95  3.9 s, with failures 148.76
worth considering: ['small', 'middle', 'large']
twins stay both: 2
{'failure': 0} -> small {}
{'failure': 0.5} -> large {}
{'failure': 0.02, 'quality': 0.85, 'p95': 4} -> middle {'small': 'quality 0.75', 'large': 'p95 5.1 s', 'old-large': 'p95 7.7 s', 'own-server': 'quality 0.70'}
{'failure': 0.5, 'needs': {'private'}} -> own-server {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private'}
{'failure': 0.5, 'needs': {'private'}, 'quality': 0.9} -> ValueError: nothing fits: {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private', 'own-server': 'quality 0.70'}
small+large    quality 95.5%, 1000 requests   5.43, p95  5.4 s, with failures  27.93
asked the large one: 50 times of 200
```
