import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CACHE_HEAD = py`import numpy as np

def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)
`;

const CACHE_CHECKS = py`
def attempt(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return np.array([])

rng = np.random.default_rng(5)
d, heads = 12, 3
weights = {name: rng.normal(size=(d, d)) / d**0.5 for name in "qkvo"}
text = rng.normal(size=(7, d))

parts = attempt(split, np.arange(24).reshape(2, 12), 3)
print("split:", parts.shape, parts[1].tolist() if parts.ndim == 3 else None)
full = attempt(attention, text, weights, heads)
print("attention:", full.shape, np.round(full[:2, :4], 3).tolist() if full.size else None)
changed = text.copy()
changed[4:] += 10
other = attempt(attention, changed, weights, heads)
print("the future isn't visible:", full.size > 0 and np.allclose(full[:4], other[:4]), "| but the past is:", full.size > 0 and not np.allclose(full[4:], other[4:]))

def in_parts(sizes):
    cache, outputs, start = Cache(), [], 0
    for size in sizes:
        outputs.append(step(text[start:start + size], weights, heads, cache))
        start += size
    return np.concatenate(outputs), cache

for sizes in ([1] * 7, [4, 1, 1, 1], [3, 4], [7]):
    result = attempt(in_parts, sizes)
    good = isinstance(result, tuple) and result[0].shape == full.shape and np.allclose(result[0], full)
    print(f"{sizes}:", "the same" if good else "different", "| the cache:", np.shape(result[1].k) if isinstance(result, tuple) else None)
print("the cache of a model:", [f"{cache_bytes(layers, kv, 128, tokens, bits) / 2**30:g} GB" for layers, kv, tokens, bits in ((32, 8, 8192, 16), (32, 32, 8192, 16), (80, 8, 131_072, 8))])
`;

const BEAM_HEAD = py`import math

END = "."
`;

const BEAM_CHECKS = py`
TABLE = {
    (): {"a": 0.5, "the": 0.4, "my": 0.1},
    ("a",): {"cat": 0.35, "dog": 0.33, "bird": 0.32}, ("the",): {"cat": 0.9, "dog": 0.1}, ("my",): {"cat": 1.0},
    ("a", "cat"): {END: 0.6, "sleeps": 0.4}, ("a", "dog"): {END: 1.0}, ("a", "bird"): {END: 1.0},
    ("the", "cat"): {"sleeps": 0.9, END: 0.1}, ("the", "dog"): {END: 1.0},
}
def model(tokens):
    return TABLE.get(tokens, {END: 1.0, "never": 0.0})

def show(found):
    return [f"{' '.join(tokens)} {score:.3f}" for tokens, score in found]

print("greedy:", show([greedy(model, 10)]), show([greedy(model, 1)]))
print("beam 1:", show(beam(model, 1, 10)))
print("beam 2:", show(beam(model, 2, 10)))
print("beam 3:", show(beam(model, 3, 10)))
print("with a limit:", show(beam(model, 2, 2)))
short = lambda tokens: {(): {END: 0.3, "yes": 0.7}, ("yes",): {"it": 0.6, "that": 0.4}, ("yes", "it"): {"is": 0.65, "was": 0.35}}.get(tokens, {END: 1.0})
for penalty in (0.0, 1.0):
    print(f"penalty {penalty}:", show(beam(short, 3, 10, penalty)))
for p in (0.5, 0.8, 0.9, 1.0):
    print(f"top-p {p}:", {token: round(value, 3) for token, value in nucleus({"dog": 0.3, "cat": 0.5, "bird": 0.1, "ant": 0.1}, p).items()})
`;

