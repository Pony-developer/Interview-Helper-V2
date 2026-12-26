import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CHECK_CHECKS = py`
f = lambda w: w[0] ** 2 + 3 * w[0] * w[1]
w = np.array([2.0, -1.0])
print(numeric_gradient(f, w).round(4), w)

rng = np.random.default_rng(3)
X = rng.normal(size=(20, 4))
y = X @ np.array([1.0, -2.0, 0.5, 3.0]) + rng.normal(size=20)
w = np.array([0.3, -0.2, 0.1, 0.4])
exact = mse_gradient(X, y, w)
numeric = numeric_gradient(lambda v: mse(X, y, v), w)
print(exact.shape, exact.round(3))
print("correct formula:", relative_error(exact, numeric) < 1e-7)
print("forgot the 2:", round(relative_error(exact / 2, numeric), 3))
print("zeros:", relative_error(np.zeros(3), np.zeros(3)))

smaller = w - 0.01 * exact
print("the error went down:", bool(mse(X, y, smaller) < mse(X, y, w)))
`;

const AUTOGRAD_CHECKS = py`
a, b, c = Value(2.0), Value(-3.0), Value(10.0)
loss = a * b + c
loss.backward()
print(loss.data, a.grad, b.grad, c.grad)

x = Value(3.0)
y = x * x + x            # x is used three times
y.backward()
print(y.data, x.grad)

# one neuron: the gradient must agree with a small nudge of every weight
def neuron(w1, w2, bias):
    out = (w1 * 0.5 + w2 * -1.5 + bias).tanh()
    return (out - 0.8) ** 2

start = [0.4, 0.3, 0.1]
weights = [Value(v) for v in start]
neuron(*weights).backward()
for i in range(3):
    h = 1e-5
    up = [Value(v + h * (j == i)) for j, v in enumerate(start)]
    down = [Value(v - h * (j == i)) for j, v in enumerate(start)]
    numeric = (neuron(*up).data - neuron(*down).data) / (2 * h)
    print(round(weights[i].grad, 4), abs(weights[i].grad - numeric) < 1e-6)

for step in range(31):
    for w in weights:
        w.grad = 0.0
    loss = neuron(*weights)
    loss.backward()
    if step % 10 == 0:
        print("step", step, "loss", round(loss.data, 5))
    for w in weights:
        w.data -= 0.2 * w.grad
`;

