import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const EMBEDDING_CHECKS = py`
print(pairs([7, 8, 9], 1))
print(len(pairs(list(range(10)), 2)))

rng = np.random.default_rng(0)
E, C = rng.normal(size=(6, 4)), rng.normal(size=(6, 4))
E0, C0, rate = E.copy(), C.copy(), 1e-6
before = step(E, C, 2, 1, np.array([3, 5, 3]), lr=rate)
after = step(E, C, 2, 1, np.array([3, 5, 3]), lr=0)
gradient = np.concatenate([((E0 - E) / rate).ravel(), ((C0 - C) / rate).ravel()])
print("the loss falls as the gradient promises:", np.isclose((before - after) / rate, (gradient**2).sum(), rtol=1e-3))
print("changed words:", np.flatnonzero((E != E0).any(axis=1)).tolist(), "| changed contexts:", np.flatnonzero((C != C0).any(axis=1)).tolist())

ANIMALS, CARS = ["cat", "dog", "horse"], ["car", "bus", "truck"]
rng = np.random.default_rng(0)
sentences = []
for _ in range(1500):
    if rng.random() < 0.5:
        sentences.append(f"the {rng.choice(ANIMALS)} {rng.choice(['eats', 'sleeps', 'runs'])} in the {rng.choice(['field', 'forest'])}")
    else:
        sentences.append(f"the {rng.choice(CARS)} {rng.choice(['stops', 'turns', 'drives'])} on the {rng.choice(['road', 'street'])}")
vocabulary, E = train(sentences, size=8, window=2, epochs=2, lr=0.05, negatives=4, seed=0)
print("words:", len(vocabulary), "| table:", E.shape)
for word, group in (("cat", ANIMALS), ("bus", CARS)):
    print(f"nearest to {word}:", set(nearest(word, vocabulary, E, 2)) == set(group) - {word})
`;

const RNN_CHECKS = py`
rng = np.random.default_rng(0)
W, U, b = rng.normal(0, 0.5, (3, 4)), rng.normal(0, 0.5, (4, 4)), rng.normal(size=4)
x = rng.normal(size=(6, 3))
states = rnn(x, W, U, b, np.zeros(4))
print("states:", states.shape, "| the first one:", np.allclose(states[0], np.tanh(x[0] @ W + b)))
print("it can go on from the middle:", np.allclose(rnn(x[3:], W, U, b, states[2]), states[3:]))
print("the order of words matters:", not np.allclose(rnn(x[::-1], W, U, b, np.zeros(4))[-1], states[-1]))

J, eps = influence(states, U), 1e-6
start = rng.normal(size=4)
longer = rnn(x, W, U, b, start)
J = influence(longer, U)
numeric = np.array([(rnn(x, W, U, b, start + eps * e)[-1] - longer[-1]) / eps for e in np.eye(4)])
print("influence of the start on the end:", J.shape, np.allclose(J, numeric, atol=1e-4))
sizes = [np.linalg.norm(influence(rnn(np.zeros((n, 4)), np.zeros((4, 4)), 0.8 * np.eye(4), np.zeros(4), np.full(4, 0.1)), 0.8 * np.eye(4))) for n in (1, 10, 50)]
print("fades with the length:", [f"{s:.0e}" for s in sizes])

W = rng.normal(0, 0.1, (3 + 2, 4 * 2))
h, c = np.zeros(2), np.array([5.0, -3.0])
keep = np.array([20.0, 20, -20, -20, 0, 0, 0, 0])                 # forget gate open, input gate closed
for t in range(100):
    h, c = lstm_step(rng.normal(size=3), h, c, W, keep)
print("memory after 100 steps:", c.round(3).tolist(), "| state:", h.shape)
h, c = lstm_step(np.ones(3), h, c, W * 0, np.array([-20.0, 20, 20, -20, 0, 0, 1, 1]))
print("one cell was rewritten, the other kept:", c.round(3).tolist())

batch = np.arange(24.0).reshape(2, 4, 3)
print("last real states:", last_states(batch, np.array([2, 4])).tolist())
`;

