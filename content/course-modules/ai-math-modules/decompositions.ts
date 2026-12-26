import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LINE_CHECKS = py`
area = np.array([30.0, 45.0, 50.0, 70.0, 90.0])
rooms = np.array([1.0, 2.0, 2.0, 3.0, 4.0])
price = np.array([62.0, 88.0, 101.0, 139.0, 178.0])

w = fit(area[:, None], price)
print("bias and slope:", w.round(3))
print("predictions:", predict(area[:, None], w).round(1))
print("error is perpendicular:", np.allclose(with_ones(area[:, None]).T @ (price - predict(area[:, None], w)), 0, atol=1e-6))

both = np.column_stack([area, rooms])
print("two features:", fit(both, price).round(3))
print("same as lstsq:", np.allclose(fit(both, price), np.linalg.lstsq(with_ones(both), price)[0]))

twice = np.column_stack([area, 2 * area])
print("rank:", np.linalg.matrix_rank(with_ones(twice)), "of", with_ones(twice).shape[1])
print("with ridge:", fit(twice, price, ridge=1.0).round(3))
`;

const RANK_CHECKS = py`
rng = np.random.default_rng(1)
# 40 users rate 30 films; the taste depends on 3 hidden things, plus a little noise
ratings = rng.normal(size=(40, 3)) @ rng.normal(size=(3, 30)) + 0.05 * rng.normal(size=(40, 30))

for rank in (1, 2, 3, 10):
    U, V = compress(ratings, rank)
    error = np.linalg.norm(ratings - U @ V) / np.linalg.norm(ratings)
    print(rank, U.shape, V.shape, "numbers:", U.size + V.size, "of", ratings.size, f"error: {error:.3f}")

for keep in (0.5, 0.9, 0.99, 1.0):
    print(f"keep {keep:.0%}: rank {rank_for(ratings, keep)}")
print(rank_for(np.outer([1, 2, 3], [4, 5]), 0.999))
`;

