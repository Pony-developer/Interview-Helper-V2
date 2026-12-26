import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FORMULA_CHECKS = py`
y = [3.0, 5.0, 2.0, 8.0]
p = [2.5, 5.0, 4.0, 7.0]
print(mean_squared_error(y, p))
print(weighted_average([80, 90, 100], [1, 1, 2]))
print(largest_error(y, p))
print(round(log_likelihood([0.5, 0.25, 0.8]), 4))
print(round(log_likelihood([0.1] * 1000), 2))
print(argmax([0.1, 0.7, 0.2]), argmax([4, 9, 9]), argmax([-3, -1, -2]))
`;

const SEARCH_CHECKS = py`
names = ["cat", "kitten", "dog", "car", "truck", "(empty)"]
documents = np.array([
    [0.9, 0.8, 0.1],
    [0.45, 0.42, 0.04],
    [0.8, 0.3, 0.2],
    [0.1, 0.1, 0.9],
    [1.0, 0.8, 9.5],
    [0.0, 0.0, 0.0],
])
unit = normalize(documents)
print(np.linalg.norm(unit, axis=1).round(6).tolist())

for title, query, k in [("cat", [0.9, 0.8, 0.1], 3), ("vehicle", [0.0, 0.1, 1.0], 2), ("opposite", [-1.0, -1.0, 0.0], 6)]:
    found = search(np.array(query), documents, k)
    print(title, [(names[i], round(float(score), 3)) for i, score in found])
print(documents[0].tolist())
`;

