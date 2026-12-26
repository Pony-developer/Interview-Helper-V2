Модель не знає, а оцінює: «кіт 0,7, пес 0,2, лис 0,1». Імовірність — це мова, якою про це можна говорити точно.

Імовірність — число від 0 (неможливо) до 1 (напевно). Її можна читати як частку, «у 7 випадках із 10», або як ступінь упевненості. Ймовірності всіх можливих результатів у сумі дають 1.

## Три правила

```text
P(не A)     = 1 − P(A)
P(A або B)  = P(A) + P(B) − P(A і B)
P(A і B)    = P(A) · P(B)                    лише якщо A і B незалежні
```

**Незалежні** означає, що одна подія нічого не каже про іншу. Перше й третє правила разом відповідають на питання «хоча б раз»:

```python
p_error = 0.01                        # one request in a hundred fails
for requests in (1, 10, 100, 500):
    print(requests, "requests: at least one error with probability", round(1 - (1 - p_error) ** requests, 3))
```

```text
1 requests: at least one error with probability 0.01
10 requests: at least one error with probability 0.096
100 requests: at least one error with probability 0.634
500 requests: at least one error with probability 0.993
```

Та сама арифметика пояснює, чому довгі ланцюжки крихкі: агент, у якого кожен крок правильний у 95% випадків, проходить 10 кроків без помилки лише в 60%.

Незалежність — це припущення, і часто хибне. Якщо дата-центр постачальника не працює, усі ваші запити падають разом.

## Умовна ймовірність

`P(A | B)` — це ймовірність A, **якщо відомо**, що сталося B. Дивимося лише на випадки з B:

```text
P(A | B) = P(A і B) / P(B)
```

```python
# 200 support tickets: (urgent, mentions "refund")
tickets = {(True, True): 24, (True, False): 16, (False, True): 36, (False, False): 124}
total = sum(tickets.values())

p_urgent = (24 + 16) / total
p_refund = (24 + 36) / total
print("P(urgent) =", p_urgent)
print("P(urgent | refund) =", 24 / (24 + 36))
print("P(refund | urgent) =", 24 / (24 + 16))
```

```text
P(urgent) = 0.2
P(urgent | refund) = 0.4
P(refund | urgent) = 0.6
```

Слово "refund" подвоює шанси, що звернення термінове, тож події залежні. І зверніть увагу: `P(urgent | refund)` та `P(refund | urgent)` — **різні числа**. Усі пси — тварини, але не всі тварини — пси.

## Ланцюжок мовної моделі

З означення випливає, що `P(A і B) = P(A) · P(B | A)`, без жодного припущення про незалежність. Застосуйте це до тексту слово за словом:

```text
P("the cat sat") = P("the") · P("cat" | "the") · P("sat" | "the cat")
```

Саме це й є **мовна модель**: функція, що дає ймовірність наступного токена, коли відомі попередні.

```python
import math

steps = {"the": 0.05, "cat": 0.01, "sat": 0.2}        # P(token | the tokens before it)
print("probability:", math.prod(steps.values()))
print("log probability:", round(sum(math.log(p) for p in steps.values()), 3))
```

```text
probability: 0.0001
log probability: -9.21
```

Число мале навіть для звичайного речення, бо можливих речень дуже багато. Воно корисне для **порівняння**: яке з двох продовжень імовірніше. І воно про те, наскільки текст звичний, а не чи правдивий він.

## Формула повної ймовірності

Якщо випадки B і «не B» охоплюють усе, додайте обидва шляхи до A:

```text
P(A) = P(A | B)·P(B) + P(A | не B)·P(не B)
```

Вона знадобиться в наступній лекції, де ми перевертатимемо умови.