export const decompositionsModule: ModuleDef = {
  slug: "decompositions",
  title: L("Equations, eigenvectors and SVD", "Рівняння, власні вектори та SVD"),
  slides: [
    lecture("linear-systems", L("Linear equations and least squares", "Лінійні рівняння та найменші квадрати")),
    pyPractice({
      slug: "fit-a-line",
      title: L("Practice: Fit a line to data", "Практика: Проведіть пряму через дані"),
      starter: py`import numpy as np

def with_ones(X):
    """Add a first column of ones: its weight is the bias."""
    return np.column_stack([np.ones(len(X)), X])

def fit(X, y, ridge=0.0):
    """The weights that minimize the squared error: (AᵀA + ridge·I) w = Aᵀy, where A = with_ones(X)."""
    A = with_ones(X)
    # TODO
    return np.zeros(A.shape[1])

def predict(X, w):
    # TODO
    return np.zeros(len(X))

# ---- Checks: don't change the code below ----${LINE_CHECKS}`,
      solution: py`import numpy as np

def with_ones(X):
    """Add a first column of ones: its weight is the bias."""
    return np.column_stack([np.ones(len(X)), X])

def fit(X, y, ridge=0.0):
    """The weights that minimize the squared error: (AᵀA + ridge·I) w = Aᵀy, where A = with_ones(X)."""
    A = with_ones(X)
    return np.linalg.solve(A.T @ A + ridge * np.eye(A.shape[1]), A.T @ y)

def predict(X, w):
    return with_ones(X) @ w

# ---- Checks: don't change the code below ----${LINE_CHECKS}`,
      expectedOutput: "bias and slope: [2.633 1.947]\npredictions: [ 61.   90.2 100.  138.9 177.8]\nerror is perpendicular: True\ntwo features: [ -1.9    2.54 -12.2 ]\nsame as lstsq: True\nrank: 2 of 3\nwith ridge: [0.983 0.394 0.789]\n",
    }),
    lecture("eigen-svd", L("Eigenvectors, SVD and PCA", "Власні вектори, SVD і PCA")),
    pyPractice({
      slug: "low-rank",
      title: L("Practice: Compress a matrix", "Практика: Стисніть матрицю"),
      starter: py`import numpy as np

def compress(M, rank):
    """Two matrices (n, rank) and (rank, m) whose product is the best approximation of M."""
    # TODO: use np.linalg.svd(M, full_matrices=False)
    return M, np.eye(M.shape[1])

def rank_for(M, keep):
    """The smallest rank that keeps this share of the sum of squared singular values."""
    # TODO
    return 0

# ---- Checks: don't change the code below ----${RANK_CHECKS}`,
      solution: py`import numpy as np

def compress(M, rank):
    """Two matrices (n, rank) and (rank, m) whose product is the best approximation of M."""
    U, s, Vt = np.linalg.svd(M, full_matrices=False)
    return U[:, :rank] * s[:rank], Vt[:rank]

def rank_for(M, keep):
    """The smallest rank that keeps this share of the sum of squared singular values."""
    energy = np.linalg.svd(M, compute_uv=False) ** 2
    share = np.cumsum(energy) / energy.sum()
    return int(np.argmax(share >= keep - 1e-12)) + 1

# ---- Checks: don't change the code below ----${RANK_CHECKS}`,
      expectedOutput: "1 (40, 1) (1, 30) numbers: 70 of 1200 error: 0.703\n2 (40, 2) (2, 30) numbers: 140 of 1200 error: 0.483\n3 (40, 3) (3, 30) numbers: 210 of 1200 error: 0.030\n10 (40, 10) (10, 30) numbers: 700 of 1200 error: 0.020\nkeep 50%: rank 1\nkeep 90%: rank 3\nkeep 99%: rank 3\nkeep 100%: rank 30\n1\n",
    }),
    quiz("decompositions-quiz", L("Quiz: Equations, eigenvectors and SVD", "Квіз: Рівняння, власні вектори та SVD"), [
      q(
        "independent",
        L("Which vectors are linearly **dependent**?", "Які вектори лінійно **залежні**?"),
        [L("(1, 0) and (0, 1)", "(1, 0) і (0, 1)"), L("(1, 2) and (2, 4)", "(1, 2) і (2, 4)"), L("(1, 2) and (2, 1)", "(1, 2) і (2, 1)"), L("(1, 1) and (1, −1)", "(1, 1) і (1, −1)")],
        "b",
        L("The second is twice the first, so it brings nothing new. Two such features in a dataset confuse a linear model", "Другий удвічі більший за перший, тож не дає нічого нового. Дві такі ознаки в наборі даних збивають лінійну модель"),
      ),
      q(
        "inverse",
        L("When does a square matrix have **no** inverse?", "Коли квадратна матриця **не** має оберненої?"),
        [
          L("When it has negative elements", "Коли має від'ємні елементи"),
          L("When its columns are linearly dependent", "Коли її стовпці лінійно залежні"),
          L("When it isn't symmetric", "Коли вона не симетрична"),
          L("When it's larger than 2×2", "Коли вона більша за 2×2"),
        ],
        "b",
        L("Then it flattens space, and different inputs give one output: it can't be undone. The determinant is 0", "Тоді вона сплющує простір, і різні входи дають один вихід: цього не скасувати. Визначник дорівнює 0"),
      ),
      q(
        "least-squares",
        L("There are 1000 examples and 3 weights. What does least squares find?", "Є 1000 прикладів і 3 ваги. Що знаходить метод найменших квадратів?"),
        [
          L("Weights that fit every example exactly", "Ваги, що точно підходять до всіх прикладів"),
          L("Weights with the smallest sum of squared errors", "Ваги з найменшою сумою квадратів помилок"),
          L("The three most important examples", "Три найважливіші приклади"),
          L("Weights with the smallest squares", "Ваги з найменшими квадратами"),
        ],
        "b",
        L("With more equations than unknowns there's usually no exact solution, so we take the closest one", "Коли рівнянь більше, ніж невідомих, точного розв'язку зазвичай немає, тож беремо найближчий"),
      ),
      q(
        "eigenvector",
        L("What does a matrix do with its eigenvector?", "Що матриця робить зі своїм власним вектором?"),
        [L("Turns it by 90°", "Повертає його на 90°"), L("Only stretches or shrinks it", "Лише розтягує або стискає"), L("Makes it zero", "Обнуляє його"), L("Makes its length 1", "Робить його довжину 1")],
        "b",
        L("`Av = λv`: the vector stays on its line, and λ, the eigenvalue, says how much it's stretched", "`Av = λv`: вектор лишається на своїй прямій, а власне значення λ каже, наскільки він розтягується"),
      ),
      q(
        "pca",
        L("What does PCA keep when it reduces 768 dimensions to 2?", "Що зберігає PCA, зменшуючи 768 вимірів до 2?"),
        [
          L("The first two columns", "Перші два стовпці"),
          L("The two directions with the largest spread", "Два напрями з найбільшим розкидом"),
          L("The two most accurate features", "Дві найточніші ознаки"),
          L("Two random directions", "Два випадкові напрями"),
        ],
        "b",
        L("These directions are mixes of all 768 features, so their names usually say nothing", "Ці напрями — суміші всіх 768 ознак, тож назвати їх зазвичай не вдається"),
      ),
      q(
        "lora",
        L("LoRA changes a (4096, 4096) matrix by adding `A·B` with rank 8. How many numbers does it train?", "LoRA змінює матрицю (4096, 4096), додаючи `A·B` рангу 8. Скільки чисел вона навчає?"),
        [L("16,777,216", "16 777 216"), L("65,536", "65 536"), L("64", "64"), L("4,096", "4 096")],
        "b",
        L("(4096, 8) and (8, 4096): 2 · 4096 · 8, or 256 times fewer than the whole matrix", "(4096, 8) і (8, 4096): 2 · 4096 · 8, у 256 разів менше за всю матрицю"),
      ),
    ]),
  ],
};
