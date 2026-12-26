**Витік даних** — це коли під час навчання модель отримує інформацію, якої не матиме в роботі. Повідомлення про помилку немає: оцінка просто стає чудовою. Тому це найдорожча помилка в машинному навчанні.

## Модель, яка передбачає шум

Тут і ознаки, і відповіді випадкові, тож навчитися нічого неможливо:

```python
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(1)
X, y = rng.normal(size=(100, 5000)), np.repeat([0, 1], 50)

best = SelectKBest(k=20).fit_transform(X, y)                       # chosen on ALL the rows
print("chosen before the split:", cross_val_score(LogisticRegression(), best, y).mean().round(2))

model = make_pipeline(SelectKBest(k=20), LogisticRegression())     # chosen inside each fold
print("chosen inside:          ", cross_val_score(model, X, y).mean().round(2))
```

```text
chosen before the split: 0.91
chosen inside:           0.53
```

Серед 5000 випадкових стовпців завжди є кілька, що випадково збіглися з відповідями. Ми обрали їх, дивлячись на рядки, на яких потім перевіряли. Помилка в одному рядку, а «результат» майже готовий до публікації.

## Звідки протікає

| Витік | Приклад | Захист |
| --- | --- | --- |
| підготовка до поділу | середнє, масштаб, добір ознак за всіма даними | покласти все в `Pipeline` |
| ознака з майбутнього | «кількість скарг», порахована сьогодні | спитати, коли значення стало відомим |
| замаскована відповідь | `refund_id`, коли передбачаємо повернення | перевірити кожну ознаку окремо |
| ті самі люди або копії | один клієнт в обох частинах | ділити за групами, прибирати копії |
| час | навчання на червні, перевірка на травні | ділити за часом |
| вибір на тесті | найкраща з 200 моделей | відкривати тест один раз |

**Конвеєр** (pipeline) назавжди закриває перший рядок: під час крос-валідації всі його кроки навчаються наново в кожній частині.

## Як помітити

- **Надто добре.** 0,99 на задачі, складній для людей, — привід шукати, а не святкувати.
- **Усе вирішує одна ознака.** Подивіться на важливості. Якщо перша ознака вдесятеро попереду решти, з'ясуйте, звідки вона.
- **У роботі значно гірше**, ніж на тесті.
- **Спитайте про кожну ознаку**: чи буде це значення вже в базі в момент передбачення і чи буде воно таким самим?

## Криві навчання

Нехай витоків немає, але якості бракує. Більше даних чи інша модель? Відповідь дає **крива навчання**: помилки за різної кількості навчальних даних.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import learning_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
models = {
    "logistic regression": make_pipeline(StandardScaler(), LogisticRegression()),
    "tree of depth 3": DecisionTreeClassifier(max_depth=3, random_state=0),
}
for name, model in models.items():
    sizes, train, check = learning_curve(model, X, y, train_sizes=[100, 400, 1400], cv=5, shuffle=True, random_state=0)
    print(name)
    for n, a, b in zip(sizes, train.mean(axis=1), check.mean(axis=1)):
        print(f"  {n:4} examples: training {a:.2f}, check {b:.2f}")
```

```text
logistic regression
   100 examples: training 1.00, check 0.83
   400 examples: training 1.00, check 0.91
  1400 examples: training 1.00, check 0.92
tree of depth 3
   100 examples: training 0.60, check 0.39
   400 examples: training 0.53, check 0.45
  1400 examples: training 0.47, check 0.44
```

- **Розрив** між навчанням і перевіркою, який зменшується: свободи моделі досить, і більше даних допоможе. Тут це логістична регресія.
- **Обидві близькі й обидві погані**: модель занадто проста. Удесятеро більше даних нічого не змінить. Тут це дерево глибини 3.

Ці дві хвороби називають **дисперсією** (variance: модель надто залежить від випадкових подробиць даних) і **зсувом** (bias: вона надто жорстка, щоб описати закономірність). Регуляризація зменшує першу й збільшує друге, а мистецтво — знайти середину.

| | Навчання погане | Навчання добре |
| --- | --- | --- |
| **Перевірка погана** | недонавчання: гнучкіша модель, кращі ознаки | перенавчання: більше даних, регуляризація, менше ознак |
| **Перевірка добра** | дивно: шукайте помилку в поділі | саме цього ми й хочемо |

## Де стеля?

Перш ніж боротися за останній відсоток, з'ясуйте, як справляються люди. Якщо два фахівці сходяться щодо теми листа в 90% випадків, модель із 89% майже дісталася стелі, і працювати треба над інструкцією для розмітки, а не над моделлю.
