import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const REGRESSION_CHECKS = py`
rng = np.random.default_rng(1)
area = rng.uniform(30, 120, size=200)             # square metres
age = rng.uniform(0, 60, size=200)                # years
X = np.column_stack([area, age])
y = 20 + 2.0 * area - 0.5 * age + rng.normal(0, 5, size=200)

Z, mean, std = standardize(X)
print("scaled:", np.allclose(Z.mean(axis=0), 0), np.allclose(Z.std(axis=0), 1))

w, b, losses = train(Z, y, rate=0.1, steps=200)
print("loss: first", round(losses[0]), "last", round(losses[-1], 1), "| always falls:", bool(np.all(np.diff(losses) <= 1e-9)))
slopes, start = to_original(w, b, mean, std)
print("price =", round(float(start), 1), "+", round(float(slopes[0]), 2), "* area +", round(float(slopes[1]), 2), "* age")

exact = np.linalg.lstsq(np.column_stack([np.ones(200), X]), y)[0]
print("same as the exact solution:", np.allclose([start, *slopes], exact, atol=1e-3))

with np.errstate(all="ignore"):
    raw = train(X, y, rate=0.1, steps=200)[2][-1]
    print("without scaling:", "diverged" if not np.isfinite(raw) or raw > losses[0] else "fine")
`;

const OPTIMIZER_CHECKS = py`
def loss(w):
    return float(0.5 * (w[0] ** 2 + 100 * w[1] ** 2))      # a long narrow valley

def gradient(w):
    return np.array([w[0], 100 * w[1]])

def run(optimizer, steps):
    w = np.array([10.0, 1.0])
    for _ in range(steps):
        w = optimizer.step(w, gradient(w))
    return w

print("sgd     ", run(SGD(0.01), 1), run(SGD(0.01), 2))
print("momentum", run(Momentum(0.01), 1), run(Momentum(0.01), 2))
print("adam    ", run(Adam(0.1), 1).round(4), run(Adam(0.1), 2).round(4))

for name, make in [("sgd", lambda: SGD(0.01)), ("momentum", lambda: Momentum(0.01)), ("adam", lambda: Adam(0.5))]:
    print(f"{name}: loss after 100 steps {loss(run(make(), 100)):.4f}")

shared = Adam(0.1)
first = run(shared, 3)
print("a new optimizer starts from zero:", np.allclose(first, run(Adam(0.1), 3)))
`;

