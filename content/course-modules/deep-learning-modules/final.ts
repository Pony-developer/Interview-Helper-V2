import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PROJECT_CHECKS = py`
rng = np.random.default_rng(0)
data = make_data(4, 5, rng)
for name, part in zip(("letters", "digits", "question", "answer"), data):
    print(name, part[0].tolist())

model = init(6, np.random.default_rng(1))
loss, grads, weights = loss_and_gradients(model, *data)
print("loss at the start is about ln 10:", abs(loss - np.log(10)) < 0.5, "| weights:", weights.shape, np.allclose(weights.sum(axis=1), 1))
right = True
for name, w in model.items():
    for _ in range(12):
        i = tuple(rng.integers(0, n) for n in w.shape)
        old = w[i]
        w[i] = old + 1e-5; up = loss_and_gradients(model, *data)[0]
        w[i] = old - 1e-5; down = loss_and_gradients(model, *data)[0]
        w[i] = old
        right &= bool(np.isclose(grads[name][i], (up - down) / 2e-5, atol=1e-6))
print("gradients:", sorted(grads) == sorted(model), right)

model, losses = train(size=24, pairs=5, steps=1200, batch=64, lr=0.01, seed=0)
print("steps:", len(losses), "| the loss fell:", losses[-1] < 0.1 * losses[0])
test = make_data(2000, 5, np.random.default_rng(99))
accuracy, focus = evaluate(model, *test)
print("accuracy above 0.97:", accuracy > 0.97, "| attention on the right pair above 0.9:", focus > 0.9)
blind, _ = evaluate(model, *test, blind=True)
print("without attention (equal weights) below 0.5:", blind < 0.5)
longer, _ = evaluate(model, *make_data(2000, 8, np.random.default_rng(98)))
print("8 pairs, which it never saw, above 0.9:", longer > 0.9)
`;

