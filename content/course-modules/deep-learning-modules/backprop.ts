import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LAYERS_CHECKS = py`
def numeric(f, a, eps=1e-6):
    g = np.zeros_like(a)
    for i in np.ndindex(a.shape):
        old = a[i]
        a[i] = old + eps; up = f()
        a[i] = old - eps; down = f()
        a[i] = old
        g[i] = (up - down) / (2 * eps)
    return g

rng = np.random.default_rng(0)
x, y = rng.normal(size=(6, 5)), np.array([0, 2, 1, 2, 0, 1])
net, loss = Network([Linear(5, 4, rng), ReLU(), Linear(4, 3, rng)]), CrossEntropy()
print("loss of equal logits is ln 3:", round(loss.forward(np.zeros((6, 3)), y), 4))
value = lambda: loss.forward(net.forward(x), y)
value()
g_x = net.backward(loss.backward())
first, last = net.layers[0], net.layers[2]
for name, mine, array in (("dW1", first.dW, first.W), ("db1", first.db, first.b), ("dW2", last.dW, last.W), ("dx", g_x, x)):
    print(name, mine.shape, "as the numeric one:", np.allclose(mine, numeric(value, array), atol=1e-6))

X, t = load_digits(return_X_y=True)
X = X / 16
rng = np.random.default_rng(0)
net = Network([Linear(64, 32, rng), ReLU(), Linear(32, 10, rng)])
losses = train(net, X[:1500], t[:1500], epochs=15, lr=0.5, batch=50, rng=rng)
print("epochs:", len(losses), "| the loss falls:", losses[-1] < 0.1 * losses[0])
print("accuracy on new digits above 0.88:", (net.forward(X[1500:]).argmax(axis=1) == t[1500:]).mean() > 0.88)
`;

const INIT_CHECKS = py`
rng = np.random.default_rng(0)
print("spreads:", {kind: round(float(init(kind, 400, 100, rng).std()), 2) for kind in ("zeros", "small", "xavier", "he")})
for activation in ("relu", "tanh"):
    for kind in ("small", "xavier", "he"):
        print(f"{activation:4} {kind:6} -> {verdict(signal(kind, activation, depth=30, width=256, seed=0))}")
print("too large:", verdict([1.0, 30.0, 900.0]))
print("start of 10 classes:", round(start_loss(10), 3), "| of 50 000 tokens:", round(start_loss(50_000), 2))
print("zeros keep the neurons equal:", twins(init("zeros", 5, 4, rng), rng), "| random ones don't:", not twins(init("he", 5, 4, rng), rng))
h = np.array([[0.0, 2.0, 0.0], [0.0, 0.0, 1.0], [0.0, 3.0, 0.0]])
print("dead neurons:", round(dead_share(h), 2))
`;

