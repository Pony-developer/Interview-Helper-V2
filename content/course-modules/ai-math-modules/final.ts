import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const NETWORK_CHECKS = py`
def data(n, seed):
    rng = np.random.default_rng(seed)
    X = rng.uniform(-1, 1, size=(n, 2))
    return X, (np.sum(X ** 2, axis=1) < 0.6).astype(float)       # 1 inside the circle

X, y = data(400, 1)
X_test, y_test = data(1000, 2)

rng = np.random.default_rng(0)
start = {
    "W1": rng.normal(size=(2, 16)), "b1": np.zeros(16),
    "W2": rng.normal(size=(16, 1)) * 0.1, "b2": np.zeros(1),
}
hidden, q = forward(start, X)
print("shapes:", hidden.shape, q.shape, "| loss before training is about log 2:", abs(loss(q, y) - np.log(2)) < 0.1)

exact = backward(start, X, y)
worst = 0.0
for name, value in start.items():
    for i in list(np.ndindex(value.shape))[:5]:
        up = {k: v.copy() for k, v in start.items()}
        down = {k: v.copy() for k, v in start.items()}
        up[name][i] += 1e-5
        down[name][i] -= 1e-5
        numeric = (loss(forward(up, X)[1], y) - loss(forward(down, X)[1], y)) / 2e-5
        worst = max(worst, abs(numeric - exact[name][i]))
print("gradients are right:", bool(worst < 1e-7))

model = train(start, X, y, rate=0.02, steps=600)
accuracy = np.mean((forward(model, X_test)[1] > 0.5) == y_test)
print("loss fell below 0.1:", loss(forward(model, X)[1], y) < 0.1)
print("accuracy on new points above 95%:", bool(accuracy > 0.95))

Z = np.column_stack([np.ones(400), X])
line = np.linalg.lstsq(Z, y)[0]
guess = np.column_stack([np.ones(1000), X_test]) @ line > 0.5
print("a straight line, below 70%:", bool(np.mean(guess == y_test) < 0.7))
for point in ([0.0, 0.0], [0.9, 0.9], [0.5, -0.3]):
    print(point, "inside" if forward(model, np.array([point]))[1][0] > 0.5 else "outside")
`;

