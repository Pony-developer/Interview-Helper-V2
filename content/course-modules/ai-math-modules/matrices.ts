import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const MATMUL_CHECKS = py`
A = [[1, 2], [3, 4], [5, 6]]
B = [[7, 8, 9], [10, 11, 12]]
I = [[1, 0], [0, 1]]
print(transpose(A))
print(matmul(A, B))
print(matmul(B, A))
print(matmul(A, I) == A)
print(transpose(matmul(A, B)) == matmul(transpose(B), transpose(A)))
try:
    matmul(A, A)
except ValueError as error:
    print("ValueError:", error)

import numpy as np
print(np.array_equal(np.array(A) @ np.array(B), matmul(A, B)))
`;

const ATTENTION_CHECKS = py`
Q = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
K = np.array([[2.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
V = np.array([[10.0, 0.0], [0.0, 10.0], [5.0, 5.0]])

output, weights = attention(Q, K, V)
print(weights.round(3))
print(weights.sum(axis=-1).round(6))
print(output.round(2))

output, weights = attention(Q, K, V, causal=True)
print(weights.round(3))
print(output.round(2))

rng = np.random.default_rng(0)
batch = rng.normal(size=(4, 6, 8))
output, weights = attention(batch, batch, batch, causal=True)
print(output.shape, weights.shape, np.allclose(output[2], attention(batch[2], batch[2], batch[2], causal=True)[0]))
`;

