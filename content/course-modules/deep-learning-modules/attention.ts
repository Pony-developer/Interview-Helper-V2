import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const HEADS_CHECKS = py`
k = np.array([[10.0, 0.0], [0.0, 10.0], [10.0, 10.0]])
v = np.array([[1.0], [2.0], [3.0]])
out, weights = attention(np.array([[0.0, 9.0]]), k, v)
print("a soft search:", out.round(2).tolist(), weights.round(2).tolist())
out, weights = attention(np.array([[0.0, 9.0]]), k, v, np.array([[True, True, False]]))
print("the third is closed:", out.round(2).tolist(), weights.round(2).tolist())

print(causal_mask(3).astype(int).tolist())
print("padding:", padding_mask(np.array([1, 3]), 3).shape, padding_mask(np.array([1, 3]), 3).astype(int).tolist())

x = np.arange(24.0).reshape(1, 4, 6)
print("heads:", split_heads(x, 3).shape, split_heads(x, 3)[0, 1, 0].tolist(), "| back:", np.array_equal(join_heads(split_heads(x, 3)), x))

rng = np.random.default_rng(0)
layer = MultiHead(12, 3, rng)
x = rng.normal(size=(2, 5, 12))
out, weights = layer.forward(x)
print("shapes:", out.shape, weights.shape, "| rows add up to 1:", np.allclose(weights.sum(axis=-1), 1))

out, weights = layer.forward(x, causal_mask(5))
changed = x.copy()
changed[:, 3:] = 7
print("the past doesn't see the future:", np.allclose(layer.forward(changed, causal_mask(5))[0][:, :3], out[:, :3]), "| without a mask it does:", not np.allclose(layer.forward(changed)[0][:, :3], layer.forward(x)[0][:, :3]))

lengths = np.array([3, 5])
both = causal_mask(5) & padding_mask(lengths, 5)
out = layer.forward(x, padding_mask(lengths, 5))[0]
alone = layer.forward(x[:1, :3])[0]
print("a filled text gives the same as alone:", np.allclose(out[0, :3], alone[0]))
print("two masks together:", both.shape, both[0, 0].astype(int).tolist()[4])

one = MultiHead(4, 1, rng)
y = rng.normal(size=(1, 3, 4))
print("one head is plain attention:", np.allclose(one.forward(y)[0], attention(y @ one.W_q, y @ one.W_k, y @ one.W_v)[0] @ one.W_o))
`;

const POSITION_CHECKS = py`
codes = sinusoidal(50, 8)
print(codes[:3].round(2).tolist())
print("shape:", codes.shape, "| all positions differ:", len(np.unique(codes.round(6), axis=0)) == 50)
near = codes @ codes[20]
print("the most similar is itself:", near.argmax() == 20, "| only the distance matters:", np.isclose(near[23], codes[40] @ codes[43]))

rng = np.random.default_rng(0)
W = [rng.normal(size=(8, 8)) for _ in range(3)]
def plain(x):
    scores = (x @ W[0]) @ (x @ W[1]).T / np.sqrt(8)
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True) @ (x @ W[2])
def with_codes(x):
    return plain(x + sinusoidal(len(x), 8))
x = rng.normal(size=(6, 8))
print("plain attention sees the order:", sees_order(plain, x, rng), "| with codes:", sees_order(with_codes, x, rng))

turned = rope(x, np.arange(6))
print("the lengths stay:", np.allclose(np.linalg.norm(turned, axis=1), np.linalg.norm(x, axis=1)), "| position 0 stays:", np.allclose(turned[0], x[0]))
print("a quarter turn of the fastest pair:", rope(np.array([[1.0, 0.0, 1.0, 0.0]]), np.array([np.pi / 2])).round(3).tolist())
q, k = x[:1], x[1:2]
product = lambda i, j: float((rope(q, np.array([i])) @ rope(k, np.array([j])).T)[0, 0])
print("only the distance matters:", np.isclose(product(3, 5), product(103, 105)), "| and it does matter:", not np.isclose(product(3, 5), product(3, 9)))
heads = rng.normal(size=(2, 3, 6, 8))
print("works for heads:", np.allclose(rope(heads, np.arange(6))[1, 2], rope(heads[1, 2], np.arange(6))))
`;

