import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const KMEANS_CHECKS = py`
rng = np.random.default_rng(0)
truth = np.repeat([0, 1, 2, 3], 50)
X = np.array([[0, 0], [8, 0], [0, 9], [9, 8]])[truth] + rng.normal(0, 1, (200, 2))

print(first_centres(np.array([[0.0, 0], [1, 0], [10, 0], [0, 6]]), 3).tolist())
model = KMeans(4).fit(X)
print("groups found:", adjusted_rand_score(truth, model.labels) > 0.99, "| sizes:", sorted(np.bincount(model.labels).tolist()))
print("each centre is the mean of its points:", all(np.allclose(model.centres[k], X[model.labels == k].mean(axis=0)) for k in range(4)))
print("new points:", (model.predict(np.array([[8.0, 1.0], [0.5, 9.0]])) == model.predict(np.array([[8.0, 0.0], [0.0, 9.0]]))).all())

theirs = SklearnKMeans(4, n_init=10, random_state=0).fit(X)
print("inertia as in scikit-learn:", np.isclose(model.inertia, theirs.inertia_))
falls = [KMeans(k).fit(X).inertia for k in range(1, 7)]
print("inertia always falls:", falls == sorted(falls, reverse=True), "| so choose by silhouette:", choose_k(X, range(2, 7)))
`;

const ANOMALY_CHECKS = py`
times = [120, 130, 125, 118, 122, 900, 128, 5, 124]
print(robust_scores(times).tolist())
print("usual z-score of 900:", round((900 - np.mean(times)) / np.std(times), 1))
print(robust_scores([3, 3, 3, 3, 9]).tolist())

rng = np.random.default_rng(0)
load = rng.uniform(10, 100, 400)
X = np.c_[load, 2 * load, 0.5 * load] + rng.normal(0, 1, (400, 3))      # processor, requests, memory go together
strange = np.array([[50.0, 100, 50], [80, 60, 40], [20, 40, 40]])         # each number is ordinary, together they aren't
everything = np.vstack([X, strange])
print("by single columns nothing is seen:", max(np.abs(robust_scores(everything[:, j]))[-3:].max() for j in range(3)) < 3)

detector = Reconstruction(1).fit(X)
errors = detector.errors(everything)
print("the largest errors:", sorted(np.argsort(-errors)[:3].tolist()))
limit = detector.limit(X, 0.99)
print("alarms on usual data:", int((detector.errors(X) > limit).sum()), "of 400 | strange ones caught:", int((errors[-3:] > limit).sum()))
print("precision of the first 3 and 6:", precision_at(np.r_[np.zeros(400), np.ones(3)], errors, 3), precision_at(np.r_[np.zeros(400), np.ones(3)], errors, 6))
`;