export const optimizationModule: ModuleDef = {
  slug: "optimization",
  title: L("Gradient descent and optimizers", "Градієнтний спуск та оптимізатори"),
  slides: [
    lecture("gradient-descent", L("Gradient descent", "Градієнтний спуск")),
    pyPractice({
      slug: "train-regression",
      title: L("Practice: Train a linear regression", "Практика: Навчіть лінійну регресію"),
      starter: py`import numpy as np

def standardize(X):
    """Return (Z, mean, std): every column of Z has the mean 0 and the standard deviation 1."""
    # TODO
    return X, np.zeros(X.shape[1]), np.ones(X.shape[1])

def train(X, y, rate, steps):
    """Gradient descent for y ≈ Xw + b with the mean squared error. Return (w, b, losses before each step)."""
    w = np.zeros(X.shape[1])
    b = 0.0
    losses = [0.0]
    # TODO
    return w, b, losses

def to_original(w, b, mean, std):
    """The slopes and the bias for the data before standardize."""
    # TODO
    return w, b

# ---- Checks: don't change the code below ----${REGRESSION_CHECKS}`,
      solution: py`import numpy as np

def standardize(X):
    """Return (Z, mean, std): every column of Z has the mean 0 and the standard deviation 1."""
    mean, std = X.mean(axis=0), X.std(axis=0)
    return (X - mean) / std, mean, std

def train(X, y, rate, steps):
    """Gradient descent for y ≈ Xw + b with the mean squared error. Return (w, b, losses before each step)."""
    w = np.zeros(X.shape[1])
    b = 0.0
    losses = []
    for _ in range(steps):
        errors = X @ w + b - y
        losses.append(float(np.mean(errors ** 2)))
        w = w - rate * 2 * X.T @ errors / len(y)
        b = b - rate * 2 * errors.mean()
    return w, b, losses

def to_original(w, b, mean, std):
    """The slopes and the bias for the data before standardize."""
    slopes = w / std
    return slopes, b - slopes @ mean

# ---- Checks: don't change the code below ----${REGRESSION_CHECKS}`,
      expectedOutput: "scaled: True True\nloss: first 27456 last 25.3 | always falls: True\nprice = 21.7 + 1.99 * area + -0.52 * age\nsame as the exact solution: True\nwithout scaling: diverged\n",
    }),
    lecture("sgd-adam", L("SGD, momentum and Adam", "SGD, momentum та Adam")),
    pyPractice({
      slug: "write-optimizers",
      title: L("Practice: Write three optimizers", "Практика: Напишіть три оптимізатори"),
      starter: py`import numpy as np

class SGD:
    """w ← w − η·g"""

    def __init__(self, rate):
        self.rate = rate

    def step(self, w, g):
        # TODO
        return w

class Momentum:
    """v ← β·v + g,  w ← w − η·v,  v starts from 0"""

    def __init__(self, rate, beta=0.9):
        self.rate, self.beta = rate, beta
        self.v = 0.0

    def step(self, w, g):
        # TODO
        return w

class Adam:
    """m ← β₁m + (1 − β₁)g,  v ← β₂v + (1 − β₂)g²,  both corrected by 1 − βᵗ,  w ← w − η·m̂ / (√v̂ + ε)"""

    def __init__(self, rate, beta1=0.9, beta2=0.999, eps=1e-8):
        self.rate, self.beta1, self.beta2, self.eps = rate, beta1, beta2, eps
        self.m = self.v = 0.0
        self.t = 0

    def step(self, w, g):
        # TODO
        return w

# ---- Checks: don't change the code below ----${OPTIMIZER_CHECKS}`,
      solution: py`import numpy as np

class SGD:
    """w ← w − η·g"""

    def __init__(self, rate):
        self.rate = rate

    def step(self, w, g):
        return w - self.rate * g

class Momentum:
    """v ← β·v + g,  w ← w − η·v,  v starts from 0"""

    def __init__(self, rate, beta=0.9):
        self.rate, self.beta = rate, beta
        self.v = 0.0

    def step(self, w, g):
        self.v = self.beta * self.v + g
        return w - self.rate * self.v

class Adam:
    """m ← β₁m + (1 − β₁)g,  v ← β₂v + (1 − β₂)g²,  both corrected by 1 − βᵗ,  w ← w − η·m̂ / (√v̂ + ε)"""

    def __init__(self, rate, beta1=0.9, beta2=0.999, eps=1e-8):
        self.rate, self.beta1, self.beta2, self.eps = rate, beta1, beta2, eps
        self.m = self.v = 0.0
        self.t = 0

    def step(self, w, g):
        self.t += 1
        self.m = self.beta1 * self.m + (1 - self.beta1) * g
        self.v = self.beta2 * self.v + (1 - self.beta2) * g ** 2
        m = self.m / (1 - self.beta1 ** self.t)
        v = self.v / (1 - self.beta2 ** self.t)
        return w - self.rate * m / (np.sqrt(v) + self.eps)

# ---- Checks: don't change the code below ----${OPTIMIZER_CHECKS}`,
      expectedOutput: "sgd      [9.9 0. ] [9.801 0.   ]\nmomentum [9.9 0. ] [ 9.711 -0.9  ]\nadam     [9.9 0.9] [9.8    0.8004]\nsgd: loss after 100 steps 6.6990\nmomentum: loss after 100 steps 0.0004\nadam: loss after 100 steps 0.0018\na new optimizer starts from zero: True\n",
    }),
    quiz("optimization-quiz", L("Quiz: Gradient descent and optimizers", "Квіз: Градієнтний спуск та оптимізатори"), [
      q(
        "nan",
        L("After a few steps the loss grows and becomes `nan`. What do you try first?", "За кілька кроків втрати ростуть і стають `nan`. Що спробувати першим?"),
        [L("More steps", "Більше кроків"), L("A larger model", "Більшу модель"), L("A smaller learning rate", "Менший темп навчання"), L("Another seed", "Інший seed")],
        "c",
        L("The steps jump over the valley, each time further. Unscaled features and huge gradients cause the same", "Кроки перестрибують долину, щоразу далі. Немасштабовані ознаки й величезні градієнти спричиняють те саме"),
      ),
      q(
        "steps",
        L("There are 10,000 examples, and the batch size is 100. How many weight updates are in 5 epochs?", "Є 10 000 прикладів, розмір пакета — 100. Скільки оновлень ваг у 5 епохах?"),
        [L("5", "5"), L("100", "100"), L("500", "500"), L("50,000", "50 000")],
        "c",
        L("An epoch is one pass over all the data: 100 batches here, and each gives one update", "Епоха — це один прохід усіма даними: тут 100 пакетів, і кожен дає одне оновлення"),
      ),
      q(
        "batch",
        L("Why isn't the gradient computed on the whole dataset at each step?", "Чому градієнт не рахують щокроку на всьому наборі даних?"),
        [
          L("A batch gives a good enough estimate much faster", "Пакет дає достатню оцінку значно швидше"),
          L("The whole dataset gives a wrong gradient", "Увесь набір дає хибний градієнт"),
          L("The chain rule doesn't work for more than one batch of data", "Правило ланцюжка не діє для понад одного пакета даних"),
          L("It would need a larger number of weights in every layer", "Це вимагало б більшої кількості ваг у кожному шарі"),
        ],
        "a",
        L("The mean of a random batch is an estimate of the mean of all. Its noise falls only as 1/√n, so many cheap steps win", "Середнє випадкового пакета — це оцінка загального середнього. Його шум спадає лише як 1/√n, тож виграють багато дешевих кроків"),
      ),
      q(
        "scaling",
        L("Why bring features to one scale before gradient descent?", "Навіщо зводити ознаки до одного масштабу перед градієнтним спуском?"),
        [
          L("To need less memory", "Щоб витрачати менше пам'яті"),
          L("To remove outliers", "Щоб прибрати викиди"),
          L("To make the data normal", "Щоб дані стали нормальними"),
          L("So that one learning rate suits every weight", "Щоб один темп навчання пасував усім вагам"),
        ],
        "d",
        L("With different scales the loss is a long narrow valley: a step that is small enough for one direction hardly moves the other. The shape of the distribution doesn't change", "За різних масштабів втрати — це довга вузька долина: крок, досить малий для одного напряму, майже не рухає інший. Форма розподілу при цьому не змінюється"),
      ),
      q(
        "adam",
        L("What does Adam add to plain gradient descent?", "Що Adam додає до звичайного градієнтного спуску?"),
        [
          L("A guarantee of the global minimum", "Гарантію глобального мінімуму"),
          L("An average direction and its own step size for each weight", "Усереднений напрям і власний розмір кроку для кожної ваги"),
          L("Second derivatives", "Другі похідні"),
          L("Training without a learning rate", "Навчання без темпу навчання"),
        ],
        "b",
        L("m is an average of gradients, v an average of their squares. Dividing by √v evens out the steps. The learning rate is still needed", "m — середнє градієнтів, v — середнє їхніх квадратів. Ділення на √v вирівнює кроки. Темп навчання все одно потрібен"),
      ),
      q(
        "overfit",
        L("The training loss falls, and the validation loss has begun to grow. What is it?", "Втрати на навчальних даних спадають, а на валідаційних почали рости. Що це?"),
        [L("Overfitting", "Перенавчання"), L("A learning rate that's too small", "Замалий темп навчання"), L("Vanishing gradients", "Згасання градієнтів"), L("A normal finish of training", "Нормальне завершення навчання")],
        "a",
        L("The model memorizes the examples. Stop at the best validation loss, add data or regularization", "Модель запам'ятовує приклади. Зупиніться на найкращих валідаційних втратах, додайте даних або регуляризацію"),
      ),
    ]),
  ],
};
