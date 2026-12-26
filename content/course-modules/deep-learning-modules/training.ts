import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RECIPE_CHECKS = py`
print("rate:", [round(lr_at(step, 4, 20, 1.0, 0.1), 3) for step in (0, 1, 3, 4, 8, 12, 19, 20, 500)])

grads = [np.array([[3.0, 0.0]]), np.array([4.0])]
print("norm:", clip(grads, 1.0), "->", [g.round(3).tolist() for g in grads])
print("small ones aren't touched:", round(clip(grads, 5.0), 3), [g.round(3).tolist() for g in grads])

W, b = np.array([[2.0, -2.0]]), np.array([2.0])
optimizer = AdamW([W, b], decay=0.1)
optimizer.step([np.array([[0.001, 100.0]]), np.array([0.0])], lr=0.01)
print("the first step is about lr for any gradient:", W.round(4).tolist())
print("the bias isn't decayed:", b.tolist())
for _ in range(2):
    optimizer.step([np.array([[0.001, -100.0]]), np.array([0.5])], lr=0.01)
print("three steps:", W.round(4).tolist(), b.round(4).tolist())

rng = np.random.default_rng(0)
X, w = rng.normal(size=(50, 3)), rng.normal(size=3)
y = X @ [1.0, 2.0, 3.0]
gradient = lambda X, y: 2 * X.T @ (X @ w - y) / len(y)          # the mean over the examples it was given
print("small batches give the gradient of the large one:", np.allclose(accumulate(gradient, X, y, 16), gradient(X, y)))

# A narrow valley with noise: the schedule arrives closer than a constant rate
def distance(schedule):
    noise, p = np.random.default_rng(1), np.array([[4.0, 4.0]])
    optimizer = AdamW([p], decay=0.0)
    for step in range(400):
        g = [p * [1.0, 30.0] + noise.normal(0, 5, (1, 2))]
        clip(g, 10.0)
        optimizer.step(g, schedule(step))
    return np.abs(p).max()
print("the schedule is better than a constant rate:", distance(lambda s: lr_at(s, 20, 400, 0.3, 0.0)) < 0.5 * distance(lambda s: 0.3))
`;

const NORM_CHECKS = py`
x = np.ones((1000, 50))
drop = Dropout(0.2, np.random.default_rng(0))
out = drop.forward(x, training=True)
print("values:", np.unique(out).tolist(), "| share of zeros:", round(float((out == 0).mean()), 2), "| the mean is kept:", abs(out.mean() - 1) < 0.01)
print("at work nothing changes:", np.array_equal(drop.forward(x, training=False), x))

h = np.array([[1.0, 2.0, 3.0], [100.0, 200.0, 300.0]])
print(layer_norm(h, np.ones(3), np.zeros(3)).round(3).tolist())
print("gain and shift:", layer_norm(h, np.array([1.0, 1.0, 2.0]), np.array([0.0, 5.0, 0.0])).round(3).tolist()[0])
print("a row doesn't depend on the others:", np.allclose(layer_norm(h[:1], np.ones(3), np.zeros(3)), layer_norm(h, np.ones(3), np.zeros(3))[:1]))

rng = np.random.default_rng(0)
norm = BatchNorm(4)
for _ in range(200):
    out = norm.forward(rng.normal([0, 5, -3, 10], [1, 2, 0.5, 4], (64, 4)), training=True)
print("each column of a batch:", np.allclose(out.mean(axis=0), 0), np.allclose(out.std(axis=0), 1, atol=1e-3))
print("remembered means:", np.allclose(norm.mean, [0, 5, -3, 10], atol=0.7), "| spreads:", np.allclose(np.sqrt(norm.var), [1, 2, 0.5, 4], rtol=0.15))
before = norm.mean.copy()
one = norm.forward(np.array([[0.0, 5.0, -3.0, 10.0]]), training=False)
print("one example at work:", (np.abs(one) < 0.5).all(), "| nothing is remembered:", np.array_equal(before, norm.mean))

for train, valid in ([2.3, 2.3, 2.29], [2.3, 2.3, 2.3]), ([2.3, 0.9, 0.2, 0.05], [2.3, 1.0, 0.8, 1.4]), ([2.3, 1.2, 0.7], [2.3, 1.3, 0.8]), ([2.3, 9.0, float("nan")], [2.4, 11.0, float("nan")]):
    print(diagnose(train, valid))
`;