export const calculusModule: ModuleDef = {
  slug: "calculus",
  title: L("Derivatives and gradients", "Похідні та градієнти"),
  slides: [
    lecture("derivatives", L("The derivative: how fast it changes", "Похідна: як швидко змінюється")),
    lecture("gradients", L("Gradients: many variables at once", "Градієнти: багато змінних одразу")),
    pyPractice({
      slug: "gradient-check",
      title: L("Practice: Check a gradient", "Практика: Перевірте градієнт"),
      starter: py`import numpy as np

def mse(X, y, w):
    return np.mean((X @ w - y) ** 2)

def mse_gradient(X, y, w):
    """The exact gradient of mse by w: 2/n · Xᵀ(Xw − y)."""
    # TODO
    return np.zeros_like(w)

def numeric_gradient(f, w, h=1e-5):
    """For every i: (f(w with wᵢ + h) − f(w with wᵢ − h)) / 2h. Must not change w."""
    # TODO
    return np.zeros_like(w)

def relative_error(a, b):
    """‖a − b‖ / (‖a‖ + ‖b‖), or 0.0 if both are zero."""
    # TODO
    return 1.0

# ---- Checks: don't change the code below ----${CHECK_CHECKS}`,
      solution: py`import numpy as np

def mse(X, y, w):
    return np.mean((X @ w - y) ** 2)

def mse_gradient(X, y, w):
    """The exact gradient of mse by w: 2/n · Xᵀ(Xw − y)."""
    return 2 / len(y) * X.T @ (X @ w - y)

def numeric_gradient(f, w, h=1e-5):
    """For every i: (f(w with wᵢ + h) − f(w with wᵢ − h)) / 2h. Must not change w."""
    gradient = np.zeros_like(w)
    for i in range(len(w)):
        step = np.zeros_like(w)
        step[i] = h
        gradient[i] = (f(w + step) - f(w - step)) / (2 * h)
    return gradient

def relative_error(a, b):
    """‖a − b‖ / (‖a‖ + ‖b‖), or 0.0 if both are zero."""
    total = np.linalg.norm(a) + np.linalg.norm(b)
    return float(np.linalg.norm(a - b) / total) if total else 0.0

# ---- Checks: don't change the code below ----${CHECK_CHECKS}`,
      expectedOutput: "[1. 6.] [ 2. -1.]\n(4,) [-4.359  8.564 -2.521 -4.329]\ncorrect formula: True\nforgot the 2: 0.333\nzeros: 0.0\nthe error went down: True\n",
    }),
    lecture("chain-rule", L("The chain rule and backpropagation", "Правило ланцюжка та зворотне поширення")),
    pyPractice({
      slug: "tiny-autograd",
      title: L("Practice: Your own autograd", "Практика: Власний autograd"),
      starter: py`import math

class Value:
    """A number that remembers how it was made, so that gradients can flow back."""

    def __init__(self, data, parents=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents              # pairs (value, local derivative)

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, ((self, 1.0), (other, 1.0)))

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        # TODO: the local derivatives of a·b
        return Value(self.data * other.data)

    def __pow__(self, n):
        # TODO: the local derivative of xⁿ, n is an ordinary number
        return Value(self.data ** n)

    def tanh(self):
        # TODO: the derivative of tanh(x) is 1 − tanh(x)²
        return Value(math.tanh(self.data))

    def __sub__(self, other):
        return self + other * -1.0

    def backward(self):
        """Put d(self)/d(v) into v.grad for every value v that self was made of."""
        # TODO: order the values so that each comes before its parents, then go through them
        self.grad = 1.0

# ---- Checks: don't change the code below ----${AUTOGRAD_CHECKS}`,
      solution: py`import math

class Value:
    """A number that remembers how it was made, so that gradients can flow back."""

    def __init__(self, data, parents=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents              # pairs (value, local derivative)

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, ((self, 1.0), (other, 1.0)))

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, ((self, other.data), (other, self.data)))

    def __pow__(self, n):
        return Value(self.data ** n, ((self, n * self.data ** (n - 1)),))

    def tanh(self):
        t = math.tanh(self.data)
        return Value(t, ((self, 1 - t * t),))

    def __sub__(self, other):
        return self + other * -1.0

    def backward(self):
        """Put d(self)/d(v) into v.grad for every value v that self was made of."""
        order, seen = [], set()

        def visit(value):
            if id(value) not in seen:
                seen.add(id(value))
                for parent, _ in value.parents:
                    visit(parent)
                order.append(value)

        visit(self)
        self.grad = 1.0
        for value in reversed(order):
            for parent, local in value.parents:
                parent.grad += value.grad * local

# ---- Checks: don't change the code below ----${AUTOGRAD_CHECKS}`,
      expectedOutput: "4.0 -3.0 2.0 1.0\n12.0 7.0\n-0.9279 True\n2.7836 True\n-1.8557 True\nstep 0 loss 0.90038\nstep 10 loss 1e-05\nstep 20 loss 0.0\nstep 30 loss 0.0\n",
    }),
    quiz("calculus-quiz", L("Quiz: Derivatives and gradients", "Квіз: Похідні та градієнти"), [
      q(
        "meaning",
        L("f'(2) = −3. What does it say?", "f'(2) = −3. Що це означає?"),
        [
          L("f(2) = −3", "f(2) = −3"),
          L("Near 2, a small step up in x lowers f three times as much", "Біля 2 малий крок x угору зменшує f утричі сильніше"),
          L("f has a minimum at 2", "f має мінімум у точці 2"),
          L("f is negative everywhere", "f усюди від'ємна"),
        ],
        "b",
        L("The derivative is the slope: x + 0.01 changes f by about −0.03", "Похідна — це нахил: x + 0,01 змінює f приблизно на −0,03"),
      ),
      q(
        "power",
        L("What is the derivative of 5x³?", "Яка похідна від 5x³?"),
        [L("15x²", "15x²"), L("5x²", "5x²"), L("15x³", "15x³"), L("3x²", "3x²")],
        "a",
        L("The power comes down and decreases by one: 5 · 3x²", "Степінь виходить наперед і зменшується на одиницю: 5 · 3x²"),
      ),
      q(
        "direction",
        L("Where does the gradient of a loss point?", "Куди спрямований градієнт функції втрат?"),
        [
          L("To the minimum", "До мінімуму"),
          L("Where the loss grows fastest", "Туди, де втрати ростуть найшвидше"),
          L("Where the loss falls fastest", "Туди, де втрати спадають найшвидше"),
          L("To zero weights", "До нульових ваг"),
        ],
        "b",
        L("That's why training goes **against** it: w ← w − η·∇L. The step isn't aimed at the minimum itself, only down the local slope", "Тому навчання йде **проти** нього: w ← w − η·∇L. Крок спрямований не в сам мінімум, а лише вниз місцевим схилом"),
      ),
      q(
        "shape",
        L("A model has 7 billion weights, and the loss is one number. How many numbers are in the gradient?", "Модель має 7 мільярдів ваг, а втрати — одне число. Скільки чисел у градієнті?"),
        [L("One", "Одне"), L("One per layer", "Одне на шар"), L("7 billion", "7 мільярдів"), L("7 billion squared", "7 мільярдів у квадраті")],
        "c",
        L("One partial derivative for each weight. That's why training needs several times more memory than using the model", "По одній частинній похідній на кожну вагу. Тому навчання потребує в кілька разів більше пам'яті, ніж використання моделі"),
      ),
      q(
        "chain",
        L("y = f(u), u = g(x), with f'(u) = 4 and g'(x) = 0.5. What is dy/dx?", "y = f(u), u = g(x), причому f'(u) = 4 і g'(x) = 0,5. Чому дорівнює dy/dx?"),
        [L("4.5", "4,5"), L("2", "2"), L("8", "8"), L("3.5", "3,5")],
        "b",
        L("Along a chain the derivatives are multiplied: 4 · 0.5", "Уздовж ланцюжка похідні перемножуються: 4 · 0,5"),
      ),
      q(
        "vanishing",
        L("The derivative of a sigmoid is at most 0.25. What happens to gradients in 20 such layers?", "Похідна сигмоїди не перевищує 0,25. Що станеться з градієнтами у 20 таких шарах?"),
        [L("They explode", "Вибухнуть"), L("They nearly vanish", "Майже згаснуть"), L("They become negative", "Стануть від'ємними"), L("Nothing special", "Нічого особливого")],
        "b",
        L("0.25²⁰ is about 10⁻¹², so the first layers hardly learn. ReLU, residual connections and normalization help", "0,25²⁰ — це близько 10⁻¹², тож перші шари майже не навчаються. Допомагають ReLU, залишкові зв'язки та нормалізація"),
      ),
    ]),
  ],
};
