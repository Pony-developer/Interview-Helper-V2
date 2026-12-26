import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FORWARD_CHECKS = py`
print(relu(np.array([-2.0, 0.0, 3.0])).tolist())
print(softmax(np.array([[0.0, 0.0], [1000.0, 0.0]])).tolist())

layers = [(np.array([[1.0, -1.0], [2.0, 0.0]]), np.array([0.0, 1.0])), (np.array([[1.0], [-3.0]]), np.array([0.5]))]
for a in forward(layers, np.array([[1.0, 2.0], [-1.0, 0.0]])):
    print(a.tolist())

print("parameters:", count_parameters([64, 32, 10]), count_parameters([784, 128, 64, 10]))
layers = init([64, 32, 10], np.random.default_rng(0))
print("shapes:", [(W.shape, b.shape) for W, b in layers])
print("spread of the weights:", abs(layers[0][0].std() - np.sqrt(2 / 64)) < 0.01, "| biases are zeros:", all((b == 0).all() for _, b in layers))

X = np.random.default_rng(1).normal(size=(200, 64))
logits = forward(layers, X)[-1]
print("logits:", logits.shape, "| some are negative:", (logits < 0).any())
print("one row gives the same as in the batch:", np.allclose(forward(layers, X[7:8])[-1], logits[7:8]))
chance = predict(layers, X)
print("chances add up to 1:", np.allclose(chance.sum(axis=1), 1), "| the winner is the same:", (chance.argmax(axis=1) == logits.argmax(axis=1)).all())
`;

const BY_HAND_CHECKS = py`
def run(network, x):
    W1, b1, W2, b2 = network
    return np.maximum(0, np.asarray(x, float) @ W1 + b1) @ W2 + b2

print("XOR:", run(xor_net(), [[0, 0], [0, 1], [1, 0], [1, 1]]).ravel().round(6).tolist())

xs, ys = np.array([0.0, 1, 3, 4]), np.array([2.0, 5, 1, 1])
network = through_points(xs, ys)
print("hidden neurons:", network[0].shape[1])
print("in the points:", run(network, xs[:, None]).ravel().round(6).tolist())
print("between them:", run(network, [[0.5], [2.0], [3.5]]).ravel().round(6).tolist())

for n in (5, 20, 80):
    xs = np.linspace(0, 6, n)
    grid = np.linspace(0, 6, 1000)
    print(f"sine with {n - 1} neurons: the largest error {np.abs(run(through_points(xs, np.sin(xs)), grid[:, None]).ravel() - np.sin(grid)).max():.3f}")

rng = np.random.default_rng(0)
layers = [(rng.normal(size=(a, b)), rng.normal(size=b)) for a, b in ((4, 50), (50, 50), (50, 3))]
W, b = collapse(layers)
x = rng.normal(size=(10, 4))
deep = x
for W_i, b_i in layers:
    deep = deep @ W_i + b_i
print("three layers without activations are one:", W.shape, b.shape, np.allclose(x @ W + b, deep))
`;

