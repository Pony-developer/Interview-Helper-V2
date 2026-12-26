import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LOSS_CHECKS = py`
logits = np.array([[2.0, 1.0, 0.0], [0.0, 0.0, 0.0], [0.0, 5.0, 0.0]])
targets = np.array([0, 2, 0])
print(np.exp(log_softmax(logits)).round(3))
print("loss:", round(cross_entropy(logits, targets), 4), "perplexity:", round(perplexity(logits, targets), 4))
print("huge logits:", log_softmax(np.array([[1000.0, 0.0]])))

vocabulary = 50_000
untrained = np.zeros((4, vocabulary))
print("untrained:", round(cross_entropy(untrained, np.arange(4)), 2), round(perplexity(untrained, np.arange(4))))

exact = loss_gradient(logits, targets)
print(exact.round(3))
numeric = np.zeros_like(logits)
for i in np.ndindex(logits.shape):
    step = np.zeros_like(logits)
    step[i] = 1e-5
    numeric[i] = (cross_entropy(logits + step, targets) - cross_entropy(logits - step, targets)) / 2e-5
print("agrees with a numerical check:", np.allclose(exact, numeric, atol=1e-8))
`;

const BIGRAM_CHECKS = py`
names = ["anna", "hanna", "ivan", "ivanna", "nina", "ihor", "inna", "dana", "danylo", "olha", "olena", "alina"]
model = Bigram()
model.fit(names)
print(len(model.chars), model.P.shape, bool(np.allclose(model.P.sum(axis=1), 1)))

def top(char):
    row = model.P[model.chars.index(char)]
    return [(model.chars[i], round(float(row[i]), 3)) for i in np.argsort(-row, kind="stable")[:3]]

print("after n:", top("n"))
print("after the start:", top("."))
for text in ("anna", "nnaa", "rrrr"):
    print(text, "loss", round(model.loss([text]), 3))
print("perplexity:", round(np.exp(model.loss(names)), 2), "of", len(model.chars), "characters")
print("new names:", round(np.exp(model.loss(["halyna", "diana", "ilona"])), 2))
`;

