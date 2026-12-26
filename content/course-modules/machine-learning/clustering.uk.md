Інколи правильних відповідей немає: десять тисяч листів, і ніхто їх не розклав. **Кластеризація** ділить об'єкти на групи так, щоб схожі були разом. Що означають групи, алгоритм не знає: назви їм дає людина.

## K-means

1. Поставте десь `k` центрів.
2. Кожна точка йде до найближчого центра.
3. Кожен центр переходить у середнє своїх точок.
4. Повторюйте 2 і 3, доки щось змінюється.

```python
import numpy as np
from sklearn.cluster import KMeans

rng = np.random.default_rng(0)
visits = np.r_[rng.normal(3, 1, 50), rng.normal(20, 3, 50), rng.normal(5, 1, 50)]
bill = np.r_[rng.normal(10, 2, 50), rng.normal(15, 3, 50), rng.normal(90, 9, 50)]
X = np.c_[visits, bill]
model = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
order = np.argsort(model.cluster_centers_[:, 0])
for k in order:
    print("visits a month", model.cluster_centers_[k][0].round(1), "| bill", model.cluster_centers_[k][1].round(), "| customers", (model.labels_ == k).sum())
```

```text
visits a month 3.1 | bill 10.0 | customers 50
visits a month 5.0 | bill 88.0 | customers 50
visits a month 20.1 | bill 15.0 | customers 50
```

Тепер назви: «рідко й ощадливо», «рідко, але щедро», «завсідники». Саме це й було потрібно менеджеру.

Результат залежить від того, де були центри на початку, тож алгоритм запускають кілька разів (`n_init`) і беруть найкращу спробу.

**Масштабуйте ознаки!** K-means вимірює відстані, і стовпець у тисячах вирішить усе.

## Скільки кластерів

**Інерція**, сума квадратів відстаней до центрів, завжди падає зі зростанням `k`, тож обирати за мінімумом не можна. Є дві підказки:

- **лікоть**: після якого `k` падіння різко сповільнюється;
- **силует**, від −1 до 1: наскільки точка ближча до свого кластера, ніж до сусіднього.

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score

X, _ = make_blobs(400, centers=[[0, 0], [6, 0], [3, 6], [9, 7]], cluster_std=1, random_state=0)
for k in range(2, 7):
    model = KMeans(k, n_init=10, random_state=0).fit(X)
    print(f"k = {k}: inertia {model.inertia_:5.0f}, silhouette {silhouette_score(X, model.labels_):.2f}")
```

```text
k = 2: inertia  4323, silhouette 0.49
k = 3: inertia  2506, silhouette 0.55
k = 4: inertia   787, silhouette 0.69
k = 5: inertia   705, silhouette 0.60
k = 6: inertia   631, silhouette 0.50
```

Але найчастіше `k` приходить із життя: «ми можемо підготувати чотири різні листи». І пам'ятайте: k-means знайде групи навіть там, де їх немає.

## Інші форми

K-means шукає круглі групи схожого розміру. **DBSCAN** і **HDBSCAN** шукають щільні місця будь-якої форми, самі знаходять кількість кластерів, а самотні точки позначають як шум (−1):

```python
from sklearn.cluster import DBSCAN, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score

X, truth = make_moons(400, noise=0.05, random_state=0)
print("k-means:", round(adjusted_rand_score(truth, KMeans(2, n_init=10, random_state=0).fit_predict(X)), 2))
print("DBSCAN: ", round(adjusted_rand_score(truth, DBSCAN(eps=0.2).fit_predict(X)), 2))
```

```text
k-means: 0.27
DBSCAN:  1.0
```

Скоригований індекс Ренда порівнює два поділи: 1 — повний збіг, 0 — випадковість. У житті порівнювати зазвичай нема з чим.

## Чи добре вийшло

Правильної відповіді немає, тож питайте інакше:

- **стійкість**: чи лишаються групи тими самими на іншій половині даних і з іншим `random_state`?
- **зміст**: прочитайте по десять прикладів із кожного кластера. Чи можете назвати його двома словами?
- **користь**: чи робитимете ви щось різне для різних груп?

## З текстами

Саме тут ШІ-інженер зустрічає кластеризацію найчастіше. Перетворіть листи на **ембединги**, кластеризуйте, а потім покажіть мовній моделі по десять прикладів із кожного кластера й попросіть назву. За годину знатимете, про що пишуть клієнти, і матимете чернетку тем для класифікатора.

Кластери допомагають і переглядати журнали асистента: які бувають питання і в якій групі найбільше поганих відповідей?