export const vectorsModule: ModuleDef = {
  slug: "vectors",
  title: L("Vectors: meaning as numbers", "Вектори: зміст у числах"),
  slides: [
    lecture("reading-math", L("How to read formulas", "Як читати формули")),
    pyPractice({
      slug: "formulas-to-code",
      title: L("Practice: From formulas to code", "Практика: Від формул до коду"),
      starter: py`import math

def mean_squared_error(y, p):
    # MSE = 1/n · Σᵢ (yᵢ − pᵢ)²
    return 0

def weighted_average(x, w):
    # Σᵢ wᵢxᵢ / Σᵢ wᵢ
    return 0

def largest_error(y, p):
    # maxᵢ |yᵢ − pᵢ|
    return 0

def log_likelihood(p):
    # log Πᵢ pᵢ
    return 0

def argmax(x):
    # argmaxᵢ xᵢ, counted from 0; the first one if there are several
    return 0

# ---- Checks: don't change the code below ----${FORMULA_CHECKS}`,
      solution: py`import math

def mean_squared_error(y, p):
    # MSE = 1/n · Σᵢ (yᵢ − pᵢ)²
    return sum((a - b) ** 2 for a, b in zip(y, p)) / len(y)

def weighted_average(x, w):
    # Σᵢ wᵢxᵢ / Σᵢ wᵢ
    return sum(a * b for a, b in zip(w, x)) / sum(w)

def largest_error(y, p):
    # maxᵢ |yᵢ − pᵢ|
    return max(abs(a - b) for a, b in zip(y, p))

def log_likelihood(p):
    # log Πᵢ pᵢ = Σᵢ log pᵢ
    return sum(math.log(x) for x in p)

def argmax(x):
    # argmaxᵢ xᵢ, counted from 0; the first one if there are several
    return max(range(len(x)), key=lambda i: x[i])

# ---- Checks: don't change the code below ----${FORMULA_CHECKS}`,
      expectedOutput: "1.3125\n92.5\n2.0\n-2.3026\n-2302.59\n1 1 1\n",
    }),
    lecture("vectors-basics", L("Vectors and what you can do with them", "Вектори та дії з ними")),
    lecture("dot-product", L("Dot product, length and angle", "Скалярний добуток, довжина та кут")),
    pyPractice({
      slug: "semantic-search",
      title: L("Practice: Search by meaning", "Практика: Пошук за змістом"),
      starter: py`import numpy as np

def normalize(matrix):
    """Divide every row by its length. A row of zeros stays as it is."""
    # TODO
    return matrix

def search(query, documents, k):
    """The k most similar rows: a list of pairs (row number, cosine similarity), best first."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      solution: py`import numpy as np

def normalize(matrix):
    """Divide every row by its length. A row of zeros stays as it is."""
    lengths = np.linalg.norm(matrix, axis=1, keepdims=True)
    lengths[lengths == 0] = 1
    return matrix / lengths

def search(query, documents, k):
    """The k most similar rows: a list of pairs (row number, cosine similarity), best first."""
    scores = normalize(documents) @ (query / np.linalg.norm(query))
    best = np.argsort(-scores, kind="stable")[:k]
    return [(i, scores[i]) for i in best]

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      expectedOutput: "[1.0, 1.0, 1.0, 1.0, 1.0, 0.0]\ncat [('cat', 1.0), ('kitten', 1.0), ('dog', 0.924)]\nvehicle [('truck', 0.994), ('car', 0.994)]\nopposite [('(empty)', 0.0), ('truck', -0.133), ('car', -0.155), ('dog', -0.886), ('cat', -0.995), ('kitten', -0.997)]\n[0.9, 0.8, 0.1]\n",
    }),
    quiz("vectors-quiz", L("Quiz: Vectors", "Квіз: Вектори"), [
      q(
        "sigma",
        L("What is `Σᵢ xᵢ²` for x = (1, 2, 3)?", "Чому дорівнює `Σᵢ xᵢ²` для x = (1, 2, 3)?"),
        [L("36", "36"), L("14", "14"), L("6", "6"), L("12", "12")],
        "b",
        L("Square first, then add: 1 + 4 + 9. The square of the sum would be 36", "Спершу піднести до квадрата, потім додати: 1 + 4 + 9. Квадрат суми дав би 36"),
      ),
      q(
        "dot",
        L("What is the dot product of (1, 2) and (3, −1)?", "Чому дорівнює скалярний добуток (1, 2) і (3, −1)?"),
        [L("(3, −2)", "(3, −2)"), L("1", "1"), L("5", "5"), L("(4, 1)", "(4, 1)")],
        "b",
        L("1·3 + 2·(−1) = 1. A dot product is one number, not a vector", "1·3 + 2·(−1) = 1. Скалярний добуток — це одне число, а не вектор"),
      ),
      q(
        "orthogonal",
        L("The cosine similarity of two embeddings is 0. What does it mean?", "Косинусна подібність двох ембедингів дорівнює 0. Що це означає?"),
        [L("They are identical", "Вони однакові"), L("They are perpendicular: nothing in common", "Вони перпендикулярні: спільного немає"), L("They point in opposite directions", "Вони спрямовані протилежно"), L("One of them is longer", "Один із них довший")],
        "b",
        L("1 is the same direction, 0 a right angle, −1 the opposite direction", "1 — той самий напрям, 0 — прямий кут, −1 — протилежний напрям"),
      ),
      q(
        "scale",
        L("You multiply a vector by 10. What changes?", "Ви помножили вектор на 10. Що зміниться?"),
        [
          L("Its length and its cosine similarity to others", "Довжина й косинусна подібність до інших"),
          L("Only its length", "Лише довжина"),
          L("Only its direction", "Лише напрям"),
          L("Nothing", "Нічого"),
        ],
        "b",
        L("The direction stays, so the cosine stays. The plain dot product grows ten times, which is why vectors are normalized", "Напрям лишається, тож лишається й косинус. А звичайний скалярний добуток зросте вдесятеро, тому вектори й нормалізують"),
      ),
      q(
        "unit",
        L("All vectors in an index have length 1. What can you use instead of cosine similarity?", "Усі вектори в індексі мають довжину 1. Чим можна замінити косинусну подібність?"),
        [L("The plain dot product", "Звичайним скалярним добутком"), L("The sum of the elements", "Сумою елементів"), L("The number of dimensions", "Кількістю вимірів"), L("Nothing, it's always needed", "Нічим, вона потрібна завжди")],
        "a",
        L("The cosine divides by the lengths, and here both are 1. It's faster, and gives the same order as the distance", "Косинус ділить на довжини, а тут обидві дорівнюють 1. Це швидше й дає той самий порядок, що й відстань"),
      ),
      q(
        "norm",
        L("What is the length (L2 norm) of (3, 4)?", "Яка довжина (норма L2) вектора (3, 4)?"),
        [L("7", "7"), L("5", "5"), L("25", "25"), L("3.5", "3,5")],
        "b",
        L("√(9 + 16) = 5. The number 7 is the L1 norm, the sum of absolute values", "√(9 + 16) = 5. Число 7 — це норма L1, сума модулів"),
      ),
    ]),
  ],
};