export const attentionModule: ModuleDef = {
  slug: "attention",
  title: L("Attention", "Увага"),
  slides: [
    lecture("self-attention", L("Self-attention", "Самоувага")),
    pyPractice({
      slug: "multi-head-attention",
      title: L("Practice: Multi-head attention", "Практика: Багатоголова увага"),
      starter: py`import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def attention(q, k, v, mask=None):
    """softmax(q @ kᵀ / √size) @ v over the last two axes. mask: True where one may look; it's broadcast to the scores.
    Returns (answers, weights)."""
    # TODO
    weights = np.full((*q.shape[:-1], k.shape[-2]), 1 / k.shape[-2])
    return weights @ v, weights

def causal_mask(n):
    """(n, n): position i may look at itself and at everything before it."""
    # TODO
    return np.ones((n, n), bool)

def padding_mask(lengths, n):
    """(texts, 1, 1, n): only the first lengths[i] positions of text i are real."""
    # TODO
    return np.ones((len(lengths), 1, 1, n), bool)

def split_heads(x, heads):
    """(texts, n, size) -> (texts, heads, n, size / heads). Head 0 gets the first size / heads numbers of each word."""
    # TODO
    return np.zeros((x.shape[0], heads, x.shape[1], x.shape[2] // heads))

def join_heads(x):
    """The reverse of split_heads."""
    # TODO
    return np.zeros((x.shape[0], x.shape[2], x.shape[1] * x.shape[3]))

class MultiHead:
    def __init__(self, size, heads, rng):
        self.heads = heads
        self.W_q, self.W_k, self.W_v, self.W_o = (rng.normal(0, size**-0.5, (size, size)) for _ in range(4))

    def forward(self, x, mask=None):
        """x: (texts, n, size). Returns the answers, (texts, n, size), and the weights, (texts, heads, n, n)."""
        # TODO
        return x, np.zeros((len(x), self.heads, x.shape[1], x.shape[1]))

# ---- Checks: don't change the code below ----${HEADS_CHECKS}`,
      solution: py`import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def attention(q, k, v, mask=None):
    """softmax(q @ kᵀ / √size) @ v over the last two axes. mask: True where one may look; it's broadcast to the scores.
    Returns (answers, weights)."""
    scores = q @ k.swapaxes(-1, -2) / np.sqrt(q.shape[-1])
    if mask is not None:
        scores = np.where(mask, scores, -np.inf)
    weights = softmax(scores)
    return weights @ v, weights

def causal_mask(n):
    """(n, n): position i may look at itself and at everything before it."""
    return np.tril(np.ones((n, n), bool))

def padding_mask(lengths, n):
    """(texts, 1, 1, n): only the first lengths[i] positions of text i are real."""
    return (np.arange(n) < lengths[:, None])[:, None, None, :]

def split_heads(x, heads):
    """(texts, n, size) -> (texts, heads, n, size / heads). Head 0 gets the first size / heads numbers of each word."""
    texts, n, size = x.shape
    return x.reshape(texts, n, heads, size // heads).swapaxes(1, 2)

def join_heads(x):
    """The reverse of split_heads."""
    texts, heads, n, size = x.shape
    return x.swapaxes(1, 2).reshape(texts, n, heads * size)

class MultiHead:
    def __init__(self, size, heads, rng):
        self.heads = heads
        self.W_q, self.W_k, self.W_v, self.W_o = (rng.normal(0, size**-0.5, (size, size)) for _ in range(4))

    def forward(self, x, mask=None):
        """x: (texts, n, size). Returns the answers, (texts, n, size), and the weights, (texts, heads, n, n)."""
        q, k, v = (split_heads(x @ W, self.heads) for W in (self.W_q, self.W_k, self.W_v))
        out, weights = attention(q, k, v, mask)
        return join_heads(out) @ self.W_o, weights

# ---- Checks: don't change the code below ----${HEADS_CHECKS}`,
      expectedOutput: "a soft search: [[2.5]] [[0.0, 0.5, 0.5]]\nthe third is closed: [[2.0]] [[0.0, 1.0, 0.0]]\n[[1, 0, 0], [1, 1, 0], [1, 1, 1]]\npadding: (2, 1, 1, 3) [[[[1, 0, 0]]], [[[1, 1, 1]]]]\nheads: (1, 3, 4, 2) [2.0, 3.0] | back: True\nshapes: (2, 5, 12) (2, 3, 5, 5) | rows add up to 1: True\nthe past doesn't see the future: True | without a mask it does: True\na filled text gives the same as alone: True\ntwo masks together: (2, 1, 5, 5) [1, 1, 1, 0, 0]\none head is plain attention: True\n",
    }),
    lecture("heads-and-positions", L("Heads, positions and cost", "Голови, позиції та ціна")),
    pyPractice({
      slug: "position-codes",
      title: L("Practice: Tell the network the order", "Практика: Повідомте мережі порядок"),
      starter: py`import numpy as np

def sinusoidal(n, size):
    """(n, size): for pair number i the angle is position / 10000^(2i / size), column 2i is its sine, column 2i + 1 its cosine."""
    # TODO
    return np.zeros((n, size))

def sees_order(f, x, rng):
    """f turns the rows of x into rows of answers. If the rows are shuffled, order = rng.permutation(len(x)), does an
    order-blind f give the same answers, only shuffled in the same way? Return True if they differ."""
    # TODO
    return False

def rope(x, positions):
    """x: (…, n, size). In the row at position p each pair (x[2i], x[2i + 1]) turns by the angle p / 10000^(2i / size):
    a, b -> a · cos − b · sin, a · sin + b · cos."""
    # TODO
    return x

# ---- Checks: don't change the code below ----${POSITION_CHECKS}`,
      solution: py`import numpy as np

def angles(positions, size):
    """(positions, size / 2)"""
    return positions[:, None] / 10000 ** (np.arange(0, size, 2) / size)

def sinusoidal(n, size):
    """(n, size): for pair number i the angle is position / 10000^(2i / size), column 2i is its sine, column 2i + 1 its cosine."""
    a = angles(np.arange(n), size)
    codes = np.zeros((n, size))
    codes[:, 0::2], codes[:, 1::2] = np.sin(a), np.cos(a)
    return codes

def sees_order(f, x, rng):
    """f turns the rows of x into rows of answers. If the rows are shuffled, order = rng.permutation(len(x)), does an
    order-blind f give the same answers, only shuffled in the same way? Return True if they differ."""
    order = rng.permutation(len(x))
    return not np.allclose(f(x[order]), f(x)[order])

def rope(x, positions):
    """x: (…, n, size). In the row at position p each pair (x[2i], x[2i + 1]) turns by the angle p / 10000^(2i / size):
    a, b -> a · cos − b · sin, a · sin + b · cos."""
    angle = angles(positions, x.shape[-1])
    a, b = x[..., 0::2], x[..., 1::2]
    out = np.empty_like(x)
    out[..., 0::2] = a * np.cos(angle) - b * np.sin(angle)
    out[..., 1::2] = a * np.sin(angle) + b * np.cos(angle)
    return out

# ---- Checks: don't change the code below ----${POSITION_CHECKS}`,
      expectedOutput: "[[0.0, 1.0, 0.0, 1.0, 0.0, 1.0, 0.0, 1.0], [0.84, 0.54, 0.1, 1.0, 0.01, 1.0, 0.0, 1.0], [0.91, -0.42, 0.2, 0.98, 0.02, 1.0, 0.0, 1.0]]\nshape: (50, 8) | all positions differ: True\nthe most similar is itself: True | only the distance matters: True\nplain attention sees the order: False | with codes: True\nthe lengths stay: True | position 0 stays: True\na quarter turn of the fastest pair: [[0.0, 1.0, 1.0, 0.016]]\nonly the distance matters: True | and it does matter: True\nworks for heads: True\n",
    }),
    quiz("attention-quiz", L("Quiz: Attention", "Квіз: Увага"), [
      q(
        "qkv",
        L("What are the query, the key and the value?", "Що таке запит, ключ і значення?"),
        [
          L("Three neighbouring words of the text that is being processed", "Три сусідні слова тексту, який обробляється"),
          L("Three products of a word's vector with learned matrices", "Три добутки вектора слова на вивчені матриці"),
          L("The user's question, the password for the API, and the answer", "Питання користувача, пароль до API та відповідь"),
          L("The input layer, the hidden layer and the output layer", "Вхідний шар, прихований шар і вихідний шар"),
        ],
        "b",
        L("The query says what the word is looking for, the key how it can be found, the value what it gives when it's found", "Запит каже, що слово шукає, ключ — як його можна знайти, значення — що воно дає, коли його знайшли"),
      ),
      q(
        "scale",
        L("Why are the scores divided by √d?", "Навіщо оцінки ділять на √d?"),
        [
          L("Otherwise the softmax puts almost everything on one word", "Інакше softmax віддає майже все одному слову"),
          L("To make the sum of the weights equal to one in each row", "Щоб сума ваг у кожному рядку дорівнювала одиниці"),
          L("To save memory when the vectors are especially long", "Щоб заощадити пам'ять, коли вектори особливо довгі"),
          L("So that the answers don't depend on the order of words", "Щоб відповіді не залежали від порядку слів"),
        ],
        "a",
        L("The spread of a dot product of random vectors grows as √d. With huge scores the gradient of softmax is nearly zero, and nothing is learned", "Розкид скалярного добутку випадкових векторів росте як √d. З величезними оцінками градієнт softmax майже нульовий, і нічого не вчиться"),
      ),
      q(
        "causal",
        L("What's the causal mask for in GPT?", "Навіщо в GPT каузальна маска?"),
        [
          L("To hide the filler tokens at the end of short texts", "Щоб приховати токени-заповнювачі в кінці коротких текстів"),
          L("To forbid the model to write offensive words", "Щоб заборонити моделі писати образливі слова"),
          L("To turn off random connections, as dropout does", "Щоб вимикати випадкові зв'язки, як робить dropout"),
          L("So that a word can't peek at the ones after it", "Щоб слово не підглядало в наступні"),
        ],
        "d",
        L("The model learns to predict the next word. If it saw it, it would simply copy the answer. Filler tokens have their own mask", "Модель учиться передбачати наступне слово. Якби вона його бачила, просто списала б відповідь. Для заповнювачів є окрема маска"),
      ),
      q(
        "heads",
        L("A size of 768 and 12 heads. How does the number of weights change compared with one head of the full size?", "Розмір 768 і 12 голів. Як зміниться кількість ваг проти однієї голови повного розміру?"),
        [
          L("Becomes 12 times larger", "Стане у 12 разів більшою"),
          L("Becomes 144 times larger", "Стане у 144 рази більшою"),
          L("Doesn't change", "Не зміниться"),
          L("Becomes 12 times smaller", "Стане у 12 разів меншою"),
        ],
        "c",
        L("Each head works with 64 numbers out of 768. The matrices are the same, the heads only share them", "Кожна голова працює з 64 числами із 768. Матриці ті самі, голови їх лише ділять між собою"),
      ),
      q(
        "order",
        L("What happens without any information about positions?", "Що буде без жодної інформації про позиції?"),
        [
          L("The model processes the words from the last to the first", "Модель оброблятиме слова від останнього до першого"),
          L("For attention, the text is a bag of words", "Для уваги текст — це мішок слів"),
          L("Only the first word of the text gets any attention", "Увагу отримає лише перше слово тексту"),
          L("Nothing, the order can be seen from the token numbers", "Нічого, порядок видно з номерів токенів"),
        ],
        "b",
        L("Shuffle the words, and the answers will only be shuffled in the same way. Because of this, positions are added or the vectors are turned (RoPE)", "Перемішайте слова, і відповіді лише так само перемішаються. Тому додають позиції або повертають вектори (RoPE)"),
      ),
      q(
        "cost",
        L("A text became 10 times longer. How much more work is there in the table of attention weights?", "Текст став у 10 разів довшим. Наскільки більше роботи в таблиці ваг уваги?"),
        [
          L("100 times", "У 100 разів"),
          L("10 times", "У 10 разів"),
          L("20 times", "У 20 разів"),
          L("The same amount, thanks to the parallel work", "Стільки ж, завдяки паралельній роботі"),
        ],
        "a",
        L("Each word is compared with each: n². That's why a long context is expensive, and why so much effort goes into cheaper attention", "Кожне слово порівнюють із кожним: n². Тому довгий контекст дорогий і стільки зусиль іде на дешевшу увагу"),
      ),
    ]),
  ],
};
