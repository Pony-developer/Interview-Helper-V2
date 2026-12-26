Модель шукає зв'язки між стовпцями, які їй дали. Якщо важливого у стовпцях немає, не допоможе жодна модель. Створювати ознаки — це розповідати моделі, що ви знаєте про задачу.

## Одна добра ознака

В офісі скаржаться, коли надто холодно **або** надто жарко. Лінійна модель може сказати лише «що тепліше, то більше скарг» або навпаки:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
temperature, people = rng.uniform(14, 28, 1000), rng.integers(1, 30, 1000)
complaint = (np.abs(temperature - 21) + rng.normal(0, 0.5, 1000) > 4).astype(int)
model = make_pipeline(StandardScaler(), LogisticRegression())
print("temperature as is:       ", cross_val_score(model, np.c_[people, temperature], complaint).mean().round(2))
print("plus distance from 21 °C:", cross_val_score(model, np.c_[people, temperature, np.abs(temperature - 21)], complaint).mean().round(2))
```

```text
temperature as is:        0.58
plus distance from 21 °C: 0.94
```

Один стовпець, створений людиною, яка знає, що таке 21 °C, зробив те, чого для цієї моделі не зробила б жодна кількість даних.

Що зазвичай працює:

- **відношення й різниці**: ціна за метр, частка повернених замовлень, «сьогодні проти звичного»;
- **кількості за період**: візити за 7 і 30 днів та їх відношення;
- **час від події**: дні від останнього замовлення;
- **позначки**: свято, перше замовлення, пропуск у даних.

## Час

Із дати беріть те, що важливо: годину, день тижня, місяць, свято. Година — це коло, 23 і 0 — сусіди. Для лінійних моделей її описують двома числами:

```python
import numpy as np

hour = np.array([0, 6, 12, 23])
circle = np.c_[np.sin(2 * np.pi * hour / 24), np.cos(2 * np.pi * hour / 24)]
print(circle.round(2).tolist())
print("from 23 to 0:", np.linalg.norm(circle[3] - circle[0]).round(2), "| from 12 to 0:", np.linalg.norm(circle[2] - circle[0]).round(2))
```

```text
[[0.0, 1.0], [1.0, 0.0], [0.0, -1.0], [-0.26, 0.97]]
from 23 to 0: 0.26 | from 12 to 0: 2.0
```

## Багато категорій

One-hot для 5000 міст дає 5000 стовпців. Інші способи:

- об'єднати рідкісні в «інше»: `OneHotEncoder(min_frequency=20)`;
- замінити категорію її **частотою**;
- **target encoding**: замінити середнім цільової змінної. Це потужно, але небезпечно: для міста, яке трапляється раз, «середнє» — це сама відповідь. Беріть `TargetEncoder` зі scikit-learn: він рахує середні на інших частинах і підтягує рідкісні до загального середнього.

## Текст

Найпростіше — **TF-IDF**: стовпець для кожного слова, а в ньому — як часто слово трапляється в цьому тексті, помножене на те, наскільки воно рідкісне в інших.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

texts = ["the card was charged twice", "the card was declined", "the courier lost the parcel"]
vectorizer = TfidfVectorizer()
table = vectorizer.fit_transform(texts)
weights = dict(zip(vectorizer.get_feature_names_out(), table.toarray()[1].round(2).tolist()))
print(table.shape, {word: w for word, w in weights.items() if w})
```

```text
(3, 9) {'card': 0.48, 'declined': 0.63, 'the': 0.37, 'was': 0.48}
```

«Declined» важить більше за «the»: саме це слово вирізняє текст. Разом із логістичною регресією це сильне базове рішення для сортування листів. Його межа в тому, що «parcel» і «package» для нього не мають нічого спільного.

Це розв'язують **ембединги** з мовної моделі: текст стає вектором із кількох сотень чисел, а близькі за змістом тексти мають близькі вектори. Це звичайні числові ознаки: обчисліть їх раз, збережіть і навчіть на них логістичну регресію.

## Які лишити

Зайві ознаки сповільнюють, роблять модель крихкою й додають шуму. Приберіть ознаку, якщо без неї якість на крос-валідації не гіршає. А перш ніж додати, спитайте про її ціну в роботі: чи доступна вона в момент передбачення, скільки часу її отримувати, хто за неї відповідає?

Градієнтний бустинг сам знаходить багато поєднань, а нейронні мережі створюють ознаки з пікселів і слів. Але навіть вони не можуть знати, що вчора було свято, доки ви не скажете.
