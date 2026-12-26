У таблиці можуть бути сотні стовпців, а в ембедингу — 1500 чисел. Багато з них повторюють одне одного, і цим можна скористатися.

## PCA

**Метод головних компонент** (principal component analysis) знаходить напрямки, уздовж яких дані змінюються найбільше, і лишає лише кілька перших. Його математику, SVD, ви знаєте з попереднього курсу.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)                      # pictures of 8 × 8 = 64 pixels
share = PCA().fit(X).explained_variance_ratio_.cumsum()
print("variance kept by 2, 10, 30 components:", share[[1, 9, 29]].round(2).tolist())
for n in (2, 10, 30, 64):
    model = make_pipeline(PCA(n, random_state=0), StandardScaler(), LogisticRegression(max_iter=1000))
    print(f"{n:2} numbers instead of 64: accuracy {cross_val_score(model, X, y).mean():.2f}")
```

```text
variance kept by 2, 10, 30 components: [0.29, 0.74, 0.96]
 2 numbers instead of 64: accuracy 0.58
10 numbers instead of 64: accuracy 0.89
30 numbers instead of 64: accuracy 0.91
64 numbers instead of 64: accuracy 0.91
```

Половина чисел несе майже все. Для чого це: пришвидшити й зменшити дані, прибрати шум, подивитися на них на плоскому графіку.

- Стандартизуйте стовпці, якщо вони в різних одиницях.
- PCA вивчається з даних, тож стоїть усередині конвеєра.
- Компоненти — це суміші стовпців, і пояснити їх людям важко.
- Найбільша дисперсія — не завжди те, що важливо для відповіді.

## Картинки: t-SNE та UMAP

Щоб побачити групи у хмарі ембедингів, беруть **t-SNE** та **UMAP**. Вони розкладають точки на площині так, щоб сусіди лишалися сусідами. Картинки гарні, і їх легко прочитати неправильно:

- відстані між далекими групами й розміри груп майже нічого не означають;
- з іншими налаштуваннями картинка буде іншою, а групи можуть з'явитися навіть у шумі.

Використовуйте їх, щоб роздивлятися й знаходити питання, а не доводити, і не кластеризуйте за координатами такої картинки без перевірки.

## Аномалії

**Аномалія** — це рядок, не схожий на решту: зламаний датчик, шахрайство, атака, збій. Міток зазвичай мало або немає, тож вивчають **звичайне** й шукають те, що не вкладається.

Один стовпець: порахуйте, наскільки значення далеке від медіани, в одиницях звичного розкиду. Середнє не підійде, бо його зсуває сама аномалія.

Багато стовпців: кожне значення може бути звичайним, а поєднання — ні. Навантаження процесора 10% — нормально, тисяча запитів на секунду — нормально, але не разом. **Isolation Forest** розрізає дані навмання: дивну точку від решти відділяють кілька розрізів.

```python
import numpy as np
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(0)
requests = rng.uniform(100, 1000, 1000)
usual = np.c_[requests, requests / 12 + rng.normal(0, 3, 1000)]           # load follows requests
strange = np.array([[1000.0, 10.0], [120.0, 80.0]])
model = IsolationForest(random_state=0).fit(usual)
print("usual rows marked:", (model.predict(usual) == -1).mean() < 0.35, "| strange:", model.predict(strange))
print("stranger than every usual one:", (model.score_samples(strange).max() < model.score_samples(usual)).mean() > 0.95)
```

```text
usual rows marked: True | strange: [-1 -1]
stranger than every usual one: True
```

Інший спосіб — **відновлення**: стисніть рядки через PCA (або нейронну мережу) і відновіть. Звичайне відновлюється добре, а дивне — ні. Це ви напишете в практиці.

## Що з ними робити

- Поріг обирають за силами команди: «ми можемо переглянути 20 випадків на день». Тож вимірюйте **precision серед перших 20**.
- Незвичне не означає погане. Це може бути новий великий клієнт.
- Відповіді тих, хто перевіряє, — це мітки. Коли їх кілька сотень, навчіть звичайний класифікатор: він майже завжди кращий за детектор, який нічого не знає про мету.
- Стежте й за самим детектором: якщо частка аномалій росте, часто це не світ збожеволів, а змінилися дані.