export const finalModule: ModuleDef = {
  slug: "final",
  title: L("Final project and interview", "Фінальний проєкт і співбесіда"),
  slides: [
    lecture("math-of-llm", L("One token through a language model", "Один токен крізь мовну модель")),
    pyPractice({
      slug: "neural-network",
      title: L("Final project: A neural network from scratch", "Фінальний проєкт: Нейронна мережа з нуля"),
      starter: py`import numpy as np

def forward(model, X):
    """hidden = tanh(X·W1 + b1), q = σ(hidden·W2 + b2). Return (hidden, q), where q has the shape (n,)."""
    # TODO
    return np.zeros((len(X), 16)), np.full(len(X), 0.5)

def loss(q, y):
    """Binary cross-entropy: −mean( y·log q + (1 − y)·log(1 − q) ). Clip q to [1e-12, 1 − 1e-12] first."""
    # TODO
    return 1.0

def backward(model, X, y):
    """The gradient of the loss for each of W1, b1, W2, b2: a dictionary with the same shapes."""
    # TODO
    return {name: np.zeros_like(value) for name, value in model.items()}

def train(model, X, y, rate, steps):
    """Adam on the whole dataset. Return a new model, don't change the old one."""
    # TODO
    return model

# ---- Checks: don't change the code below ----${NETWORK_CHECKS}`,
      solution: py`import numpy as np

def forward(model, X):
    """hidden = tanh(X·W1 + b1), q = σ(hidden·W2 + b2). Return (hidden, q), where q has the shape (n,)."""
    hidden = np.tanh(X @ model["W1"] + model["b1"])
    z = (hidden @ model["W2"] + model["b2"])[:, 0]
    return hidden, 1 / (1 + np.exp(-z))

def loss(q, y):
    """Binary cross-entropy: −mean( y·log q + (1 − y)·log(1 − q) ). Clip q to [1e-12, 1 − 1e-12] first."""
    q = np.clip(q, 1e-12, 1 - 1e-12)
    return float(-np.mean(y * np.log(q) + (1 - y) * np.log(1 - q)))

def backward(model, X, y):
    """The gradient of the loss for each of W1, b1, W2, b2: a dictionary with the same shapes."""
    hidden, q = forward(model, X)
    dz2 = (q - y)[:, None] / len(y)                             # (n, 1)
    dz1 = dz2 @ model["W2"].T * (1 - hidden ** 2)               # (n, 16)
    return {
        "W1": X.T @ dz1, "b1": dz1.sum(axis=0),
        "W2": hidden.T @ dz2, "b2": dz2.sum(axis=0),
    }

def train(model, X, y, rate, steps):
    """Adam on the whole dataset. Return a new model, don't change the old one."""
    m = {name: np.zeros_like(value) for name, value in model.items()}
    v = {name: np.zeros_like(value) for name, value in model.items()}
    for t in range(1, steps + 1):
        gradients = backward(model, X, y)
        updated = {}
        for name, g in gradients.items():
            m[name] = 0.9 * m[name] + 0.1 * g
            v[name] = 0.999 * v[name] + 0.001 * g ** 2
            step = m[name] / (1 - 0.9 ** t) / (np.sqrt(v[name] / (1 - 0.999 ** t)) + 1e-8)
            updated[name] = model[name] - rate * step
        model = updated
    return model

# ---- Checks: don't change the code below ----${NETWORK_CHECKS}`,
      expectedOutput: "shapes: (400, 16) (400,) | loss before training is about log 2: True\ngradients are right: True\nloss fell below 0.1: True\naccuracy on new points above 95%: True\na straight line, below 70%: True\n[0.0, 0.0] inside\n[0.9, 0.9] outside\n[0.5, -0.3] inside\n",
    }),
    lecture("math-interview", L("Math questions at interviews", "Математичні питання на співбесідах")),
    quiz("math-final-quiz", L("Quiz: Math for AI at an interview", "Квіз: Математика для ШІ на співбесіді"), [
      q(
        "params",
        L("How many parameters are in a linear layer from 512 to 128 numbers with a bias?", "Скільки параметрів у лінійному шарі з 512 у 128 чисел зі зсувом?"),
        [L("640", "640"), L("65,536", "65 536"), L("66,048", "66 048"), L("65,664", "65 664")],
        "d",
        L("512 · 128 weights and one bias for each of the 128 outputs", "512 · 128 ваг і по одному зсуву на кожен зі 128 виходів"),
      ),
      q(
        "why-sqrt",
        L("Why does attention divide the scores by √d?", "Навіщо механізм уваги ділить оцінки на √d?"),
        [
          L("To keep softmax from becoming almost one-hot", "Щоб softmax не ставав майже one-hot"),
          L("To make the weights sum to 1", "Щоб сума ваг дорівнювала 1"),
          L("To save memory", "Щоб заощадити пам'ять"),
          L("To hide future tokens", "Щоб приховати майбутні токени"),
        ],
        "a",
        L("The dot product of random vectors has the spread of about √d. Large scores make softmax saturated, and its gradients vanish", "Скалярний добуток випадкових векторів має розкид близько √d. Через великі оцінки softmax насичується, і його градієнти згасають"),
      ),
      q(
        "no-activation",
        L("What does a network of ten linear layers without activation functions amount to?", "Чому рівноцінна мережа з десяти лінійних шарів без функцій активації?"),
        [L("A decision tree", "Дереву рішень"), L("One linear layer", "Одному лінійному шару"), L("A polynomial of degree 10", "Многочлену 10-го степеня"), L("Ten separate models", "Десяти окремим моделям")],
        "b",
        L("A product of matrices is a matrix. The nonlinearity between the layers is what gives depth its meaning", "Добуток матриць — це матриця. Саме нелінійність між шарами надає глибині сенсу"),
      ),
      q(
        "imbalance",
        L("Only 1% of transactions are fraud. A model has the accuracy 99%. How good is it?", "Лише 1% транзакцій шахрайські. Модель має точність 99%. Наскільки вона добра?"),
        [L("Excellent", "Чудова"), L("Good, but it needs more data", "Добра, але потребує більше даних"), L("It may be useless", "Можливо, нічого не варта"), L("It's overfitted", "Перенавчена")],
        "c",
        L("Answering \"no fraud\" every time gives the same 99%. Look at how much fraud it finds and how many alarms are false", "Якщо щоразу відповідати «не шахрайство», вийдуть ті самі 99%. Дивіться, скільки шахрайства вона знаходить і скільки тривог хибні"),
      ),
      q(
        "logprob",
        L("Why do models add log probabilities instead of multiplying probabilities?", "Чому моделі додають логарифми ймовірностей, а не множать імовірності?"),
        [
          L("The product isn't defined for tokens", "Для токенів добутку не визначено"),
          L("The sum gives a different, better order", "Сума дає інший, кращий порядок"),
          L("It makes the text shorter", "Так текст коротший"),
          L("A long product is rounded to zero", "Довгий добуток округлюється до нуля"),
        ],
        "d",
        L("The logarithm is increasing, so the order of the variants stays the same, while the numbers stay in a comfortable range", "Логарифм зростає, тож порядок варіантів лишається тим самим, а числа — у зручному діапазоні"),
      ),
      q(
        "l1-l2",
        L("Which penalty tends to make some weights exactly zero?", "Який штраф схильний робити деякі ваги рівно нульовими?"),
        [L("L1, the sum of |w|", "L1, сума |w|"), L("L2, the sum of w²", "L2, сума w²"), L("Both equally", "Обидва однаково"), L("Neither", "Жоден")],
        "a",
        L("The slope of |w| stays the same near zero, so it pushes all the way. The slope of w² fades, so weights become small, but not zero", "Нахил |w| біля нуля не слабшає, тож тисне до кінця. Нахил w² згасає, тому ваги стають малими, але не нульовими"),
      ),
      q(
        "ci-overlap",
        L("Model A scored 88% and B 85% on 100 questions each. What do you say?", "Модель A набрала 88%, а B — 85%, кожна на 100 питаннях. Що скажете?"),
        [
          L("A is better by 3%", "A краща на 3%"),
          L("B has overfitted", "B перенавчилася"),
          L("There's too little data to tell", "Для висновку замало даних"),
          L("They're exactly equal", "Вони точно однакові"),
        ],
        "c",
        L("The intervals are about ±6–7 points. Take more questions, and compare on the same ones, in pairs", "Інтервали — приблизно ±6–7 пунктів. Візьміть більше питань і порівнюйте на тих самих, парами"),
      ),
      q(
        "embedding-size",
        L("How much memory do a million embeddings of 1536 numbers in `float32` need?", "Скільки пам'яті потрібно для мільйона ембедингів по 1536 чисел у `float32`?"),
        [L("About 1.5 GB", "Близько 1,5 ГБ"), L("About 6 GB", "Близько 6 ГБ"), L("About 60 GB", "Близько 60 ГБ"), L("About 600 MB", "Близько 600 МБ")],
        "b",
        L("10⁶ · 1536 · 4 bytes ≈ 6.1 GB, without the index. Shorter vectors or `int8` make it several times less", "10⁶ · 1536 · 4 байти ≈ 6,1 ГБ, без індексу. Коротші вектори або `int8` зменшують це в кілька разів"),
      ),
      q(
        "backprop",
        L("What makes backpropagation cheap?", "Що робить зворотне поширення дешевим?"),
        [
          L("It skips small gradients", "Воно пропускає малі градієнти"),
          L("It changes one weight at a time", "Воно змінює по одній вазі"),
          L("It estimates gradients at random", "Воно оцінює градієнти випадково"),
          L("It reuses intermediate derivatives", "Воно повторно використовує проміжні похідні"),
        ],
        "d",
        L("One pass from the loss back gives all the gradients. A numerical estimate would need two passes for every weight", "Один прохід від втрат назад дає всі градієнти. Числова оцінка потребувала б двох проходів на кожну вагу"),
      ),
      q(
        "metric",
        L("Vectors aren't normalized. Which search may give a different order than cosine similarity?", "Вектори не нормалізовано. Який пошук може дати інший порядок, ніж косинусна подібність?"),
        [
          L("By the dot product and by distance", "За скалярним добутком і за відстанню"),
          L("Only by distance", "Лише за відстанню"),
          L("Only by the dot product", "Лише за скалярним добутком"),
          L("None, the order is always the same", "Жоден, порядок завжди однаковий"),
        ],
        "a",
        L("Both depend on the lengths. After normalization all three orders agree", "Обидва залежать від довжин. Після нормалізації всі три порядки збігаються"),
      ),
    ]),
  ],
};