export const trainingModule: ModuleDef = {
  slug: "training",
  title: L("Training that works", "Навчання, що працює"),
  slides: [
    lecture("optimizers-and-schedules", L("Optimizers and the learning rate", "Оптимізатори та темп навчання")),
    pyPractice({
      slug: "training-recipe",
      title: L("Practice: The recipe of large models", "Практика: Рецепт великих моделей"),
      starter: py`import math
import numpy as np

def lr_at(step, warmup, total, peak, floor):
    """The learning rate at a step, counting from 0. Warmup: peak · (step + 1) / warmup. Then half a cosine from the peak
    down to the floor at the step number total, and the floor after it."""
    # TODO
    return peak

def clip(grads, limit):
    """The common norm of all the arrays. If it's larger than the limit, shrinks all of them IN PLACE by the same factor,
    so that it equals the limit. Returns the norm before that, an ordinary number."""
    # TODO
    return 0.0

class AdamW:
    def __init__(self, parameters, decay, beta1=0.9, beta2=0.999, eps=1e-8):
        self.parameters, self.decay, self.beta1, self.beta2, self.eps = parameters, decay, beta1, beta2, eps
        # TODO

    def step(self, grads, lr):
        """Changes the parameters in place: p −= lr · (m̂ / (√v̂ + eps) + decay · p).
        The decay is only for matrices (ndim >= 2), not for biases."""
        # TODO

def accumulate(gradient, X, y, size):
    """The gradient of the whole batch out of pieces of at most size examples. gradient(X, y) gives the MEAN over
    the examples it gets, and the last piece may be smaller."""
    # TODO
    return gradient(X[:size], y[:size])

# ---- Checks: don't change the code below ----${RECIPE_CHECKS}`,
      solution: py`import math
import numpy as np

def lr_at(step, warmup, total, peak, floor):
    """The learning rate at a step, counting from 0. Warmup: peak · (step + 1) / warmup. Then half a cosine from the peak
    down to the floor at the step number total, and the floor after it."""
    if step < warmup:
        return peak * (step + 1) / warmup
    way = min(1.0, (step - warmup) / (total - warmup))
    return floor + (peak - floor) * (1 + math.cos(math.pi * way)) / 2

def clip(grads, limit):
    """The common norm of all the arrays. If it's larger than the limit, shrinks all of them IN PLACE by the same factor,
    so that it equals the limit. Returns the norm before that, an ordinary number."""
    norm = math.sqrt(sum(float((g**2).sum()) for g in grads))
    if norm > limit:
        for g in grads:
            g *= limit / norm
    return norm

class AdamW:
    def __init__(self, parameters, decay, beta1=0.9, beta2=0.999, eps=1e-8):
        self.parameters, self.decay, self.beta1, self.beta2, self.eps = parameters, decay, beta1, beta2, eps
        self.m, self.v = ([np.zeros_like(p) for p in parameters] for _ in range(2))
        self.t = 0

    def step(self, grads, lr):
        """Changes the parameters in place: p −= lr · (m̂ / (√v̂ + eps) + decay · p).
        The decay is only for matrices (ndim >= 2), not for biases."""
        self.t += 1
        for p, g, m, v in zip(self.parameters, grads, self.m, self.v):
            m[:] = self.beta1 * m + (1 - self.beta1) * g
            v[:] = self.beta2 * v + (1 - self.beta2) * g**2
            m_hat, v_hat = m / (1 - self.beta1**self.t), v / (1 - self.beta2**self.t)
            p -= lr * (m_hat / (np.sqrt(v_hat) + self.eps) + (self.decay if p.ndim >= 2 else 0) * p)

def accumulate(gradient, X, y, size):
    """The gradient of the whole batch out of pieces of at most size examples. gradient(X, y) gives the MEAN over
    the examples it gets, and the last piece may be smaller."""
    total = 0
    for i in range(0, len(y), size):
        piece = slice(i, i + size)
        total = total + gradient(X[piece], y[piece]) * len(y[piece]) / len(y)
    return total

# ---- Checks: don't change the code below ----${RECIPE_CHECKS}`,
      expectedOutput: "rate: [0.25, 0.5, 1.0, 1.0, 0.868, 0.55, 0.109, 0.1, 0.1]\nnorm: 5.0 -> [[[0.6, 0.0]], [0.8]]\nsmall ones aren't touched: 1.0 [[[0.6, 0.0]], [0.8]]\nthe first step is about lr for any gradient: [[1.988, -2.008]]\nthe bias isn't decayed: [2.0]\nthree steps: [[1.964, -1.9994]] [1.984]\nsmall batches give the gradient of the large one: True\nthe schedule is better than a constant rate: True\n",
    }),
    lecture("regularize-and-debug", L("Regularization, normalization, debugging", "Регуляризація, нормалізація, налагодження")),
    pyPractice({
      slug: "dropout-and-norm",
      title: L("Practice: Dropout and normalization", "Практика: Dropout і нормалізація"),
      starter: py`import numpy as np

class Dropout:
    def __init__(self, p, rng):
        self.p, self.rng = p, rng

    def forward(self, x, training):
        """In training zeroes each value with the chance p (keeps those where rng.random(x.shape) >= p)
        and divides the rest by 1 − p. At work returns x."""
        # TODO
        return x

def layer_norm(x, gain, shift, eps=1e-5):
    """Each row: minus its mean, divided by √(its variance + eps), then · gain + shift."""
    # TODO
    return x

class BatchNorm:
    """Normalizes each column: in training by the batch, at work by the remembered mean and var."""

    def __init__(self, features, momentum=0.1, eps=1e-5):
        self.mean, self.var, self.momentum, self.eps = np.zeros(features), np.ones(features), momentum, eps

    def forward(self, x, training):
        """In training also updates what is remembered: new = (1 − momentum) · old + momentum · of the batch."""
        # TODO
        return x

def diagnose(train, valid):
    """By the losses of the epochs, the first suitable one:
    "broken" if there's a value that isn't finite;
    "not learning" if the last training loss is above 90% of the first;
    "overfitting" if the last validation loss is more than 10% above the best one;
    otherwise "fine"."""
    # TODO
    return "fine"

# ---- Checks: don't change the code below ----${NORM_CHECKS}`,
      solution: py`import numpy as np

class Dropout:
    def __init__(self, p, rng):
        self.p, self.rng = p, rng

    def forward(self, x, training):
        """In training zeroes each value with the chance p (keeps those where rng.random(x.shape) >= p)
        and divides the rest by 1 − p. At work returns x."""
        if not training:
            return x
        return x * (self.rng.random(x.shape) >= self.p) / (1 - self.p)

def layer_norm(x, gain, shift, eps=1e-5):
    """Each row: minus its mean, divided by √(its variance + eps), then · gain + shift."""
    z = (x - x.mean(axis=-1, keepdims=True)) / np.sqrt(x.var(axis=-1, keepdims=True) + eps)
    return z * gain + shift

class BatchNorm:
    """Normalizes each column: in training by the batch, at work by the remembered mean and var."""

    def __init__(self, features, momentum=0.1, eps=1e-5):
        self.mean, self.var, self.momentum, self.eps = np.zeros(features), np.ones(features), momentum, eps

    def forward(self, x, training):
        """In training also updates what is remembered: new = (1 − momentum) · old + momentum · of the batch."""
        mean, var = self.mean, self.var
        if training:
            mean, var = x.mean(axis=0), x.var(axis=0)
            self.mean = (1 - self.momentum) * self.mean + self.momentum * mean
            self.var = (1 - self.momentum) * self.var + self.momentum * var
        return (x - mean) / np.sqrt(var + self.eps)

def diagnose(train, valid):
    """By the losses of the epochs, the first suitable one:
    "broken" if there's a value that isn't finite;
    "not learning" if the last training loss is above 90% of the first;
    "overfitting" if the last validation loss is more than 10% above the best one;
    otherwise "fine"."""
    if not np.isfinite(train + valid).all():
        return "broken"
    if train[-1] > 0.9 * train[0]:
        return "not learning"
    if valid[-1] > 1.1 * min(valid):
        return "overfitting"
    return "fine"

# ---- Checks: don't change the code below ----${NORM_CHECKS}`,
      expectedOutput: "values: [0.0, 1.25] | share of zeros: 0.2 | the mean is kept: True\nat work nothing changes: True\n[[-1.225, 0.0, 1.225], [-1.225, 0.0, 1.225]]\ngain and shift: [-1.225, 5.0, 2.449]\na row doesn't depend on the others: True\neach column of a batch: True True\nremembered means: True | spreads: True\none example at work: True | nothing is remembered: True\nnot learning\noverfitting\nfine\nbroken\n",
    }),
    quiz("training-quiz", L("Quiz: Training that works", "Квіз: Навчання, що працює"), [
      q(
        "nan",
        L("After a hundred steps the loss became `nan`. What do you try first?", "Через сто кроків втрати стали `nan`. Що спробувати першим?"),
        [
          L("A smaller learning rate and clipping of gradients", "Менший темп навчання та обрізання градієнтів"),
          L("More epochs, so that the network has time to recover from it", "Більше епох, щоб мережа встигла від цього оговтатися"),
          L("A larger network, since this one isn't flexible enough", "Більшу мережу, бо ця недостатньо гнучка"),
          L("Training without a validation set for a while", "Навчання якийсь час без валідаційного набору"),
        ],
        "a",
        L("Usually the numbers have blown up. Also look for a division by zero, a logarithm of zero and gaps in the data", "Зазвичай числа вибухнули. Пошукайте також ділення на нуль, логарифм нуля та пропуски в даних"),
      ),
      q(
        "adamw",
        L("How does AdamW differ from Adam with an L2 penalty?", "Чим AdamW відрізняється від Adam зі штрафом L2?"),
        [
          L("It works without a learning rate, choosing the step by itself", "Він працює без темпу навчання, сам обираючи крок"),
          L("It's a version for large batches on several graphics cards", "Це версія для великих пакетів на кількох відеокартах"),
          L("It shrinks the weights directly, not through the gradient", "Він зменшує ваги напряму, а не через градієнт"),
          L("It has no memory of the past gradients", "Він не пам'ятає минулих градієнтів"),
        ],
        "c",
        L("In Adam the penalty would get divided by the spread of the gradients, and the weights with large gradients would hardly be limited", "В Adam штраф ділився б на розкид градієнтів, і ваги з великими градієнтами майже не обмежувалися б"),
      ),
      q(
        "warmup",
        L("What's warmup for?", "Навіщо потрібен розігрів (warmup)?"),
        [
          L("To load the data into the memory of the graphics card", "Щоб завантажити дані в пам'ять відеокарти"),
          L("To take careful steps while the statistics are unreliable", "Щоб робити обережні кроки, доки статистики ненадійні"),
          L("To let the first layers learn before all the others begin", "Щоб перші шари навчилися раніше, ніж почнуть усі інші"),
          L("To find the best batch size for the given network", "Щоб знайти найкращий розмір пакета для цієї мережі"),
        ],
        "b",
        L("At the start the weights are random and Adam has seen few gradients, so a full step may spoil the network. It matters most for transformers", "На старті ваги випадкові, а Adam бачив мало градієнтів, тож повний крок може зіпсувати мережу. Найважливіше це для трансформерів"),
      ),
      q(
        "dropout-work",
        L("What does dropout do when the model works?", "Що робить dropout, коли модель працює?"),
        [
          L("Turns off the same neurons as in the last training step", "Вимикає ті самі нейрони, що й на останньому кроці навчання"),
          L("Turns off random neurons, but half as many", "Вимикає випадкові нейрони, але вдвічі менше"),
          L("Removes from the network the neurons that weren't useful", "Прибирає з мережі нейрони, які не були корисними"),
          L("Nothing, it's turned off", "Нічого, його вимкнено"),
        ],
        "d",
        L("If answers to the same input differ each time, someone forgot `model.eval()`", "Якщо відповіді на той самий вхід щоразу різні, хтось забув `model.eval()`"),
      ),
      q(
        "layernorm",
        L("Why do transformers use layer norm and not batch norm?", "Чому трансформери використовують layer norm, а не batch norm?"),
        [
          L("It doesn't depend on the batch or on the length of the text", "Він не залежить від пакета й довжини тексту"),
          L("It has no parameters, so the model takes less space on disk", "Він не має параметрів, тож модель займає менше місця на диску"),
          L("It also works as an activation function between the layers", "Він водночас працює як функція активації між шарами"),
          L("Batch norm doesn't work on graphics cards", "Batch norm не працює на відеокартах"),
        ],
        "a",
        L("Each position is normalized by its own numbers. So training and generating one token at a time give the same result", "Кожну позицію нормалізують за її власними числами. Тож навчання й генерування по одному токену дають той самий результат"),
      ),
      q(
        "accumulation",
        L("Only 8 examples fit into memory, and a batch of 64 is needed. What do you do?", "У пам'ять вміщується лише 8 прикладів, а потрібен пакет із 64. Що робити?"),
        [
          L("Shorten every text by eight times to fit them all", "Укоротити кожен текст у вісім разів, щоб усі вмістилися"),
          L("Raise the learning rate eight times and leave a batch of 8", "Підняти темп навчання увосьмеро й лишити пакет із 8"),
          L("Add up the gradients of 8 small batches, then take a step", "Додати градієнти 8 малих пакетів, потім зробити крок"),
          L("Train eight separate models and average their weights", "Навчити вісім окремих моделей і усереднити їхні ваги"),
        ],
        "c",
        L("It's gradient accumulation: the loss of each piece is divided by 8, and `step()` with `zero_grad()` is called once in 8 pieces", "Це накопичення градієнтів: втрати кожної частини ділять на 8, а `step()` із `zero_grad()` викликають раз на 8 частин"),
      ),
    ]),
  ],
};
