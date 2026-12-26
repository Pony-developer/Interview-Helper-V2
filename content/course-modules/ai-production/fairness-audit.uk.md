Модель вирішує, кому дозволити оплату після доставки. Перевірте, чи однаково вона ставиться до вікових груп, і не поспішайте з висновками.

`rows` — список `Row(group, experience, approved, good)`: вікова група, `new` або `regular`, чи схвалила модель і чи людина справді заплатила.

`rates(rows)`: словник за абеткою: група → `(n, approved, tpr, fpr)`: скільки, частка схвалених, частка схвалених серед тих, хто заплатив, і серед тих, хто ні. Частки округлені до 2 знаків; якщо рахувати немає серед кого, `None`.

`impact(rows, minimum=30)`: найменша частка схвалених, поділена на найбільшу, 2 знаки, лише серед груп, де щонайменше `minimum` рядків. Менш як дві такі групи: `None`. Якщо найбільша 0, це 1.0.

`small(rows, minimum=30)`: відсортований список груп, про які нічого не можна сказати.

`difference(rows, a, b)`: скільки стандартних похибок розділяє частки схвалених у `a` і `b`: `(pa - pb) / sqrt(p * (1 - p) * (1/na + 1/nb))`, де `p` — їхня спільна частка; 1 знак. Якщо `p` дорівнює 0 або 1, це 0.0.

`within(rows)`: словник за абеткою: досвід → `impact` рядків із цим досвідом.

`conclusion(rows)`:

- `impact` дорівнює `None`: `not enough data`;
- `impact >= 0.8`: `no signs`;
- візьміть групи (не малі) з найменшою та найбільшою часткою (за рівної — перша за абеткою). Якщо модуль `difference` менший за 2: `may be chance`;
- якщо в усіх значеннях `within` impact дорівнює `None` або щонайменше 0,8: `explained by experience`;
- інакше `unequal: regular`, зі списком досвідів через кому, де impact менший за 0.8.

«Пояснено» не означає «виправдано»: можливо, сама вимога досвіду несправедлива до когось. Але це інша розмова й інше виправлення.

## Очікуваний результат

```text
rates: {'old': (50, 0.8, 1.0, 0.5), 'teen': (5, 0.0, 0.0, None), 'young': (40, 0.5, 0.67, 0.0)}
impact: 0.62 0.0 None | small: ['teen']
nobody approved: 1.0
difference: -3.0 3.0 0.0
equal: 0.92, within {'new': 0.92} -> no signs
few people: 0.75, within {'new': 0.75} -> may be chance
one group: None, within {'new': None} -> not enough data
a different experience: 0.63, within {'new': 0.98, 'regular': 0.98} -> explained by experience
a different treatment: 0.55, within {'new': 0.96, 'regular': 0.67} -> unequal: regular
hidden: 0.91, within {'new': 0.5, 'regular': 0.78} -> no signs
```
