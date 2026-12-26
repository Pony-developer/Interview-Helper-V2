Перш ніж дозволити моделі оцінювати тисячі відповідей, перевірте її на тих, які вже оцінили люди. А потім скористайтеся знанням про її помилки.

`marks` — список пар `(людина, суддя)`; кожна оцінка — `"good"` або `"bad"`. Людина має рацію за означенням.

`check_judge(marks)` повертає словник, усі числа округлено до 2 знаків:

- `agreement`: частка однакових оцінок;
- `caught`: серед поганих, на думку людини, частка тих, які суддя назвав поганими;
- `false_alarms`: серед добрих, на думку людини, частка тих, які суддя назвав поганими;
- `kappa`: згода понад випадкову, `(agreement - chance) / (1 - chance)`, де `chance` — імовірність збігу, якби обидва оцінювали навмання зі своїми частками: `частка добрих(людина) * частка добрих(суддя) + те саме для поганих`. Якщо `chance` дорівнює 1, то `0.0`.

Якщо ділити немає на що (немає поганих або немає добрих), значення — `None`. Округлюйте лише наприкінці.

`usable(check)` повертає `True`, якщо `caught` щонайменше 0,7, `false_alarms` щонайбільше 0,2 і жодне з них не `None`.

`true_bad_share(observed, caught, false_alarms)`: суддя назвав поганою частку `observed`. Яка справжня? Побачене складається з упійманих поганих і добрих, які названо поганими: `observed = real * caught + (1 - real) * false_alarms`. Знайдіть `real`, обмежте його проміжком від 0 до 1. Якщо `caught` не більше за `false_alarms`, суддя непридатний: `None`.

`duel(judge, a, b)` порівнює дві відповіді. `judge(first, second)` повертає `"first"` або `"second"`. Спитайте двічі, помінявши їх місцями, і поверніть `"a"`, `"b"` або `"tie"`, якщо суддя передумав.

`tournament(judge, pairs)` повертає словник із кількістю `a`, `b` та `tie`, а також `first`: частку всіх питань, у яких суддя обрав того, хто стояв першим (2 знаки). Близько 0,5 — нормально, набагато більше означає, що він дивиться на місце.

## Очікуваний результат

```text
attentive         {'agreement': 0.93, 'caught': 0.87, 'false_alarms': 0.06, 'kappa': 0.75} usable
always says good  {'agreement': 0.9, 'caught': 0.0, 'false_alarms': 0.0, 'kappa': 0.0} not usable
picky             {'agreement': 0.6, 'caught': 1.0, 'false_alarms': 0.44, 'kappa': 0.2} not usable
tosses a coin     {'agreement': 0.5, 'caught': 0.5, 'false_alarms': 0.5, 'kappa': 0.0} not usable
only good ones: {'agreement': 1.0, 'caught': None, 'false_alarms': 0.0, 'kappa': 0.0} False
--- the real share of bad ones
the judge says 18%, in reality: 0.148
the judge says 5%, in reality: 0.0
the judge says 95%, in reality: 1.0
the judge says 30%, in reality: 0.6
the judge says 50%, in reality: None
--- duels
honest          ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}
lazy            ['tie', 'tie', 'tie', 'tie'] {'a': 0, 'b': 0, 'tie': 4, 'first': 1.0}
fair_but_first  ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}
```