export const neuronsModule: ModuleDef = {
  slug: "neurons",
  title: L("Neurons and layers", "Нейрони та шари"),
  slides: [
    lecture("neurons-and-layers", L("From a neuron to a network", "Від нейрона до мережі")),
    pyPractice({
      slug: "forward-pass",
      title: L("Practice: Forward pass of a network", "Практика: Прямий прохід мережі"),
      starter: py`import numpy as np

def relu(z):
    # TODO
    return z

def softmax(z):
    """Chances along the last axis. Must survive logits of 1000."""
    # TODO
    return z

def init(sizes, rng):
    """[(W, b), …] for each pair of neighbouring sizes: W = rng.normal(0, √(2 / n_in), (n_in, n_out)), b = zeros."""
    # TODO
    return [(np.zeros((a, b)), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]

def forward(layers, x):
    """[x, output of layer 1, …, logits]. ReLU after every layer except the last."""
    # TODO
    return [x]

def predict(layers, x):
    """Chances of the classes."""
    # TODO
    return x

def count_parameters(sizes):
    # TODO
    return 0

# ---- Checks: don't change the code below ----${FORWARD_CHECKS}`,
      solution: py`import numpy as np

def relu(z):
    return np.maximum(0, z)

def softmax(z):
    """Chances along the last axis. Must survive logits of 1000."""
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def init(sizes, rng):
    """[(W, b), …] for each pair of neighbouring sizes: W = rng.normal(0, √(2 / n_in), (n_in, n_out)), b = zeros."""
    return [(rng.normal(0, np.sqrt(2 / a), (a, b)), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]

def forward(layers, x):
    """[x, output of layer 1, …, logits]. ReLU after every layer except the last."""
    outputs = [x]
    for i, (W, b) in enumerate(layers):
        z = outputs[-1] @ W + b
        outputs.append(z if i == len(layers) - 1 else relu(z))
    return outputs

def predict(layers, x):
    """Chances of the classes."""
    return softmax(forward(layers, x)[-1])

def count_parameters(sizes):
    return sum(a * b + b for a, b in zip(sizes, sizes[1:]))

# ---- Checks: don't change the code below ----${FORWARD_CHECKS}`,
      expectedOutput: "[0.0, 0.0, 3.0]\n[[0.5, 0.5], [1.0, 0.0]]\n[[1.0, 2.0], [-1.0, 0.0]]\n[[5.0, 0.0], [0.0, 2.0]]\n[[5.5], [-5.5]]\nparameters: 2410 109386\nshapes: [((64, 32), (32,)), ((32, 10), (10,))]\nspread of the weights: True | biases are zeros: True\nlogits: (200, 10) | some are negative: True\none row gives the same as in the batch: True\nchances add up to 1: True | the winner is the same: True\n",
    }),
    lecture("why-depth", L("Why networks need depth", "Навіщо мережам глибина")),
    pyPractice({
      slug: "network-by-hand",
      title: L("Practice: Choose the weights yourself", "Практика: Підберіть ваги самі"),
      starter: py`import numpy as np

# A network here is (W1, b1, W2, b2): answer = ReLU(x @ W1 + b1) @ W2 + b2

def xor_net():
    """Two inputs, two hidden neurons, one output: 0, 1, 1, 0 for the inputs 00, 01, 10, 11."""
    # TODO
    return np.zeros((2, 2)), np.zeros(2), np.zeros((2, 1)), np.zeros(1)

def through_points(xs, ys):
    """One input, len(xs) − 1 hidden neurons, one output. The answer goes through all the points (xs grow),
    and between them it's a straight line."""
    # TODO
    n = len(xs) - 1
    return np.zeros((1, n)), np.zeros(n), np.zeros((n, 1)), np.zeros(1)

def collapse(layers):
    """[(W, b), …] without activations between them -> one (W, b) that gives the same."""
    # TODO
    return np.zeros((len(layers[0][0]), layers[-1][0].shape[1])), np.zeros(layers[-1][0].shape[1])

# ---- Checks: don't change the code below ----${BY_HAND_CHECKS}`,
      solution: py`import numpy as np

# A network here is (W1, b1, W2, b2): answer = ReLU(x @ W1 + b1) @ W2 + b2

def xor_net():
    """Two inputs, two hidden neurons, one output: 0, 1, 1, 0 for the inputs 00, 01, 10, 11."""
    # The first neuron counts the ones, the second notices that there are two of them.
    return np.ones((2, 2)), np.array([0.0, -1.0]), np.array([[1.0], [-2.0]]), np.zeros(1)

def through_points(xs, ys):
    """One input, len(xs) − 1 hidden neurons, one output. The answer goes through all the points (xs grow),
    and between them it's a straight line."""
    slopes = np.diff(ys) / np.diff(xs)
    turns = np.diff(slopes, prepend=0)          # each neuron switches on in its point and changes the slope
    return np.ones((1, len(slopes))), -xs[:-1], turns[:, None], ys[:1]

def collapse(layers):
    """[(W, b), …] without activations between them -> one (W, b) that gives the same."""
    W, b = layers[0]
    for W_next, b_next in layers[1:]:
        W, b = W @ W_next, b @ W_next + b_next
    return W, b

# ---- Checks: don't change the code below ----${BY_HAND_CHECKS}`,
      expectedOutput: "XOR: [0.0, 1.0, 1.0, 0.0]\nhidden neurons: 3\nin the points: [2.0, 5.0, 1.0, 1.0]\nbetween them: [3.5, 3.0, 1.0]\nsine with 4 neurons: the largest error 0.232\nsine with 19 neurons: the largest error 0.012\nsine with 79 neurons: the largest error 0.001\nthree layers without activations are one: (4, 3) (3,) True\n",
    }),
    quiz("neurons-quiz", L("Quiz: Neurons and layers", "Квіз: Нейрони та шари"), [
      q(
        "neuron",
        L("What does one neuron with a sigmoid compute?", "Що обчислює один нейрон із сигмоїдою?"),
        [
          L("The same as logistic regression", "Те саме, що логістична регресія"),
          L("The same as a small decision tree with one question", "Те саме, що маленьке дерево рішень з одним питанням"),
          L("The most similar example from the training data", "Найсхожіший приклад із навчальних даних"),
          L("The mean of its inputs, rounded to 0 or 1", "Середнє своїх входів, округлене до 0 або 1"),
        ],
        "a",
        L("A weighted sum plus a bias, squeezed into 0…1. A network is many such units, where some learn from the outputs of others", "Зважена сума плюс зсув, стиснуті в 0…1. Мережа — це багато таких вузлів, де одні вчаться на виходах інших"),
      ),
      q(
        "params",
        L("How many parameters are there in a layer from 100 inputs to 20 outputs?", "Скільки параметрів у шарі зі 100 входів у 20 виходів?"),
        [L("120", "120"), L("2000", "2000"), L("2020", "2020"), L("2100", "2100")],
        "c",
        L("100 · 20 weights and 20 biases, one for each output neuron", "100 · 20 ваг і 20 зсувів, по одному на кожен вихідний нейрон"),
      ),
      q(
        "no-activation",
        L("From a network of 10 layers all the activations were removed. What can it learn now?", "З мережі на 10 шарів прибрали всі активації. Чого вона тепер може навчитися?"),
        [
          L("Everything it could before, only more slowly than earlier", "Усього, що й раніше, тільки повільніше, ніж до того"),
          L("Only a linear dependence", "Лише лінійної залежності"),
          L("Polynomials up to the tenth degree, by the number of layers", "Многочленів до десятого степеня, за кількістю шарів"),
          L("Nothing at all, because the gradients are zero everywhere", "Зовсім нічого, бо градієнти всюди дорівнюють нулю"),
        ],
        "b",
        L("A product of matrices is one matrix. The non-linearity between the layers is what makes depth useful", "Добуток матриць — це одна матриця. Саме нелінійність між шарами робить глибину корисною"),
      ),
      q(
        "relu",
        L("Why did ReLU replace the sigmoid in hidden layers?", "Чому ReLU витіснила сигмоїду в прихованих шарах?"),
        [
          L("It gives probabilities", "Вона дає ймовірності"),
          L("It has no parameters, and the sigmoid has two", "У неї немає параметрів, а в сигмоїди їх два"),
          L("It's smooth everywhere, including zero", "Вона гладка всюди, зокрема й у нулі"),
          L("For positive values its gradient is 1 and doesn't fade", "Для додатних значень її градієнт 1 і не згасає"),
        ],
        "d",
        L("The slope of the sigmoid is at most 0.25, so through ten layers almost nothing is left. And ReLU is cheap to compute", "Нахил сигмоїди щонайбільше 0,25, тож через десять шарів майже нічого не лишається. А ще ReLU дешево обчислювати"),
      ),
      q(
        "output",
        L("A network predicts the price of a flat. What goes after the last layer?", "Мережа передбачає ціну квартири. Що стоїть після останнього шару?"),
        [
          L("Softmax, so that the answers add up to one", "Softmax, щоб відповіді в сумі давали одиницю"),
          L("A sigmoid, so that the price is limited", "Сигмоїда, щоб ціна була обмежена"),
          L("Nothing, the number itself is needed", "Нічого, потрібне саме число"),
          L("ReLU in each case, as in the hidden layers", "У будь-якому разі ReLU, як у прихованих шарах"),
        ],
        "c",
        L("For regression the output is linear. A sigmoid is for yes/no, softmax for one class out of several", "Для регресії вихід лінійний. Сигмоїда — для «так/ні», softmax — для одного класу з кількох"),
      ),
      q(
        "tables",
        L("You have a table of 5000 customers and 20 columns. Do you begin with a deep network?", "У вас таблиця: 5000 клієнтів і 20 стовпців. Чи починати з глибокої мережі?"),
        [
          L("No, with a linear model and boosting", "Ні, з лінійної моделі та бустингу"),
          L("Yes, any network beats classic models on every kind of data", "Так, будь-яка мережа переможе класичні моделі на будь-яких даних"),
          L("Yes, if at least ten layers are used", "Так, якщо взяти щонайменше десять шарів"),
          L("No, networks can't take numeric columns", "Ні, мережі не приймають числових стовпців"),
        ],
        "a",
        L("Networks shine where features have to be found in raw data: in texts, images, sound", "Мережі сильні там, де ознаки треба знайти в сирих даних: у текстах, зображеннях, звуці"),
      ),
    ]),
  ],
};