export const informationModule: ModuleDef = {
  slug: "information",
  title: L("Entropy and cross-entropy", "Ентропія та крос-ентропія"),
  slides: [
    lecture("entropy", L("Surprise and entropy", "Подив та ентропія")),
    lecture("cross-entropy", L("Cross-entropy, KL and perplexity", "Крос-ентропія, KL та перплексія")),
    pyPractice({
      slug: "cross-entropy-loss",
      title: L("Practice: The loss of a language model", "Практика: Функція втрат мовної моделі"),
      starter: py`import numpy as np

def log_softmax(logits):
    """log(softmax) of every row, without overflow: z − max − log Σ exp(z − max)."""
    # TODO
    return logits

def cross_entropy(logits, targets):
    """The mean of −log p(right class). targets are the numbers of the right classes."""
    # TODO
    return 0.0

def perplexity(logits, targets):
    # TODO
    return 0.0

def loss_gradient(logits, targets):
    """The gradient of cross_entropy by the logits: (softmax − one-hot) / n."""
    # TODO
    return np.zeros_like(logits)

# ---- Checks: don't change the code below ----${LOSS_CHECKS}`,
      solution: py`import numpy as np

def log_softmax(logits):
    """log(softmax) of every row, without overflow: z − max − log Σ exp(z − max)."""
    z = logits - logits.max(axis=1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=1, keepdims=True))

def cross_entropy(logits, targets):
    """The mean of −log p(right class). targets are the numbers of the right classes."""
    return float(-log_softmax(logits)[np.arange(len(targets)), targets].mean())

def perplexity(logits, targets):
    return float(np.exp(cross_entropy(logits, targets)))

def loss_gradient(logits, targets):
    """The gradient of cross_entropy by the logits: (softmax − one-hot) / n."""
    gradient = np.exp(log_softmax(logits))
    gradient[np.arange(len(targets)), targets] -= 1
    return gradient / len(targets)

# ---- Checks: don't change the code below ----${LOSS_CHECKS}`,
      expectedOutput: "[[0.665 0.245 0.09 ]\n [0.333 0.333 0.333]\n [0.007 0.987 0.007]]\nloss: 2.1732 perplexity: 8.7864\nhuge logits: [[    0. -1000.]]\nuntrained: 10.82 50000\n[[-0.112  0.082  0.03 ]\n [ 0.111  0.111 -0.222]\n [-0.331  0.329  0.002]]\nagrees with a numerical check: True\n",
    }),
    pyPractice({
      slug: "bigram-model",
      title: L("Practice: A tiny language model", "Практика: Крихітна мовна модель"),
      starter: py`import numpy as np

class Bigram:
    """Predicts the next character from the previous one. "." marks the start and the end of a text."""

    def fit(self, texts):
        self.chars = sorted(set(".".join(texts) + "."))
        size = len(self.chars)
        # TODO: P[i, j] = P(next is chars[j] | previous is chars[i]), with 1 added to every count
        self.P = np.full((size, size), 1 / size)

    def loss(self, texts):
        """The mean of −log P over all the transitions in all the texts, with "." on both sides."""
        # TODO
        return 0.0

# ---- Checks: don't change the code below ----${BIGRAM_CHECKS}`,
      solution: py`import numpy as np

class Bigram:
    """Predicts the next character from the previous one. "." marks the start and the end of a text."""

    def fit(self, texts):
        self.chars = sorted(set(".".join(texts) + "."))
        size = len(self.chars)
        counts = np.ones((size, size))
        for i, j in self.transitions(texts):
            counts[i, j] += 1
        self.P = counts / counts.sum(axis=1, keepdims=True)

    def transitions(self, texts):
        number = {char: i for i, char in enumerate(self.chars)}
        for text in texts:
            text = f".{text}."
            for previous, following in zip(text, text[1:]):
                yield number[previous], number[following]

    def loss(self, texts):
        """The mean of −log P over all the transitions in all the texts, with "." on both sides."""
        return float(np.mean([-np.log(self.P[i, j]) for i, j in self.transitions(texts)]))

# ---- Checks: don't change the code below ----${BIGRAM_CHECKS}`,
      expectedOutput: "12 (12, 12) True\nafter n: [('a', 0.333), ('n', 0.185), ('.', 0.074)]\nafter the start: [('i', 0.208), ('a', 0.125), ('d', 0.125)]\nanna loss 1.456\nnnaa loss 1.926\nrrrr loss 2.549\nperplexity: 5.2 of 12 characters\nnew names: 6.92\n",
    }),
    quiz("information-quiz", L("Quiz: Entropy and cross-entropy", "Квіз: Ентропія та крос-ентропія"), [
      q(
        "max-entropy",
        L("Which distribution over four options has the largest entropy?", "Який розподіл на чотирьох варіантах має найбільшу ентропію?"),
        [L("(1, 0, 0, 0)", "(1, 0, 0, 0)"), L("(0.7, 0.1, 0.1, 0.1)", "(0,7, 0,1, 0,1, 0,1)"), L("(0.5, 0.5, 0, 0)", "(0,5, 0,5, 0, 0)"), L("(0.25, 0.25, 0.25, 0.25)", "(0,25, 0,25, 0,25, 0,25)")],
        "d",
        L("When all the options are equally likely, the outcome is the hardest to predict: 2 bits here", "Коли всі варіанти однаково ймовірні, результат передбачити найважче: тут це 2 біти"),
      ),
      q(
        "loss-value",
        L("The model gave the right token the probability 0.5. What is the loss on it, in nats?", "Модель дала правильному токену ймовірність 0,5. Які втрати на ньому в натах?"),
        [L("0.5", "0,5"), L("0", "0"), L("0.69", "0,69"), L("2", "2")],
        "c",
        L("−log 0.5 ≈ 0.693. The probabilities of the other tokens don't enter the formula", "−log 0,5 ≈ 0,693. Імовірності інших токенів у формулу не входять"),
      ),
      q(
        "confident-wrong",
        L("What does cross-entropy punish the most?", "За що крос-ентропія карає найбільше?"),
        [L("A confident wrong answer", "За впевнену хибну відповідь"), L("A cautious right answer", "За обережну правильну відповідь"), L("Equal probabilities", "За однакові ймовірності"), L("A long text", "За довгий текст")],
        "a",
        L("If the right class has the probability 0.001, the loss is 6.9, and it grows without limit as p goes to 0", "Якщо правильний клас має ймовірність 0,001, втрати дорівнюють 6,9 і необмежено ростуть, коли p прямує до 0"),
      ),
      q(
        "perplexity",
        L("A language model has the perplexity 20. How can you understand it?", "Перплексія мовної моделі — 20. Як це розуміти?"),
        [
          L("It makes a mistake in 20% of tokens", "Вона помиляється у 20% токенів"),
          L("It hesitates as if among 20 equal options", "Вона вагається, наче між 20 рівними варіантами"),
          L("It has 20 layers", "Вона має 20 шарів"),
          L("It's 20 times better than chance", "Вона у 20 разів краща за випадковість"),
        ],
        "b",
        L("Perplexity is exp(mean loss). Lower is better, and 1 would mean certainty about every token", "Перплексія — це exp(середні втрати). Менше — краще, а 1 означала б певність у кожному токені"),
      ),
      q(
        "kl",
        L("Which statement about KL(p ‖ q) is wrong?", "Яке твердження про KL(p ‖ q) хибне?"),
        [
          L("It's 0 when p = q", "Дорівнює 0, коли p = q"),
          L("It's never negative", "Ніколи не буває від'ємною"),
          L("KL(p ‖ q) = KL(q ‖ p)", "KL(p ‖ q) = KL(q ‖ p)"),
          L("It equals H(p, q) − H(p)", "Дорівнює H(p, q) − H(p)"),
        ],
        "c",
        L("It isn't symmetric, so it's called a divergence and not a distance", "Вона не симетрична, тому її називають розбіжністю, а не відстанню"),
      ),
      q(
        "start-loss",
        L("A classifier with 10 classes has just been created. What loss do you expect before training?", "Класифікатор на 10 класів щойно створено. Яких втрат чекати до навчання?"),
        [L("About 0", "Близько 0"), L("About 2.3", "Близько 2,3"), L("About 10", "Близько 10"), L("About 0.1", "Близько 0,1")],
        "b",
        L("It gives every class about 0.1, and −log 0.1 ≈ 2.3. A very different number at the start usually means a bug", "Кожен клас отримує близько 0,1, а −log 0,1 ≈ 2,3. Зовсім інше число на старті зазвичай означає помилку в коді"),
      ),
    ]),
  ],
};