export const finalModule: ModuleDef = {
  slug: "final",
  title: L("Practice and interview", "Практика та співбесіда"),
  slides: [
    lecture("deep-learning-in-production", L("Deep learning at work", "Глибоке навчання в роботі")),
    lecture("deep-learning-interview", L("Interview questions", "Питання на співбесіді")),
    pyPractice({
      slug: "attention-project",
      title: L("Final project: Train attention from scratch", "Підсумковий проєкт: Навчіть увагу з нуля"),
      starter: py`import numpy as np

def make_data(n, pairs, rng):
    """n lists like "c=7, a=2, f=2; a?" with the answer 2. Letters and digits are numbers 0…9, the letters don't repeat."""
    letters = np.argsort(rng.random((n, 10)), axis=1)[:, :pairs]
    digits = rng.integers(0, 10, (n, pairs))
    place = rng.integers(0, pairs, n)
    return letters, digits, letters[np.arange(n), place], digits[np.arange(n), place]

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def init(size, rng):
    """L and D are the vectors of letters and digits; the others are the matrices of the layer."""
    shapes = {"L": (10, size), "D": (10, size), "Wq": (size, size), "Wk": (size, size), "Wv": (size, size), "Wo": (size, 10)}
    return {name: rng.normal(0, size**-0.5, shape) for name, shape in shapes.items()}

def forward(model, letters, digits, question, blind=False):
    """x = L[letters] + D[digits], one vector for a pair; the query is made of L[question].
    q = L[question] @ Wq, k = x @ Wk, v = x @ Wv; weights = softmax(k · q / √size) over the pairs
    (with blind they are all equal); out = the sum of v with the weights; logits = out @ Wo.
    Returns (logits, weights, everything that loss_and_gradients needs)."""
    # TODO
    n, pairs = letters.shape
    return np.zeros((n, 10)), np.full((n, pairs), 1 / pairs), None

def loss_and_gradients(model, letters, digits, question, answer):
    """(mean cross-entropy, {name: gradient}, weights)"""
    # TODO
    logits, weights, _ = forward(model, letters, digits, question)
    return 1.0, {name: np.zeros_like(w) for name, w in model.items()}, weights

def train(size, pairs, steps, batch, lr, seed):
    """One generator: init, then make_data(batch, pairs, rng) before each step. The steps are Adam (0.9, 0.999, 1e-8).
    Returns (model, list of losses)."""
    # TODO
    return init(size, np.random.default_rng(seed)), [1.0] * steps

def evaluate(model, letters, digits, question, answer, blind=False):
    """(share of right answers, mean attention weight of the pair with the needed letter), ordinary numbers."""
    # TODO
    return 0.0, 0.0

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      solution: py`import numpy as np

def make_data(n, pairs, rng):
    """n lists like "c=7, a=2, f=2; a?" with the answer 2. Letters and digits are numbers 0…9, the letters don't repeat."""
    letters = np.argsort(rng.random((n, 10)), axis=1)[:, :pairs]
    digits = rng.integers(0, 10, (n, pairs))
    place = rng.integers(0, pairs, n)
    return letters, digits, letters[np.arange(n), place], digits[np.arange(n), place]

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def init(size, rng):
    """L and D are the vectors of letters and digits; the others are the matrices of the layer."""
    shapes = {"L": (10, size), "D": (10, size), "Wq": (size, size), "Wk": (size, size), "Wv": (size, size), "Wo": (size, 10)}
    return {name: rng.normal(0, size**-0.5, shape) for name, shape in shapes.items()}

def forward(model, letters, digits, question, blind=False):
    """x = L[letters] + D[digits], one vector for a pair; the query is made of L[question].
    q = L[question] @ Wq, k = x @ Wk, v = x @ Wv; weights = softmax(k · q / √size) over the pairs
    (with blind they are all equal); out = the sum of v with the weights; logits = out @ Wo.
    Returns (logits, weights, everything that loss_and_gradients needs)."""
    x, asked = model["L"][letters] + model["D"][digits], model["L"][question]
    q, k, v = asked @ model["Wq"], x @ model["Wk"], x @ model["Wv"]
    scores = np.einsum("nps,ns->np", k, q) / np.sqrt(q.shape[1])
    weights = softmax(scores * (not blind))
    out = np.einsum("np,nps->ns", weights, v)
    return out @ model["Wo"], weights, (x, asked, q, k, v, out)

def loss_and_gradients(model, letters, digits, question, answer):
    """(mean cross-entropy, {name: gradient}, weights)"""
    logits, weights, (x, asked, q, k, v, out) = forward(model, letters, digits, question)
    rows, p = np.arange(len(answer)), softmax(logits)
    loss = float(-np.log(p[rows, answer]).mean())

    g = p.copy()
    g[rows, answer] -= 1
    g /= len(answer)
    g_out = g @ model["Wo"].T
    g_v = weights[..., None] * g_out[:, None]
    g_weights = np.einsum("nps,ns->np", v, g_out)
    g_scores = weights * (g_weights - (weights * g_weights).sum(axis=1, keepdims=True)) / np.sqrt(q.shape[1])
    g_q = np.einsum("np,nps->ns", g_scores, k)
    g_k = g_scores[..., None] * q[:, None]
    g_x = g_k @ model["Wk"].T + g_v @ model["Wv"].T

    grads = {
        "L": np.zeros_like(model["L"]), "D": np.zeros_like(model["D"]),
        "Wq": asked.T @ g_q, "Wk": np.einsum("nps,npt->st", x, g_k), "Wv": np.einsum("nps,npt->st", x, g_v), "Wo": out.T @ g,
    }
    np.add.at(grads["L"], letters, g_x)
    np.add.at(grads["L"], question, g_q @ model["Wq"].T)
    np.add.at(grads["D"], digits, g_x)
    return loss, grads, weights

def train(size, pairs, steps, batch, lr, seed):
    """One generator: init, then make_data(batch, pairs, rng) before each step. The steps are Adam (0.9, 0.999, 1e-8).
    Returns (model, list of losses)."""
    rng = np.random.default_rng(seed)
    model, losses = init(size, rng), []
    m, v = ({name: np.zeros_like(w) for name, w in model.items()} for _ in range(2))
    for t in range(1, steps + 1):
        loss, grads, _ = loss_and_gradients(model, *make_data(batch, pairs, rng))
        losses.append(loss)
        for name, g in grads.items():
            m[name] = 0.9 * m[name] + 0.1 * g
            v[name] = 0.999 * v[name] + 0.001 * g**2
            model[name] -= lr * m[name] / (1 - 0.9**t) / (np.sqrt(v[name] / (1 - 0.999**t)) + 1e-8)
    return model, losses

def evaluate(model, letters, digits, question, answer, blind=False):
    """(share of right answers, mean attention weight of the pair with the needed letter), ordinary numbers."""
    logits, weights, _ = forward(model, letters, digits, question, blind)
    return float((logits.argmax(axis=1) == answer).mean()), float(weights[letters == question[:, None]].mean())

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      expectedOutput: "letters [3, 2, 1, 8, 6]\ndigits [6, 5, 2, 3, 7]\nquestion 1\nanswer 2\nloss at the start is about ln 10: True | weights: (4, 5) True\ngradients: True True\nsteps: 1200 | the loss fell: True\naccuracy above 0.97: True | attention on the right pair above 0.9: True\nwithout attention (equal weights) below 0.5: True\n8 pairs, which it never saw, above 0.9: True\n",
    }),
    quiz("deep-learning-final-quiz", L("Quiz: The whole course", "Квіз: Увесь курс"), [
      q(
        "order-of-work",
        L("There's a task of sorting support tickets, 3000 labelled ones. What's the most reasonable order?", "Є задача розкладати звернення в підтримку, розмічених 3000. Який порядок найрозумніший?"),
        [
          L("Your own transformer first, then a ready one if it doesn't work", "Спершу власний трансформер, а якщо не вийде — готовий"),
          L("The largest language model at once, and no comparison", "Одразу найбільша мовна модель, без порівнянь"),
          L("TF-IDF with a linear model, then a small ready encoder", "TF-IDF з лінійною моделлю, потім малий готовий енкодер"),
          L("Collect a million tickets, and only then begin the work", "Зібрати мільйон звернень і лише тоді почати роботу"),
        ],
        "c",
        L("The simple model shows in an hour what there is to improve. Then each more expensive step has to prove its benefit on the same test", "Проста модель за годину покаже, що взагалі є поліпшувати. Далі кожен дорожчий крок має довести користь на тому самому тесті"),
      ),
      q(
        "four-steps",
        L("What's the order of a training step in PyTorch?", "Який порядок кроку навчання в PyTorch?"),
        [
          L("Forward and loss, `zero_grad`, `backward`, `step`", "Прямий прохід і втрати, `zero_grad`, `backward`, `step`"),
          L("`step`, forward and loss, `backward`, `zero_grad`", "`step`, прямий прохід і втрати, `backward`, `zero_grad`"),
          L("Forward and loss, `backward`, `zero_grad`, `step`", "Прямий прохід і втрати, `backward`, `zero_grad`, `step`"),
          L("`backward`, forward and loss, `step`, `zero_grad`", "`backward`, прямий прохід і втрати, `step`, `zero_grad`"),
        ],
        "a",
        L("`zero_grad` may also stand after `step` or before the forward pass. The main thing is that it's never between `backward` and `step`", "`zero_grad` може стояти й після `step` чи перед прямим проходом. Головне — ніколи між `backward` та `step`"),
      ),
      q(
        "val-better",
        L("The training loss is 0.9, the validation loss 0.7. There's dropout of 0.5 in the network. Is it a mistake?", "Навчальні втрати 0,9, валідаційні 0,7. У мережі dropout 0,5. Це помилка?"),
        [
          L("Yes, validation can never be better than training", "Так, валідація ніколи не буває кращою за навчання"),
          L("Not necessarily: dropout hinders only in training", "Не обов'язково: dropout заважає лише в навчанні"),
          L("Yes, the network is overfitted and should be made smaller", "Так, мережа перенавчена, її треба зменшити"),
          L("No, but the learning rate has to be raised ten times", "Ні, але темп навчання треба підняти вдесятеро"),
        ],
        "b",
        L("Measure the loss on training data in `eval` mode, and the difference will probably disappear. But also check for a leak between the sets", "Виміряйте втрати на навчальних даних у режимі `eval`, і різниця, мабуть, зникне. Але перевірте й витік між наборами"),
      ),
      q(
        "vanish",
        L("What doesn't help against vanishing gradients?", "Що не допомагає проти згасання градієнтів?"),
        [
          L("Residual connections between the blocks", "Залишкові з'єднання між блоками"),
          L("Replacing the sigmoids with ReLU or GELU", "Заміна сигмоїд на ReLU чи GELU"),
          L("Normalization of the outputs of the layers", "Нормалізація виходів шарів"),
          L("Clipping gradients by their norm", "Обрізання градієнтів за нормою"),
        ],
        "d",
        L("Clipping only makes large gradients smaller, so it's a remedy for exploding ones", "Обрізання лише зменшує великі градієнти, тож це ліки від вибуху"),
      ),
      q(
        "gpt-params",
        L("Where are most of the parameters of a GPT block?", "Де більшість параметрів блока GPT?"),
        [
          L("In the MLP", "У MLP"),
          L("In the masks", "У масках"),
          L("In the normalization", "У нормалізації"),
          L("In the attention weights", "У вагах уваги (softmax)"),
        ],
        "a",
        L("8 · d² against 4 · d² in the matrices of attention. The shares after softmax aren't parameters at all: they're computed anew for each text", "8 · d² проти 4 · d² у матрицях уваги. А частки після softmax — взагалі не параметри: їх рахують заново для кожного тексту"),
      ),
      q(
        "context",
        L("A service with a language model runs out of memory when there are many users, though the weights fit. What takes the memory?", "Сервісу з мовною моделлю бракує пам'яті, коли користувачів багато, хоча ваги вміщуються. Що її займає?"),
        [
          L("The gradients of the model for each of the users", "Градієнти моделі для кожного з користувачів"),
          L("Copies of the weights, one for each conversation", "Копії ваг, по одній на кожну розмову"),
          L("The KV cache of their conversations", "KV-кеш їхніх розмов"),
          L("The vocabulary of the tokenizer, which keeps growing", "Словник токенізатора, який постійно росте"),
        ],
        "c",
        L("The weights are common, the cache is separate for each and grows with the length. Shorter contexts, GQA and a quantized cache help", "Ваги спільні, а кеш у кожного свій і росте з довжиною. Допомагають коротший контекст, GQA та квантований кеш"),
      ),
      q(
        "transfer",
        L("You take a ready network for photos. Your photos are normalized differently from its training data. What happens?", "Ви берете готову мережу для фото. Ваші фото нормалізовано інакше, ніж її навчальні дані. Що буде?"),
        [
          L("PyTorch raises an error about the wrong range of values", "PyTorch кине помилку про неправильний діапазон значень"),
          L("The quality falls without any error", "Якість впаде без жодної помилки"),
          L("Nothing, networks adapt to any range by themselves", "Нічого, мережі самі пристосовуються до будь-якого діапазону"),
          L("The network works more slowly, but just as exactly", "Мережа працюватиме повільніше, але так само точно"),
        ],
        "b",
        L("Take the preparation that comes with the weights. The same trouble is with a foreign tokenizer for a language model", "Беріть підготовку, що йде разом із вагами. Та сама біда з чужим токенізатором для мовної моделі"),
      ),
      q(
        "bert-mask",
        L("Can BERT be used to write a long text, word by word?", "Чи можна BERT-ом писати довгий текст слово за словом?"),
        [
          L("Yes, it does it better than GPT, because it sees both sides", "Так, і краще за GPT, бо він бачить обидва боки"),
          L("Yes, but only if the text is shorter than the vocabulary", "Так, але лише якщо текст коротший за словник"),
          L("No, because it has no attention layers in it", "Ні, бо в ньому немає шарів уваги"),
          L("Poorly: it was trained to fill in gaps", "Погано: його вчили заповнювати пропуски"),
        ],
        "d",
        L("It learned with words visible on both sides, and when writing there's nothing on the right yet. It's strong in understanding: classes, search, extraction", "Він учився, бачачи слова з обох боків, а під час письма праворуч ще нічого немає. Його сила — розуміння: класи, пошук, витягання даних"),
      ),
      q(
        "seeds",
        L("A new architecture gave 91.4% against 91.1%, one run each. What do you do?", "Нова архітектура дала 91,4% проти 91,1%, по одному запуску. Що робити?"),
        [
          L("Repeat both with several seeds and compare the spread", "Повторити обидві з кількома зернами й порівняти розкид"),
          L("Put it into production, since the number is larger", "Ставити в роботу, адже число більше"),
          L("Reject it, as a real improvement is always above 1%", "Відкинути, бо справжнє поліпшення завжди понад 1%"),
          L("Choose the best of ten runs of the new one and compare again", "Узяти найкращий із десяти запусків нової й порівняти знову"),
        ],
        "a",
        L("Initial weights and the order of batches alone easily give ±0.5%. And the best of ten against one is an unfair comparison", "Самі лише початкові ваги й порядок пакетів легко дають ±0,5%. А найкращий із десяти проти одного — нечесне порівняння"),
      ),
      q(
        "speed",
        L("An encoder on a graphics card answers requests one at a time and is only 10% busy. What do you do first?", "Енкодер на відеокарті обробляє запити по одному, а карта завантажена на 10%. Що зробити першим?"),
        [
          L("Buy a second card and divide the requests equally", "Купити другу карту й поділити запити порівну"),
          L("Train a network twice as small from the beginning", "Навчити з нуля вдвічі меншу мережу"),
          L("Gather requests into batches", "Збирати запити в пакети"),
          L("Move the model to the processor to free the card", "Перенести модель на процесор, щоб звільнити карту"),
        ],
        "c",
        L("A card does a batch of 16 nearly as fast as one request. Waiting several milliseconds for others is usually unnoticeable", "Пакет із 16 карта робить майже так само швидко, як один запит. Зачекати на інших кілька мілісекунд зазвичай непомітно"),
      ),
    ]),
  ],
};