export const sequencesModule: ModuleDef = {
  slug: "sequences",
  title: L("Words and sequences", "Слова та послідовності"),
  slides: [
    lecture("embeddings", L("Embeddings: words as vectors", "Ембединги: слова як вектори")),
    pyPractice({
      slug: "train-embeddings",
      title: L("Practice: Train word vectors", "Практика: Навчіть вектори слів"),
      starter: py`import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def pairs(ids, window):
    """[(word, neighbour), …] for all neighbours at a distance of up to window, words and neighbours from left to right."""
    # TODO
    return []

def step(E, C, word, neighbour, others, lr):
    """One step of skip-gram with negative sampling. E are the vectors of words, C of contexts, both change in place.
    loss = −ln σ(e · c of the neighbour) − Σ ln σ(−e · c of each of the others). The others may repeat.
    Returns the loss before the step."""
    # TODO
    return 0.0

def train(sentences, size, window, epochs, lr, negatives, seed):
    """(sorted list of words, E). One generator: first E = rng.normal(0, 0.1, …), then C the same; in each epoch
    for every sentence and pair the others are rng.integers(0, number of words, negatives)."""
    # TODO
    vocabulary = sorted({word for s in sentences for word in s.split()})
    return vocabulary, np.zeros((len(vocabulary), size))

def nearest(word, vocabulary, E, n):
    """The n other words with the largest cosine similarity, the most similar first."""
    # TODO
    return vocabulary[:n]

# ---- Checks: don't change the code below ----${EMBEDDING_CHECKS}`,
      solution: py`import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def pairs(ids, window):
    """[(word, neighbour), …] for all neighbours at a distance of up to window, words and neighbours from left to right."""
    return [
        (word, ids[j])
        for i, word in enumerate(ids)
        for j in range(max(0, i - window), min(len(ids), i + window + 1))
        if j != i
    ]

def step(E, C, word, neighbour, others, lr):
    """One step of skip-gram with negative sampling. E are the vectors of words, C of contexts, both change in place.
    loss = −ln σ(e · c of the neighbour) − Σ ln σ(−e · c of each of the others). The others may repeat.
    Returns the loss before the step."""
    rows = np.concatenate([[neighbour], others])
    truth = np.zeros(len(rows))
    truth[0] = 1
    chance = sigmoid(C[rows] @ E[word])
    loss = -np.log(np.where(truth == 1, chance, 1 - chance)).sum()
    error = chance - truth                          # the same gradient as in logistic regression
    g_word, g_rows = error @ C[rows], error[:, None] * E[word]
    E[word] -= lr * g_word
    np.subtract.at(C, rows, lr * g_rows)            # counts the repeated rows too
    return float(loss)

def train(sentences, size, window, epochs, lr, negatives, seed):
    """(sorted list of words, E). One generator: first E = rng.normal(0, 0.1, …), then C the same; in each epoch
    for every sentence and pair the others are rng.integers(0, number of words, negatives)."""
    vocabulary = sorted({word for s in sentences for word in s.split()})
    number = {word: i for i, word in enumerate(vocabulary)}
    rng = np.random.default_rng(seed)
    E, C = (rng.normal(0, 0.1, (len(vocabulary), size)) for _ in range(2))
    for _ in range(epochs):
        for sentence in sentences:
            for word, neighbour in pairs([number[w] for w in sentence.split()], window):
                step(E, C, word, neighbour, rng.integers(0, len(vocabulary), negatives), lr)
    return vocabulary, E

def nearest(word, vocabulary, E, n):
    """The n other words with the largest cosine similarity, the most similar first."""
    unit = E / np.linalg.norm(E, axis=1, keepdims=True)
    order = np.argsort(-unit @ unit[vocabulary.index(word)])
    return [vocabulary[i] for i in order if vocabulary[i] != word][:n]

# ---- Checks: don't change the code below ----${EMBEDDING_CHECKS}`,
      expectedOutput: "[(7, 8), (8, 7), (8, 9), (9, 8)]\n34\nthe loss falls as the gradient promises: True\nchanged words: [2] | changed contexts: [1, 3, 5]\nwords: 19 | table: (19, 8)\nnearest to cat: True\nnearest to bus: True\n",
    }),
    lecture("recurrent-networks", L("Recurrent networks and their limits", "Рекурентні мережі та їхні межі")),
    pyPractice({
      slug: "write-rnn",
      title: L("Practice: Memory in a network", "Практика: Пам'ять у мережі"),
      starter: py`import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def rnn(x, W, U, b, h):
    """x: (steps, inputs). At each step h = tanh(x_t @ W + h @ U + b). Returns all the states, (steps, len(h))."""
    # TODO
    return np.zeros((len(x), len(h)))

def influence(states, U):
    """The matrix J[i, j]: how number j of the last state changes when number i of the state BEFORE the first step changes.
    For one step it's U · (1 − h²) with the new state h; for several the matrices are multiplied in order."""
    # TODO
    return np.eye(len(U))

def lstm_step(x, h, c, W, b):
    """[x, h] @ W + b gives four equal parts in a row: forget, input, output, candidate.
    c = σ(forget) · c + σ(input) · tanh(candidate);  h = σ(output) · tanh(c). Returns (h, c)."""
    # TODO
    return h, c

def last_states(states, lengths):
    """states: (texts, steps, size), the texts are filled up on the right. The state after the last real word of each."""
    # TODO
    return states[:, -1]

# ---- Checks: don't change the code below ----${RNN_CHECKS}`,
      solution: py`import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def rnn(x, W, U, b, h):
    """x: (steps, inputs). At each step h = tanh(x_t @ W + h @ U + b). Returns all the states, (steps, len(h))."""
    states = []
    for x_t in x:
        h = np.tanh(x_t @ W + h @ U + b)
        states.append(h)
    return np.array(states)

def influence(states, U):
    """The matrix J[i, j]: how number j of the last state changes when number i of the state BEFORE the first step changes.
    For one step it's U · (1 − h²) with the new state h; for several the matrices are multiplied in order."""
    J = np.eye(len(U))
    for h in states:
        J = J @ (U * (1 - h**2))
    return J

def lstm_step(x, h, c, W, b):
    """[x, h] @ W + b gives four equal parts in a row: forget, input, output, candidate.
    c = σ(forget) · c + σ(input) · tanh(candidate);  h = σ(output) · tanh(c). Returns (h, c)."""
    forget, take, show, candidate = np.split(np.concatenate([x, h]) @ W + b, 4)
    c = sigmoid(forget) * c + sigmoid(take) * np.tanh(candidate)
    return sigmoid(show) * np.tanh(c), c

def last_states(states, lengths):
    """states: (texts, steps, size), the texts are filled up on the right. The state after the last real word of each."""
    return states[np.arange(len(states)), lengths - 1]

# ---- Checks: don't change the code below ----${RNN_CHECKS}`,
      expectedOutput: "states: (6, 4) | the first one: True\nit can go on from the middle: True\nthe order of words matters: True\ninfluence of the start on the end: (4, 4) True\nfades with the length: ['2e+00', '2e-01', '3e-05']\nmemory after 100 steps: [5.0, -3.0] | state: (2,)\none cell was rewritten, the other kept: [0.762, -3.0]\nlast real states: [[3.0, 4.0, 5.0], [21.0, 22.0, 23.0]]\n",
    }),
    quiz("sequences-quiz", L("Quiz: Words and sequences", "Квіз: Слова та послідовності"), [
      q(
        "embedding-layer",
        L("What does the layer `nn.Embedding(50000, 768)` do?", "Що робить шар `nn.Embedding(50000, 768)`?"),
        [
          L("Asks a language model for the meaning of every word", "Питає в мовної моделі значення кожного слова"),
          L("Takes the row of a table by the number of the token", "Бере рядок таблиці за номером токена"),
          L("Compresses a text of 50 000 words into 768 numbers", "Стискає текст із 50 000 слів у 768 чисел"),
          L("Divides the words into 768 groups by their frequency", "Ділить слова на 768 груп за їхньою частотою"),
        ],
        "b",
        L("The table has 38 million learned numbers. It's the same as multiplying a one-hot row by a matrix, only without the needless work", "У таблиці 38 мільйонів вивчених чисел. Це те саме, що помножити рядок one-hot на матрицю, тільки без зайвої роботи"),
      ),
      q(
        "why-close",
        L("Why do \"cat\" and \"dog\" get close vectors?", "Чому «кіт» і «собака» отримують близькі вектори?"),
        [
          L("They occur among the same neighbours", "Вони трапляються серед тих самих сусідів"),
          L("They have a similar number of letters in their spelling", "У них схожа кількість літер у написанні"),
          L("People marked them as animals in a dictionary for training", "Люди позначили їх як тварин у словнику для навчання"),
          L("They stand next to each other in the vocabulary", "Вони стоять поруч у словнику моделі"),
        ],
        "a",
        L("\"You shall know a word by the company it keeps\". For the same reason opposites are close too: \"hot\" and \"cold\" stand in the same places", "Слово пізнають за його оточенням. З тієї ж причини близькі й протилежності: «гарячий» і «холодний» стоять у тих самих місцях"),
      ),
      q(
        "static",
        L("What's the weakness of word2vec vectors?", "У чому слабкість векторів word2vec?"),
        [
          L("They take more memory than the text itself does", "Вони займають більше пам'яті, ніж сам текст"),
          L("They exist only for English and a few other languages", "Вони існують лише для англійської та кількох інших мов"),
          L("Similarity between them can't be measured by a number", "Схожість між ними не можна виміряти числом"),
          L("A word has one vector in any sentence", "У слова один вектор у будь-якому реченні"),
        ],
        "d",
        L("\"A bank\" of a river and one with money get the same numbers. Transformers give a vector that depends on the whole sentence", "«Коса» в полі й «коса» дівчини отримують ті самі числа. Трансформери дають вектор, що залежить від усього речення"),
      ),
      q(
        "rnn-problem",
        L("Why does a simple recurrent network forget the beginning of a long text?", "Чому проста рекурентна мережа забуває початок довгого тексту?"),
        [
          L("It has too few layers, and more of them would solve this", "У неї замало шарів, а більше їх усе розв'язало б"),
          L("The words at the beginning get smaller weights from people", "Словам на початку люди дають менші ваги"),
          L("The influence is multiplied at each step and fades", "Вплив множиться на кожному кроці й згасає"),
          L("It reads the text from the end to the beginning", "Вона читає текст із кінця до початку"),
        ],
        "c",
        L("0.8 multiplied by itself 50 times is about 0.00001. An LSTM adds a memory that's changed by addition", "0,8, помножене само на себе 50 разів, — близько 0,00001. LSTM додає пам'ять, яку змінюють додаванням"),
      ),
      q(
        "parallel",
        L("What was the main reason why transformers displaced recurrent networks?", "Яка головна причина, чому трансформери витіснили рекурентні мережі?"),
        [
          L("They need far fewer parameters for the same task", "Їм потрібно значно менше параметрів для тієї ж задачі"),
          L("They process all the words of a text in parallel", "Вони обробляють усі слова тексту паралельно"),
          L("They don't need numbers and work with letters directly", "Їм не потрібні числа, вони працюють просто з літерами"),
          L("They can be trained on an ordinary laptop in one evening", "Їх можна навчити на звичайному ноутбуці за вечір"),
        ],
        "b",
        L("An RNN waits for the previous step, so a graphics card is idle. And in a transformer any word looks at any other directly", "RNN чекає на попередній крок, тож відеокарта простоює. А в трансформері будь-яке слово дивиться на будь-яке інше напряму"),
      ),
      q(
        "bottleneck",
        L("In an old translator the whole sentence was squeezed into one vector. How was this solved?", "У старому перекладачі все речення стискали в один вектор. Як це розв'язали?"),
        [
          L("The decoder got access to all the states: attention", "Декодер отримав доступ до всіх станів: увага"),
          L("Sentences longer than ten words were forbidden in the input", "На вході заборонили речення, довші за десять слів"),
          L("Each word was translated separately with a dictionary", "Кожне слово перекладали окремо за словником"),
          L("The vector was made a hundred times longer", "Вектор зробили в сто разів довшим"),
        ],
        "a",
        L("At each step the decoder chooses which words of the source to look at. Later it turned out that attention is enough even without recurrence", "На кожному кроці декодер обирає, на які слова оригіналу дивитися. Згодом виявилося, що уваги досить і без рекурентності"),
      ),
    ]),
  ],
};