export const backpropModule: ModuleDef = {
  slug: "backprop",
  title: L("How a network learns", "Як навчається мережа"),
  slides: [
    lecture("backpropagation", L("Backpropagation through layers", "Зворотне поширення крізь шари")),
    pyPractice({
      slug: "layers-with-backward",
      title: L("Practice: Layers that can learn", "Практика: Шари, які вміють учитися"),
      starter: py`import numpy as np
from sklearn.datasets import load_digits

class Linear:
    def __init__(self, n_in, n_out, rng):
        self.W, self.b = rng.normal(0, np.sqrt(2 / n_in), (n_in, n_out)), np.zeros(n_out)
        self.dW, self.db = np.zeros_like(self.W), np.zeros_like(self.b)

    def forward(self, x):
        # TODO: remember what backward will need
        return x @ self.W + self.b

    def backward(self, g):
        """g is the gradient by the output. Sets self.dW and self.db, returns the gradient by the input."""
        # TODO
        self.dW, self.db = np.zeros_like(self.W), np.zeros_like(self.b)
        return np.zeros((len(g), len(self.W)))

class ReLU:
    def forward(self, x):
        # TODO
        return x

    def backward(self, g):
        # TODO
        return g

class CrossEntropy:
    def forward(self, logits, y):
        """The mean of −ln(softmax chance of the right class), an ordinary number."""
        # TODO
        self.shape = logits.shape
        return 0.0

    def backward(self):
        """The gradient by the logits."""
        # TODO
        return np.zeros(self.shape)

class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, x):
        for layer in self.layers:
            x = layer.forward(x)
        return x

    def backward(self, g):
        # TODO
        return np.zeros((len(g), len(self.layers[0].W)))

def train(net, X, y, epochs, lr, batch, rng):
    """Each epoch: a new order of rows, rng.permutation(len(X)), then batches one after another: forward, loss,
    backward, W −= lr · dW and b −= lr · db in every Linear. Returns the mean loss of the batches for each epoch."""
    # TODO
    return [1.0] * epochs

# ---- Checks: don't change the code below ----${LAYERS_CHECKS}`,
      solution: py`import numpy as np
from sklearn.datasets import load_digits

class Linear:
    def __init__(self, n_in, n_out, rng):
        self.W, self.b = rng.normal(0, np.sqrt(2 / n_in), (n_in, n_out)), np.zeros(n_out)

    def forward(self, x):
        self.x = x
        return x @ self.W + self.b

    def backward(self, g):
        """g is the gradient by the output. Sets self.dW and self.db, returns the gradient by the input."""
        self.dW, self.db = self.x.T @ g, g.sum(axis=0)
        return g @ self.W.T

class ReLU:
    def forward(self, x):
        self.on = x > 0
        return x * self.on

    def backward(self, g):
        return g * self.on

class CrossEntropy:
    def forward(self, logits, y):
        """The mean of −ln(softmax chance of the right class), an ordinary number."""
        e = np.exp(logits - logits.max(axis=1, keepdims=True))
        self.p, self.y = e / e.sum(axis=1, keepdims=True), y
        return float(-np.log(self.p[np.arange(len(y)), y]).mean())

    def backward(self):
        """The gradient by the logits."""
        g = self.p.copy()
        g[np.arange(len(g)), self.y] -= 1
        return g / len(g)

class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, x):
        for layer in self.layers:
            x = layer.forward(x)
        return x

    def backward(self, g):
        for layer in reversed(self.layers):
            g = layer.backward(g)
        return g

def train(net, X, y, epochs, lr, batch, rng):
    """Each epoch: a new order of rows, rng.permutation(len(X)), then batches one after another: forward, loss,
    backward, W −= lr · dW and b −= lr · db in every Linear. Returns the mean loss of the batches for each epoch."""
    loss, history = CrossEntropy(), []
    for _ in range(epochs):
        order, values = rng.permutation(len(X)), []
        for start in range(0, len(X), batch):
            rows = order[start : start + batch]
            values.append(loss.forward(net.forward(X[rows]), y[rows]))
            net.backward(loss.backward())
            for layer in net.layers:
                if isinstance(layer, Linear):
                    layer.W -= lr * layer.dW
                    layer.b -= lr * layer.db
        history.append(float(np.mean(values)))
    return history

# ---- Checks: don't change the code below ----${LAYERS_CHECKS}`,
      expectedOutput: "loss of equal logits is ln 3: 1.0986\ndW1 (5, 4) as the numeric one: True\ndb1 (4,) as the numeric one: True\ndW2 (4, 3) as the numeric one: True\ndx (6, 5) as the numeric one: True\nepochs: 15 | the loss falls: True\naccuracy on new digits above 0.88: True\n",
    }),
    lecture("losses-and-initialization", L("Losses and a healthy start", "Функції втрат і здоровий старт")),
    pyPractice({
      slug: "healthy-start",
      title: L("Practice: Does the signal get through?", "Практика: Чи проходить сигнал?"),
      starter: py`import numpy as np

def init(kind, n_in, n_out, rng):
    """A matrix (n_in, n_out) of rng.normal(0, spread, …), where the spread is 0 for "zeros", 0.01 for "small",
    √(1 / n_in) for "xavier" and √(2 / n_in) for "he"."""
    # TODO
    return np.zeros((n_in, n_out))

def signal(kind, activation, depth, width, seed):
    """The spread (std) of the outputs of each of depth layers without biases, a list of ordinary numbers.
    One generator: first the input of 200 rows, rng.normal(size=(200, width)), then the weights of each layer."""
    # TODO
    return [1.0] * depth

def verdict(spreads):
    """"vanishes" if the last spread is below 0.05 of the first, "explodes" if it's more than 20 times larger, otherwise "healthy"."""
    # TODO
    return ""

def start_loss(classes):
    """What the cross-entropy should be before the training, when all the classes are equally likely."""
    # TODO
    return 0.0

def twins(W, rng):
    """True if after one step all the neurons of this layer (the columns of W) still have the same weights.
    The step: x = rng.normal(size=(20, n_in)); every output gets the same gradient from above, 1:
    W − 0.1 · x.T @ ones((20, n_out))."""
    # TODO
    return False

def dead_share(h):
    """The share of neurons (columns) whose output is 0 for every row."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${INIT_CHECKS}`,
      solution: py`import numpy as np

def init(kind, n_in, n_out, rng):
    """A matrix (n_in, n_out) of rng.normal(0, spread, …), where the spread is 0 for "zeros", 0.01 for "small",
    √(1 / n_in) for "xavier" and √(2 / n_in) for "he"."""
    spread = {"zeros": 0, "small": 0.01, "xavier": np.sqrt(1 / n_in), "he": np.sqrt(2 / n_in)}[kind]
    return rng.normal(0, spread, (n_in, n_out))

def signal(kind, activation, depth, width, seed):
    """The spread (std) of the outputs of each of depth layers without biases, a list of ordinary numbers.
    One generator: first the input of 200 rows, rng.normal(size=(200, width)), then the weights of each layer."""
    rng = np.random.default_rng(seed)
    h, spreads = rng.normal(size=(200, width)), []
    for _ in range(depth):
        z = h @ init(kind, width, width, rng)
        h = np.maximum(0, z) if activation == "relu" else np.tanh(z)
        spreads.append(float(h.std()))
    return spreads

def verdict(spreads):
    """"vanishes" if the last spread is below 0.05 of the first, "explodes" if it's more than 20 times larger, otherwise "healthy"."""
    change = spreads[-1] / spreads[0]
    return "vanishes" if change < 0.05 else "explodes" if change > 20 else "healthy"

def start_loss(classes):
    """What the cross-entropy should be before the training, when all the classes are equally likely."""
    return float(np.log(classes))

def twins(W, rng):
    """True if after one step all the neurons of this layer (the columns of W) still have the same weights.
    The step: x = rng.normal(size=(20, n_in)); every output gets the same gradient from above, 1:
    W − 0.1 · x.T @ ones((20, n_out))."""
    x = rng.normal(size=(20, len(W)))
    after = W - 0.1 * x.T @ np.ones((20, W.shape[1]))
    return bool(np.allclose(after, after[:, :1]))

def dead_share(h):
    """The share of neurons (columns) whose output is 0 for every row."""
    return float((h == 0).all(axis=0).mean())

# ---- Checks: don't change the code below ----${INIT_CHECKS}`,
      expectedOutput: "spreads: {'zeros': 0.0, 'small': 0.01, 'xavier': 0.05, 'he': 0.07}\nrelu small  -> vanishes\nrelu xavier -> vanishes\nrelu he     -> healthy\ntanh small  -> vanishes\ntanh xavier -> healthy\ntanh he     -> healthy\ntoo large: explodes\nstart of 10 classes: 2.303 | of 50 000 tokens: 10.82\nzeros keep the neurons equal: True | random ones don't: True\ndead neurons: 0.33\n",
    }),
    quiz("backprop-quiz", L("Quiz: How a network learns", "Квіз: Як навчається мережа"), [
      q(
        "what-is",
        L("What does backpropagation compute?", "Що обчислює зворотне поширення?"),
        [
          L("The new weights of the network after a step", "Нові ваги мережі після кроку"),
          L("The gradient of the loss by every weight", "Градієнт функції втрат за кожною вагою"),
          L("The best learning rate for the next epoch", "Найкращий темп навчання для наступної епохи"),
          L("The accuracy of each layer taken separately", "Точність кожного шару, узятого окремо"),
        ],
        "b",
        L("The step itself is made by the optimizer. Backpropagation only tells which way and how steep", "Сам крок робить оптимізатор. Зворотне поширення лише каже, у який бік і наскільки круто"),
      ),
      q(
        "why-backward",
        L("Why is the gradient computed from the end to the beginning?", "Чому градієнт рахують від кінця до початку?"),
        [
          L("Because the last layers are more important than the first", "Бо останні шари важливіші за перші"),
          L("Because the input isn't known until the end of the pass", "Бо вхід невідомий аж до кінця проходу"),
          L("The loss is one number, so one pass gives all the derivatives", "Втрати — одне число, тож один прохід дає всі похідні"),
          L("So as not to keep the intermediate results in memory", "Щоб не тримати проміжні результати в пам'яті"),
        ],
        "c",
        L("In the other direction a separate pass would be needed for each weight. The price is memory: the results of the forward pass have to be kept", "В іншому напрямку знадобився б окремий прохід для кожної ваги. Ціна — пам'ять: результати прямого проходу доводиться зберігати"),
      ),
      q(
        "shape",
        L("The weights are 64 × 32, the batch has 100 examples. What's the shape of the gradient by the weights?", "Ваги 64 × 32, у пакеті 100 прикладів. Якої форми градієнт за вагами?"),
        [L("64 × 32", "64 × 32"), L("100 × 32", "100 × 32"), L("100 × 64 × 32", "100 × 64 × 32"), L("32 × 64", "32 × 64")],
        "a",
        L("A gradient always has the shape of what it's taken by. The examples are summed up inside `x.T @ g`", "Градієнт завжди має форму того, за чим його беруть. Приклади підсумовуються всередині `x.T @ g`"),
      ),
      q(
        "zeros",
        L("All the weights are initialized with zeros. What happens?", "Усі ваги ініціалізовано нулями. Що станеться?"),
        [
          L("The training goes on as usual, only the first epoch is longer", "Навчання йде як завжди, лише перша епоха довша"),
          L("The loss becomes infinite after the very first step", "Функція втрат стає нескінченною після першого ж кроку"),
          L("The network overfits, because all the weights are free", "Мережа перенавчиться, бо всі ваги вільні"),
          L("The neurons of a layer stay equal to each other", "Нейрони шару лишаються однаковими"),
        ],
        "d",
        L("They get the same gradients and behave like one neuron. With ReLU nothing moves at all. Randomness breaks the symmetry", "Вони отримують однакові градієнти й поводяться як один нейрон. З ReLU взагалі нічого не рухається. Симетрію ламає випадковість"),
      ),
      q(
        "start",
        L("A classifier of 10 classes begins with a loss of 14. What does it tell you?", "Класифікатор на 10 класів починає з функції втрат 14. Про що це каже?"),
        [
          L("All is well, the loss is always large at the start", "Усе гаразд, на старті втрати завжди великі"),
          L("The initial weights of the output are too large", "Початкові ваги виходу завеликі"),
          L("There are too few examples of each of the classes", "Замало прикладів кожного з класів"),
          L("The learning rate has to be increased ten times", "Темп навчання треба збільшити вдесятеро"),
        ],
        "b",
        L("Without knowledge it should be about ln 10 ≈ 2.3. The network is confidently wrong and will spend the first steps unlearning that", "Без знань має бути близько ln 10 ≈ 2,3. Мережа впевнено помиляється й витратить перші кроки, щоб від цього відучитися"),
      ),
      q(
        "multi-label",
        L("An article may have several topics at once. Which loss?", "Стаття може мати кілька тем одразу. Яка функція втрат?"),
        [
          L("Cross-entropy with softmax over all the topics", "Крос-ентропія з softmax за всіма темами"),
          L("The mean squared error of the numbers of topics", "Середній квадрат помилки номерів тем"),
          L("Binary cross-entropy for each topic", "Бінарна крос-ентропія для кожної теми"),
          L("Any one, the network will adapt to it during training", "Будь-яка, мережа під час навчання пристосується"),
        ],
        "c",
        L("Softmax makes the topics compete: the chances add up to 1. Here each topic is a separate yes/no question", "Softmax змушує теми змагатися: сума ймовірностей дорівнює 1. А тут кожна тема — окреме питання «так/ні»"),
      ),
    ]),
  ],
};