export const dlQuestionsModule: ModuleDef = {
  slug: "dl-questions",
  title: L("Networks and transformers", "Мережі та трансформери"),
  slides: [
    lecture("dl-answers", L("What's asked about networks", "Що питають про мережі")),
    pyPractice({
      slug: "attention-with-a-cache",
      title: L("Practice: Attention with a KV cache", "Практика: Увага з KV-кешем"),
      starter: py`${CACHE_HEAD}
def split(x, heads):
    # TODO
    return x

def attention(x, weights, heads):
    # TODO
    return np.zeros_like(x)

class Cache:
    def __init__(self):
        self.k = self.v = None

def step(x, weights, heads, cache):
    # TODO
    return np.zeros_like(x)

def cache_bytes(layers, kv_heads, head_dim, tokens, bits):
    # TODO
    return 0

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      solution: py`${CACHE_HEAD}
def split(x, heads):
    tokens, d = x.shape
    return x.reshape(tokens, heads, d // heads).transpose(1, 0, 2)

def attend(q, k, v, weights):
    new, total = q.shape[1], k.shape[1]
    scores = q @ k.transpose(0, 2, 1) / q.shape[-1] ** 0.5            # (heads, new, total)
    # The new token number i stands at the place total - new + i and sees everything up to itself
    visible = np.tril(np.ones((new, total), dtype=bool), total - new)
    scores = np.where(visible, scores, -np.inf)
    out = softmax(scores) @ v                                         # (heads, new, d // heads)
    return out.transpose(1, 0, 2).reshape(new, -1) @ weights["o"]

def attention(x, weights, heads):
    return attend(*(split(x @ weights[name], heads) for name in "qkv"), weights)

class Cache:
    def __init__(self):
        self.k = self.v = None

def step(x, weights, heads, cache):
    q, k, v = (split(x @ weights[name], heads) for name in "qkv")
    if cache.k is not None:
        k, v = np.concatenate([cache.k, k], axis=1), np.concatenate([cache.v, v], axis=1)
    cache.k, cache.v = k, v
    return attend(q, k, v, weights)

def cache_bytes(layers, kv_heads, head_dim, tokens, bits):
    return 2 * layers * kv_heads * head_dim * tokens * bits // 8

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      expectedOutput: "split: (3, 2, 4) [[4, 5, 6, 7], [16, 17, 18, 19]]\nattention: (7, 12) [[-2.215, 0.799, 2.105, -1.28], [-0.852, -0.668, 0.743, -0.118]]\nthe future isn't visible: True | but the past is: True\n[1, 1, 1, 1, 1, 1, 1]: the same | the cache: (3, 7, 4)\n[4, 1, 1, 1]: the same | the cache: (3, 7, 4)\n[3, 4]: the same | the cache: (3, 7, 4)\n[7]: the same | the cache: (3, 7, 4)\nthe cache of a model: ['1 GB', '4 GB', '20 GB']\n",
    }),
    lecture("count-on-paper", L("Counting on paper", "Рахуємо на папері")),
    pyPractice({
      slug: "beam-search",
      title: L("Practice: Beam search", "Практика: Променевий пошук"),
      starter: py`${BEAM_HEAD}
def greedy(model, limit):
    # TODO
    return (), 0.0

def beam(model, width, limit, penalty=0.0):
    # TODO
    return []

def nucleus(probabilities, p):
    # TODO
    return probabilities

# ---- Checks: don't change the code below ----${BEAM_CHECKS}`,
      solution: py`${BEAM_HEAD}
def greedy(model, limit):
    tokens, score = (), 0.0
    while len(tokens) < limit and tokens[-1:] != (END,):
        token, p = min(model(tokens).items(), key=lambda pair: (-pair[1], pair[0]))
        tokens, score = tokens + (token,), score + math.log(p)
    return tokens, score

def beam(model, width, limit, penalty=0.0):
    live, finished = [((), 0.0)], []
    for _ in range(limit):
        if not live:
            break
        # A finished variant takes up a place, so there's less room for the live ones
        options = [
            (tokens + (token,), score + math.log(p))
            for tokens, score in live for token, p in model(tokens).items() if p > 0
        ]
        options.sort(key=lambda pair: (-pair[1], pair[0]))
        best = options[:width - len(finished)]
        finished += [pair for pair in best if pair[0][-1] == END]
        live = [pair for pair in best if pair[0][-1] != END]
    scored = [(tokens, score / len(tokens) ** penalty) for tokens, score in finished + live]
    return sorted(scored, key=lambda pair: (-pair[1], pair[0]))

def nucleus(probabilities, p):
    chosen, total = {}, 0.0
    for token, value in sorted(probabilities.items(), key=lambda pair: (-pair[1], pair[0])):
        if total >= p - 1e-9:
            break
        chosen[token] = value
        total += value
    return {token: value / total for token, value in chosen.items()}

# ---- Checks: don't change the code below ----${BEAM_CHECKS}`,
      expectedOutput: "greedy: ['a cat . -2.254'] ['a -0.693']\nbeam 1: ['a cat . -2.254']\nbeam 2: ['the cat sleeps . -1.127', 'a cat . -2.254']\nbeam 3: ['the cat sleeps . -1.127', 'a dog . -1.802', 'a cat . -2.254']\nwith a limit: ['the cat -1.022', 'a cat -1.743']\npenalty 0.0: ['. -1.204', 'yes that . -1.273', 'yes it is . -1.298']\npenalty 1.0: ['yes it is . -0.325', 'yes that . -0.424', '. -1.204']\ntop-p 0.5: {'cat': 1.0}\ntop-p 0.8: {'cat': 0.625, 'dog': 0.375}\ntop-p 0.9: {'cat': 0.556, 'dog': 0.333, 'ant': 0.111}\ntop-p 1.0: {'cat': 0.5, 'dog': 0.3, 'ant': 0.1, 'bird': 0.1}\n",
    }),
    quiz("dl-questions-quiz", L("Quiz: Networks and transformers", "Квіз: Мережі та трансформери"), [
      q(
        "dlq-memory",
        L("Roughly how much memory do the weights of a model with 30 billion parameters take in 4 bits?", "Скільки приблизно пам'яті займають ваги моделі з 30 мільярдами параметрів у 4 бітах?"),
        [
          L("15 GB", "15 ГБ"),
          L("30 GB", "30 ГБ"),
          L("60 GB", "60 ГБ"),
          L("120 GB", "120 ГБ"),
        ],
        "a",
        L("4 bits is half a byte, so there are half as many gigabytes as billions of parameters. The cache is separate.", "4 біти — пів байта, тож гігабайтів удвічі менше, ніж мільярдів параметрів. Кеш рахують окремо."),
      ),
      q(
        "dlq-first",
        L("A prompt became ten times longer, and the answers stayed the same length. What will users notice the most?", "Промпт став удесятеро довшим, а відповіді лишилися такими самими завдовжки. Що користувачі помітять найбільше?"),
        [
          L("The words will appear ten times more slowly", "Слова з'являтимуться вдесятеро повільніше"),
          L("The answers will be cut off in the middle", "Відповіді обриватимуться посередині"),
          L("They'll wait longer for the first word", "Довше чекатимуть на перше слово"),
          L("Nothing, as the cache hides the whole difference", "Нічого, бо кеш приховує всю різницю"),
        ],
        "c",
        L("The whole prompt has to be processed before the first token. A cache of the beginning of the prompt helps if it repeats.", "До першого токена треба обробити весь промпт. Якщо його початок повторюється, допоможе кеш префікса."),
      ),
      q(
        "dlq-order",
        L("What would happen if position codes were removed from a transformer encoder?", "Що станеться, якщо прибрати з енкодера трансформера позиційні коди?"),
        [
          L("It'd be able to process only one word at a time", "Він зможе обробляти лише по одному слову за раз"),
          L("“The dog bit a man” and “A man bit the dog” would look the same to it", "«Собака вкусив чоловіка» і «Чоловіка вкусив собака» стануть для нього однаковими"),
          L("It'd begin to see future words, and the training would lose all sense", "Він почне бачити майбутні слова речення, і навчання через це втратить будь-який сенс"),
          L("Nothing would change, since the order is stored in the weights", "Нічого не зміниться, бо порядок слів зберігається у вагах"),
        ],
        "b",
        L("Attention works with a set. The order has to be given to it separately.", "Увага працює з множиною. Порядок їй треба передати окремо."),
      ),
      q(
        "dlq-nan",
        L("The loss became `nan` at step 300. What's the most reasonable first step?", "На кроці 300 втрата стала `nan`. Який перший крок найрозумніший?"),
        [
          L("Add layers, so that the network would cope with the task", "Додати шарів, щоб мережа впоралася із завданням"),
          L("Continue, because the loss will return to normal by itself", "Продовжити, бо втрата сама повернеться до норми"),
          L("Replace the optimizer, the data and the architecture at once", "Замінити одночасно оптимізатор, дані й архітектуру мережі"),
          L("Look at that batch and the gradients, and lower the rate", "Глянути на той пакет і градієнти, зменшити швидкість"),
        ],
        "d",
        L("After `nan` the weights are already spoiled. Change one thing at a time, otherwise you won't learn the reason.", "Після `nan` ваги вже зіпсовані. Змінюйте по одному, інакше причини не дізнаєтеся."),
      ),
      q(
        "dlq-users",
        L("The weights fit on the card, but with ten long conversations the memory runs out. Why?", "Ваги вміщуються на карту, але з десятьма довгими розмовами пам'ять закінчується. Чому?"),
        [
          L("A copy of the weights is loaded for each conversation", "Для кожної розмови завантажується копія ваг"),
          L("Each conversation has its own KV cache, growing with its length", "Кожна розмова має власний KV-кеш, що росте з її довжиною"),
          L("The card gradually fills up with the texts of the old answers", "Карта поступово заповнюється текстами старих відповідей"),
          L("The gradients of all the conversations are stored until the end", "Градієнти всіх розмов зберігаються на карті до самого кінця"),
        ],
        "b",
        L("The weights are common, and the cache isn't. When a model only answers, there are no gradients.", "Ваги спільні, а кеш ні. Коли модель лише відповідає, градієнтів немає."),
      ),
      q(
        "dlq-lora",
        L("What's true about LoRA? Choose all that apply.", "Що правда про LoRA? Виберіть усі правильні варіанти."),
        [
          L("It makes the model's context several times longer", "Вона в кілька разів подовжує контекст моделі"),
          L("The original weights stay frozen", "Початкові ваги лишаються замороженими"),
          L("It stores all the weights in 4 bits instead of 16", "Вона зберігає всі ваги в 4 бітах замість 16"),
          L("Several adapters can share one base", "Кілька адаптерів можуть мати спільну основу"),
        ],
        ["b", "d"],
        L("LoRA adds small trainable matrices. Storing the base in 4 bits is quantization; together they're called QLoRA.", "LoRA додає малі матриці, які навчають. Зберігання основи в 4 бітах — це квантування; разом їх називають QLoRA."),
      ),
    ]),
  ],
};
