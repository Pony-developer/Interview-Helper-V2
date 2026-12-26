«Тварина не перейшла вулицю, бо **вона** була надто втомлена». Щоб зрозуміти слово «вона», треба подивитися на «тварина». Увага дає мережі цю здатність: кожне слово саме обирає, на які інші дивитися.

## М'який пошук

У словнику Python ключ або збігається, або ні. Увага — це словник, де все збігається **трохи**:

- **запит** (query, Q): що це слово шукає;
- **ключ** (key, K): як кожне слово можна знайти;
- **значення** (value, V): що воно передасть, якщо його знайшли.

Запит порівнюють з усіма ключами скалярним добутком, softmax перетворює оцінки на частки, а відповідь — сума значень із цими частками:

```text
attention(Q, K, V) = softmax(Q Kᵀ / √d) V
```

```python
import numpy as np

words = ["animal", "street", "it"]
K = np.array([[3.0, 0.0], [0.0, 3.0], [1.0, 1.0]])            # "a living being", "a place"
V = np.array([[10.0, 0.0], [0.0, 10.0], [0.0, 0.0]])
q = np.array([2.0, 0.3])                                      # "it" is looking for someone who gets tired
scores = K @ q / np.sqrt(2)
weights = np.exp(scores) / np.exp(scores).sum()
print(dict(zip(words, weights.round(2).tolist())))
print("the new vector of 'it':", (weights @ V).round(2))
```

```text
{'animal': 0.91, 'street': 0.02, 'it': 0.07}
the new vector of 'it': [9.09 0.25]
```

«It» зібрало зміст слова «animal». У справжній мережі ніхто не пише таких чисел вручну.

## Звідки беруться Q, K та V

У **самоувазі** (self-attention) усі три роблять із тих самих слів, множачи їхні вектори на три матриці:

```python
Q, K, V = x @ W_q, x @ W_k, x @ W_v        # x: (words, size)
```

Матриці — єдине, що тут вивчається. Кількості слів у їхніх формах немає, тож один шар працює з текстом будь-якої довжини.

У **перехресній увазі** (cross-attention) запити беруть з одного місця, а ключі та значення — з іншого: переклад дивиться на оригінал, текст на картинку.

## Навіщо ділити на √d

Що довші вектори, то більші їхні скалярні добутки, а softmax перетворює великі числа на «все або нічого»:

```python
import numpy as np

rng = np.random.default_rng(0)
softmax = lambda z: np.exp(z - z.max()) / np.exp(z - z.max()).sum()
for d in (4, 64, 1024):
    q, K = rng.normal(size=d), rng.normal(size=(1000, 10, d))
    scores = K @ q
    share = lambda s: np.mean([softmax(row).max() for row in s])
    print(f"d = {d:4}: spread {scores.std():5.1f}, the largest share {share(scores):.2f}, after dividing {share(scores / np.sqrt(d)):.2f}")
```

```text
d =    4: spread   0.7, the largest share 0.24, after dividing 0.16
d =   64: spread   8.0, the largest share 0.87, after dividing 0.32
d = 1024: spread  30.9, the largest share 0.97, after dividing 0.31
```

Якщо одна вага 1, а решта 0, градієнт softmax близький до нуля й шар не вчиться. Ділення на √d тримає оцінки звичайного розміру.

## Маски

Іноді слово не повинне щось бачити. Тоді замість оцінки ставлять −∞, і після softmax частка дорівнює рівно 0:

```python
import numpy as np

scores = np.array([[2.0, 1.0, 3.0], [1.0, 2.0, 5.0], [0.0, 1.0, 1.0]])
allowed = np.tril(np.ones((3, 3), bool))                      # only itself and what was before
scores = np.where(allowed, scores, -np.inf)
print((np.exp(scores) / np.exp(scores).sum(axis=1, keepdims=True)).round(2))
```

```text
[[1.   0.   0.  ]
 [0.27 0.73 0.  ]
 [0.16 0.42 0.42]]
```

- **Каузальна маска** ховає майбутнє. GPT вчиться передбачати наступне слово й не повинна його бачити.
- **Маска доповнення** (padding) ховає токени, якими доповнили короткі тексти.

Чому −∞ перед softmax, а не нулі після? Бо після частки вже не давали б у сумі 1.

## У PyTorch

```python
import torch.nn.functional as F

out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
```

Це швидка версія для відеокарт (зокрема так звана Flash Attention). Вона не будує в пам'яті всю таблицю ваг, але результат той самий. У її `attn_mask` значення `True` означає «можна дивитися». Обережно: у старішому `nn.MultiheadAttention` навпаки, `True` означає «приховано».