export const matricesModule: ModuleDef = {
  slug: "matrices",
  title: L("Matrices and tensors", "Матриці й тензори"),
  slides: [
    lecture("matrices-basics", L("A matrix as a table and as a machine", "Матриця як таблиця і як машина")),
    lecture("matrix-multiplication", L("Matrix multiplication", "Множення матриць")),
    pyPractice({
      slug: "matmul-by-hand",
      title: L("Practice: Multiply matrices by hand", "Практика: Перемножте матриці вручну"),
      starter: py`def shape(M):
    return len(M), len(M[0])

def transpose(M):
    """Rows become columns."""
    # TODO
    return M

def matmul(A, B):
    """(n, m) @ (m, k) -> (n, k). Element [i][j] is the dot product of row i of A and column j of B."""
    # TODO
    return [[0]]

# ---- Checks: don't change the code below ----${MATMUL_CHECKS}`,
      solution: py`def shape(M):
    return len(M), len(M[0])

def transpose(M):
    """Rows become columns."""
    return [list(column) for column in zip(*M)]

def matmul(A, B):
    """(n, m) @ (m, k) -> (n, k). Element [i][j] is the dot product of row i of A and column j of B."""
    if shape(A)[1] != shape(B)[0]:
        raise ValueError(f"can't multiply {shape(A)} by {shape(B)}")
    columns = transpose(B)
    return [[sum(x * y for x, y in zip(row, column)) for column in columns] for row in A]

# ---- Checks: don't change the code below ----${MATMUL_CHECKS}`,
      expectedOutput: "[[1, 3, 5], [2, 4, 6]]\n[[27, 30, 33], [61, 68, 75], [95, 106, 117]]\n[[76, 100], [103, 136]]\nTrue\nTrue\nValueError: can't multiply (3, 2) by (3, 2)\nTrue\n",
    }),
    lecture("tensors-broadcasting", L("Tensors, axes and broadcasting", "Тензори, осі та broadcasting")),
    pyPractice({
      slug: "attention-scores",
      title: L("Practice: Attention in five lines", "Практика: Механізм уваги за п'ять рядків"),
      starter: py`import numpy as np

def softmax(x):
    """Turn the numbers along the last axis into positive weights with the sum of 1."""
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def attention(Q, K, V, causal=False):
    """weights = softmax(Q·Kᵀ / √d), output = weights · V. Works for (tokens, d) and (batch, tokens, d)."""
    # TODO
    weights = np.zeros((Q.shape[-2], K.shape[-2]))
    return V, weights

# ---- Checks: don't change the code below ----${ATTENTION_CHECKS}`,
      solution: py`import numpy as np

def softmax(x):
    """Turn the numbers along the last axis into positive weights with the sum of 1."""
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def attention(Q, K, V, causal=False):
    """weights = softmax(Q·Kᵀ / √d), output = weights · V. Works for (tokens, d) and (batch, tokens, d)."""
    scores = Q @ np.swapaxes(K, -1, -2) / np.sqrt(K.shape[-1])
    if causal:
        future = np.triu(np.ones(scores.shape[-2:], dtype=bool), k=1)
        scores = np.where(future, -np.inf, scores)
    weights = softmax(scores)
    return weights @ V, weights

# ---- Checks: don't change the code below ----${ATTENTION_CHECKS}`,
      expectedOutput: "[[0.446 0.108 0.446]\n [0.108 0.446 0.446]\n [0.164 0.164 0.673]]\n[1. 1. 1.]\n[[6.69 3.31]\n [3.31 6.69]\n [5.   5.  ]]\n[[1.    0.    0.   ]\n [0.196 0.804 0.   ]\n [0.164 0.164 0.673]]\n[[10.    0.  ]\n [ 1.96  8.04]\n [ 5.    5.  ]]\n(4, 6, 8) (4, 6, 6) True\n",
    }),
    quiz("matrices-quiz", L("Quiz: Matrices and tensors", "Квіз: Матриці й тензори"), [
      q(
        "shapes",
        L("`A` has the shape (32, 768) and `B` (768, 10). What is the shape of `A @ B`?", "`A` має форму (32, 768), а `B` — (768, 10). Яка форма `A @ B`?"),
        [L("(32, 10)", "(32, 10)"), L("(768, 768)", "(768, 768)"), L("(10, 32)", "(10, 32)"), L("They can't be multiplied", "Їх не можна перемножити")],
        "a",
        L("The inner sizes must match, 768 and 768, and they disappear. The outer ones remain", "Внутрішні розміри мають збігатися, 768 і 768, і вони зникають. Лишаються зовнішні"),
      ),
      q(
        "commutative",
        L("Which rule does **not** hold for matrices in general?", "Яке правило для матриць загалом **не** діє?"),
        [L("(AB)C = A(BC)", "(AB)C = A(BC)"), L("AB = BA", "AB = BA"), L("A(B + C) = AB + AC", "A(B + C) = AB + AC"), L("(AB)ᵀ = BᵀAᵀ", "(AB)ᵀ = BᵀAᵀ")],
        "b",
        L("The order matters, like putting on socks and shoes. Often BA doesn't even exist", "Порядок важливий, як зі шкарпетками та взуттям. Часто BA навіть не існує"),
      ),
      q(
        "star-at",
        L("What's the difference between `A * B` and `A @ B` in NumPy?", "Чим у NumPy відрізняються `A * B` та `A @ B`?"),
        [
          L("There's none", "Нічим"),
          L("`*` is elementwise, `@` is matrix multiplication", "`*` множить поелементно, `@` — це множення матриць"),
          L("`*` is slower", "`*` повільніший"),
          L("`@` works only for vectors", "`@` працює лише для векторів"),
        ],
        "b",
        L("Both may run without an error on square matrices, so the mistake shows only in the results", "На квадратних матрицях обидва виконаються без помилки, тож плутанину видно лише в результатах"),
      ),
      q(
        "broadcast",
        L("`X` has the shape (100, 3) and `m` the shape (3,). What does `X - m` do?", "`X` має форму (100, 3), а `m` — (3,). Що зробить `X - m`?"),
        [
          L("Raises an error", "Кине помилку"),
          L("Subtracts `m` from every row", "Відніме `m` від кожного рядка"),
          L("Subtracts `m` from the first row", "Відніме `m` від першого рядка"),
          L("Gives an array of shape (3,)", "Дасть масив форми (3,)"),
        ],
        "b",
        L("Shapes are compared from the right: 3 matches 3, and the missing axis is stretched to 100", "Форми порівнюються справа: 3 збігається з 3, а відсутня вісь розтягується до 100"),
      ),
      q(
        "axis",
        L("`X` has the shape (batch, tokens, dims). Which call gives one mean vector per text?", "`X` має форму (batch, tokens, dims). Який виклик дасть один середній вектор на текст?"),
        [L("`X.mean(axis=0)`", "`X.mean(axis=0)`"), L("`X.mean(axis=1)`", "`X.mean(axis=1)`"), L("`X.mean(axis=2)`", "`X.mean(axis=2)`"), L("`X.mean()`", "`X.mean()`")],
        "b",
        L("The axis you name is the one that disappears. Averaging over the tokens leaves (batch, dims)", "Зникає та вісь, яку ви назвали. Усереднення за токенами лишає (batch, dims)"),
      ),
      q(
        "columns",
        L("What does the first column of a matrix `A` tell you?", "Що каже перший стовпець матриці `A`?"),
        [
          L("Where A sends the vector (1, 0, …, 0)", "Куди A переводить вектор (1, 0, …, 0)"),
          L("The length of the result", "Довжину результату"),
          L("The largest element", "Найбільший елемент"),
          L("The size of the input", "Розмір входу"),
        ],
        "a",
        L("`Ax` is a mix of the columns with the weights from x. With the weight 1 for the first and 0 for the others only the first column remains", "`Ax` — це суміш стовпців з вагами з x. З вагою 1 для першого й 0 для решти лишається тільки перший стовпець"),
      ),
    ]),
  ],
};