export const unsupervisedModule: ModuleDef = {
  slug: "unsupervised",
  title: L("Learning without answers", "Навчання без відповідей"),
  slides: [
    lecture("clustering", L("Clustering", "Кластеризація")),
    pyPractice({
      slug: "write-kmeans",
      title: L("Practice: Write k-means", "Практика: Напишіть k-means"),
      starter: py`import numpy as np
from sklearn.cluster import KMeans as SklearnKMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score

def first_centres(X, k):
    """The first centre is the first row. Each next one is the row farthest from its nearest chosen centre."""
    # TODO
    return X[:k]

class KMeans:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        """Sets centres, labels and inertia (the sum of squared distances to the nearest centre). Repeat: each point
        goes to the nearest centre, each centre moves to the mean of its points, until the labels stop changing."""
        # TODO
        self.centres, self.labels, self.inertia = X[: self.k], np.zeros(len(X), int), 0.0
        return self

    def predict(self, X):
        """The number of the nearest centre for each row."""
        # TODO
        return np.zeros(len(X), int)

def choose_k(X, options):
    """The k with the largest silhouette_score."""
    # TODO
    return 0

# ---- Checks: don't change the code below ----${KMEANS_CHECKS}`,
      solution: py`import numpy as np
from sklearn.cluster import KMeans as SklearnKMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score

def squared_distances(X, centres):
    return ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)

def first_centres(X, k):
    """The first centre is the first row. Each next one is the row farthest from its nearest chosen centre."""
    chosen = [X[0]]
    while len(chosen) < k:
        chosen.append(X[squared_distances(X, np.array(chosen)).min(axis=1).argmax()])
    return np.array(chosen)

class KMeans:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        """Sets centres, labels and inertia (the sum of squared distances to the nearest centre). Repeat: each point
        goes to the nearest centre, each centre moves to the mean of its points, until the labels stop changing."""
        self.centres, self.labels = first_centres(X, self.k), None
        while True:
            labels = self.predict(X)
            if self.labels is not None and (labels == self.labels).all():
                break
            self.labels = labels
            self.centres = np.array([
                X[labels == j].mean(axis=0) if (labels == j).any() else self.centres[j] for j in range(self.k)
            ])
        self.inertia = float(squared_distances(X, self.centres).min(axis=1).sum())
        return self

    def predict(self, X):
        """The number of the nearest centre for each row."""
        return squared_distances(X, self.centres).argmin(axis=1)

def choose_k(X, options):
    """The k with the largest silhouette_score."""
    return max(options, key=lambda k: silhouette_score(X, KMeans(k).fit(X).labels))

# ---- Checks: don't change the code below ----${KMEANS_CHECKS}`,
      expectedOutput: "[[0.0, 0.0], [10.0, 0.0], [0.0, 6.0]]\ngroups found: True | sizes: [50, 50, 50, 50]\neach centre is the mean of its points: True\nnew points: True\ninertia as in scikit-learn: True\ninertia always falls: True | so choose by silhouette: 4\n",
    }),
    lecture("pca-and-anomalies", L("Fewer dimensions, and strange rows", "Менше вимірів і дивні рядки")),
    pyPractice({
      slug: "find-anomalies",
      title: L("Practice: Find strange measurements", "Практика: Знайдіть дивні виміри"),
      starter: py`import numpy as np

def robust_scores(values):
    """0.6745 · (value − median) / MAD, 1 digit; MAD is the median of |value − median|. If MAD is 0, all zeros."""
    # TODO
    return np.zeros(len(values))

class Reconstruction:
    """Compresses rows to a few numbers with PCA and measures how badly they're restored."""

    def __init__(self, components):
        self.components = components

    def fit(self, X):
        """Remember mean, scale (np.std) and directions: the first rows of Vᵀ of the SVD of the standardized data."""
        # TODO
        return self

    def errors(self, X):
        """For each row the length of the difference between the standardized row and the restored one."""
        # TODO
        return np.zeros(len(X))

    def limit(self, X, share):
        """The value which this share of the errors on X doesn't exceed: np.quantile."""
        # TODO
        return 0.0

def precision_at(y, scores, n):
    """Which share of the n rows with the largest scores has y = 1, 2 digits."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${ANOMALY_CHECKS}`,
      solution: py`import numpy as np

def robust_scores(values):
    """0.6745 · (value − median) / MAD, 1 digit; MAD is the median of |value − median|. If MAD is 0, all zeros."""
    values = np.asarray(values, float)
    distance = values - np.median(values)
    mad = np.median(np.abs(distance))
    return np.zeros(len(values)) if mad == 0 else (0.6745 * distance / mad).round(1)

class Reconstruction:
    """Compresses rows to a few numbers with PCA and measures how badly they're restored."""

    def __init__(self, components):
        self.components = components

    def fit(self, X):
        """Remember mean, scale (np.std) and directions: the first rows of Vᵀ of the SVD of the standardized data."""
        self.mean, self.scale = X.mean(axis=0), X.std(axis=0)
        self.directions = np.linalg.svd((X - self.mean) / self.scale, full_matrices=False)[2][: self.components]
        return self

    def errors(self, X):
        """For each row the length of the difference between the standardized row and the restored one."""
        Z = (X - self.mean) / self.scale
        restored = Z @ self.directions.T @ self.directions
        return np.linalg.norm(Z - restored, axis=1)

    def limit(self, X, share):
        """The value which this share of the errors on X doesn't exceed: np.quantile."""
        return float(np.quantile(self.errors(X), share))

def precision_at(y, scores, n):
    """Which share of the n rows with the largest scores has y = 1, 2 digits."""
    return round(float(np.asarray(y)[np.argsort(-np.asarray(scores))[:n]].mean()), 2)

# ---- Checks: don't change the code below ----${ANOMALY_CHECKS}`,
      expectedOutput: "[-0.7, 1.0, 0.2, -1.0, -0.3, 130.9, 0.7, -20.1, 0.0]\nusual z-score of 900: 2.8\n[0.0, 0.0, 0.0, 0.0, 0.0]\nby single columns nothing is seen: True\nthe largest errors: [400, 401, 402]\nalarms on usual data: 4 of 400 | strange ones caught: 3\nprecision of the first 3 and 6: 1.0 0.5\n",
    }),
    quiz("unsupervised-quiz", L("Quiz: Learning without answers", "Квіз: Навчання без відповідей"), [
      q(
        "kmeans-scale",
        L("Customers are clustered by age (18–80) and by the sum of orders (0–100 000). What will k-means do?", "Клієнтів кластеризують за віком (18–80) і сумою замовлень (0–100 000). Що зробить k-means?"),
        [
          L("It will divide them almost only by the sum", "Поділить їх майже лише за сумою"),
          L("It will scale the features by itself", "Сам масштабує ознаки"),
          L("It will divide them almost only by age", "Поділить їх майже лише за віком"),
          L("It will raise an error", "Кине помилку"),
        ],
        "a",
        L("A difference of 60 years is nothing next to thousands of hryvnias. Scale the features, and take the logarithm of the sum", "Різниця в 60 років — ніщо поруч із тисячами гривень. Масштабуйте ознаки, а від суми візьміть логарифм"),
      ),
      q(
        "inertia",
        L("Why isn't k chosen by the smallest inertia?", "Чому k не обирають за найменшою інерцією?"),
        [
          L("It's difficult to compute", "Її важко обчислити"),
          L("It's random", "Вона випадкова"),
          L("It falls with each new cluster, down to zero", "Вона падає з кожним новим кластером, аж до нуля"),
          L("It depends on the names of the clusters", "Вона залежить від назв кластерів"),
        ],
        "c",
        L("When each point is a cluster of its own, the inertia is 0, and there's no use in that. Look at the bend, the silhouette and above all the sense", "Коли кожна точка — окремий кластер, інерція 0, а користі жодної. Дивіться на злам, силует і насамперед на зміст"),
      ),
      q(
        "right-clusters",
        L("The algorithm found 5 groups of customers. How do you check that they're \"right\"?", "Алгоритм знайшов 5 груп клієнтів. Як перевірити, що вони «правильні»?"),
        [
          L("Compute the accuracy on a test set that wasn't used before", "Обчислити accuracy на тестовому наборі, якого ще не використовували"),
          L("See whether they're stable and help to decide something", "Подивитися, чи вони стійкі й чи допомагають щось вирішити"),
          L("There's nothing to check, the algorithm is exact", "Перевіряти нічого, алгоритм точний"),
          L("Run it with 6 groups", "Запустити із 6 групами"),
        ],
        "b",
        L("There's no right answer here. K-means will find 5 groups even in uniform noise", "Правильної відповіді тут немає. K-means знайде 5 груп навіть у рівномірному шумі"),
      ),
      q(
        "tsne",
        L("On a t-SNE picture one island is twice as far from the second as from the third. What does it mean?", "На картинці t-SNE один острівець удвічі далі від другого, ніж від третього. Що це означає?"),
        [
          L("The first group differs from the second twice as much", "Перша група відрізняється від другої вдвічі більше"),
          L("The second group is an anomaly", "Друга група — аномалія"),
          L("There's half as much data in it", "Даних у ній удвічі менше"),
          L("Almost nothing: far distances aren't kept", "Майже нічого: далекі відстані не зберігаються"),
        ],
        "d",
        L("t-SNE and UMAP keep neighbours, not distances or sizes. It's a picture for finding hypotheses", "t-SNE та UMAP зберігають сусідів, а не відстані чи розміри. Це картинка для пошуку гіпотез"),
      ),
      q(
        "pca-share",
        L("The first two PCA components explain 35% of the variance. What follows?", "Перші дві компоненти PCA пояснюють 35% дисперсії. Що з цього випливає?"),
        [
          L("On a flat chart most of the information isn't seen", "На плоскому графіку більшості інформації не видно"),
          L("PCA was computed with an error", "PCA обчислено з помилкою"),
          L("65% of the features can be thrown out without losing anything", "65% ознак можна викинути, нічого при цьому не втративши"),
          L("The model will have an accuracy of 35%", "Модель матиме точність 35%"),
        ],
        "a",
        L("Points that seem close may be far apart in the other directions. For a model take as many components as give 90–95%, or check by the metric", "Точки, що здаються близькими, можуть бути далекими в інших напрямках. Для моделі беріть стільки компонент, скільки дає 90–95%, або перевіряйте за метрикою"),
      ),
      q(
        "anomaly-truth",
        L("A detector has marked 100 unusual payments. What are they?", "Детектор позначив 100 незвичних платежів. Що це?"),
        [
          L("100 frauds", "100 шахрайств"),
          L("Errors that should be deleted", "Помилки, які треба видалити"),
          L("Candidates for a check by a person", "Кандидати на перевірку людиною"),
          L("Payments with the largest sums", "Платежі з найбільшими сумами"),
        ],
        "c",
        L("Unusual isn't the same as bad: it may be a large honest customer. And the answers of the checkers become labels for a supervised model", "Незвичне — не те саме, що погане: це може бути великий чесний клієнт. А відповіді перевіряльників стають мітками для моделі з учителем"),
      ),
    ]),
  ],
};
