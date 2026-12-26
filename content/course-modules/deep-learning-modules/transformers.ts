import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BPE_CHECKS = py`
merges = train("low low low lower lowest", 4)
print([(show(token, merges), number) for token, number in zip(merges.values(), merges.values())])
print("ties go to the smaller pair:", list(train("abcd", 1)))
print("no pairs left:", train("aa", 5))

text = ("the model reads the text and the model writes the text. a token is a part of a word, and a long word has "
        "several tokens. the more often a part is met, the sooner it becomes a token. ") * 3
merges = train(text, 60)
ids = encode(text, merges)
print("bytes:", len(text.encode()), "| tokens:", len(ids), "| merges:", len(merges))
for word in (" the model", " tokens", " zebra"):
    print(word, "->", [show(i, merges) for i in encode(word, merges)])
samples = (text, "", "a", "Нейромережа 🙂", "completely new words")
print("any text comes back:", all(decode(encode(sample, merges), merges) == sample for sample in samples))
print("the same length, another price:", len(encode("the text", merges)), len(encode("той текст"[:8], merges)))
print("half of a letter:", decode(encode("ї", merges)[:1], merges))
`;

const GPT_CHECKS = py`
model = make(vocab=50, context=32, size=16, heads=4, layers=3, rng=np.random.default_rng(0))
ids = [3, 14, 15, 9, 26, 5]
logits, cache = forward(model, ids)
print("logits:", logits.shape, "| cache:", len(cache), cache[0][0].shape)

other = forward(model, ids[:4] + [40, 41])[0]
print("the future doesn't change the past:", np.allclose(other[:4], logits[:4]), "| but changes itself:", not np.allclose(other[4:], logits[4:]))
swapped = forward(model, [14, 3, 15, 9, 26, 5])[0]
print("the order matters:", not np.allclose(swapped[-1], logits[-1]))

first, cache = forward(model, ids[:4])
second, cache = forward(model, ids[4:5], cache)
third, cache = forward(model, ids[5:], cache)
print("piece by piece gives the same:", np.allclose(np.concatenate([first, second, third]), logits), cache[2][1].shape)

slow, slow_work = generate(model, ids, 20, use_cache=False)
fast, fast_work = generate(model, ids, 20, use_cache=True)
print("generated:", len(fast), "| the beginning stays:", fast[:6] == ids, "| the same answer:", slow == fast)
print("tokens processed without a cache:", slow_work, "| with it:", fast_work)

numbers = lambda value: sum(map(numbers, value.values() if isinstance(value, dict) else value)) if isinstance(value, (dict, list)) else np.size(value)
print("parameters of the small one:", count_parameters(50, 32, 16, 3), "| as in the model:", numbers({k: v for k, v in model.items() if k != "heads"}))
print("GPT-2:", f"{count_parameters(50257, 1024, 768, 12):,}")
print("memory of a cache, GB:", [round(cache_gb(8192, 32, heads, 128), 2) for heads in (32, 8)])
`;

export const transformersModule: ModuleDef = {
  slug: "transformers",
  title: L("Transformers", "Трансформери"),
  slides: [
    lecture("transformer-architecture", L("How a transformer is built", "Як улаштований трансформер")),
    pyPractice({
      slug: "mini-gpt",
      title: L("Practice: A small GPT", "Практика: Маленька GPT"),
      starter: py`import numpy as np

def make(vocab, context, size, heads, layers, rng):
    """Random weights. W and b of an MLP layer, gain and shift of a normalization."""
    matrix = lambda a, b: rng.normal(0, 0.3, (a, b))
    norm = lambda: [np.ones(size), np.zeros(size)]
    return {
        "heads": heads, "tokens": matrix(vocab, size), "positions": matrix(context, size), "norm": norm(),
        "blocks": [
            {
                "norm1": norm(), "qkv": [matrix(size, 3 * size), np.zeros(3 * size)], "out": [matrix(size, size), np.zeros(size)],
                "norm2": norm(), "up": [matrix(size, 4 * size), np.zeros(4 * size)], "down": [matrix(4 * size, size), np.zeros(size)],
            }
            for _ in range(layers)
        ],
    }

def linear(x, layer):
    return x @ layer[0] + layer[1]

def normalize(x, layer):
    return (x - x.mean(axis=-1, keepdims=True)) / np.sqrt(x.var(axis=-1, keepdims=True) + 1e-5) * layer[0] + layer[1]

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def relu(z):
    return np.maximum(0, z)

def forward(model, ids, cache=None):
    """ids are the NEW tokens; the previous ones are already in the cache: for each block a pair (K, V) of the shape
    (heads, words, size / heads). Returns logits (new tokens, vocab) and a new cache that includes the new tokens."""
    # TODO
    size, heads = model["tokens"].shape[1], model["heads"]
    empty = np.zeros((heads, len(ids), size // heads))
    return np.zeros((len(ids), len(model["tokens"]))), [(empty, empty) for _ in model["blocks"]]

def generate(model, ids, n, use_cache):
    """Adds n tokens, each time the one with the largest logit. Returns (all tokens, how many tokens went through forward)."""
    # TODO
    return list(ids), 0

def count_parameters(vocab, context, size, layers):
    """All the numbers of make(…). The output uses the table of tokens, so it isn't counted twice."""
    # TODO
    return 0

def cache_gb(words, layers, heads, head_size, bytes_per_number=2):
    """The memory of K and V of all the layers, in GB (1e9 bytes)."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${GPT_CHECKS}`,
      solution: py`import numpy as np

def make(vocab, context, size, heads, layers, rng):
    """Random weights. W and b of an MLP layer, gain and shift of a normalization."""
    matrix = lambda a, b: rng.normal(0, 0.3, (a, b))
    norm = lambda: [np.ones(size), np.zeros(size)]
    return {
        "heads": heads, "tokens": matrix(vocab, size), "positions": matrix(context, size), "norm": norm(),
        "blocks": [
            {
                "norm1": norm(), "qkv": [matrix(size, 3 * size), np.zeros(3 * size)], "out": [matrix(size, size), np.zeros(size)],
                "norm2": norm(), "up": [matrix(size, 4 * size), np.zeros(4 * size)], "down": [matrix(4 * size, size), np.zeros(size)],
            }
            for _ in range(layers)
        ],
    }

def linear(x, layer):
    return x @ layer[0] + layer[1]

def normalize(x, layer):
    return (x - x.mean(axis=-1, keepdims=True)) / np.sqrt(x.var(axis=-1, keepdims=True) + 1e-5) * layer[0] + layer[1]

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def relu(z):
    return np.maximum(0, z)

def forward(model, ids, cache=None):
    """ids are the NEW tokens; the previous ones are already in the cache: for each block a pair (K, V) of the shape
    (heads, words, size / heads). Returns logits (new tokens, vocab) and a new cache that includes the new tokens."""
    heads, new = model["heads"], len(ids)
    seen = cache[0][0].shape[1] if cache else 0
    x = model["tokens"][ids] + model["positions"][seen : seen + new]
    allowed = np.tril(np.ones((new, seen + new), bool), seen)
    split = lambda a: a.reshape(new, heads, -1).swapaxes(0, 1)
    new_cache = []
    for i, block in enumerate(model["blocks"]):
        q, k, v = (split(part) for part in np.split(linear(normalize(x, block["norm1"]), block["qkv"]), 3, axis=1))
        if cache:
            k, v = np.concatenate([cache[i][0], k], axis=1), np.concatenate([cache[i][1], v], axis=1)
        new_cache.append((k, v))
        scores = np.where(allowed, q @ k.swapaxes(1, 2) / np.sqrt(q.shape[-1]), -np.inf)
        x = x + linear((softmax(scores) @ v).swapaxes(0, 1).reshape(new, -1), block["out"])
        x = x + linear(relu(linear(normalize(x, block["norm2"]), block["up"])), block["down"])
    return normalize(x, model["norm"]) @ model["tokens"].T, new_cache

def generate(model, ids, n, use_cache):
    """Adds n tokens, each time the one with the largest logit. Returns (all tokens, how many tokens went through forward)."""
    ids, cache, work, new = list(ids), None, 0, list(ids)
    for _ in range(n):
        logits, new_cache = forward(model, new, cache)
        work += len(new)
        ids.append(int(logits[-1].argmax()))
        cache, new = (new_cache, ids[-1:]) if use_cache else (None, ids)
    return ids, work

def count_parameters(vocab, context, size, layers):
    """All the numbers of make(…). The output uses the table of tokens, so it isn't counted twice."""
    attention = size * 3 * size + 3 * size + size * size + size
    mlp = size * 4 * size + 4 * size + 4 * size * size + size
    return (vocab + context) * size + layers * (attention + mlp + 4 * size) + 2 * size

def cache_gb(words, layers, heads, head_size, bytes_per_number=2):
    """The memory of K and V of all the layers, in GB (1e9 bytes)."""
    return 2 * words * layers * heads * head_size * bytes_per_number / 1e9

# ---- Checks: don't change the code below ----${GPT_CHECKS}`,
      expectedOutput: "logits: (6, 50) | cache: 3 (4, 6, 4)\nthe future doesn't change the past: True | but changes itself: True\nthe order matters: True\npiece by piece gives the same: True (4, 6, 4)\ngenerated: 26 | the beginning stays: True | the same answer: True\ntokens processed without a cache: 310 | with it: 25\nparameters of the small one: 11184 | as in the model: 11184\nGPT-2: 124,439,808\nmemory of a cache, GB: [4.29, 1.07]\n",
    }),
    lecture("tokens-and-generation", L("Tokens and generation", "Токени та генерування")),
    pyPractice({
      slug: "write-bpe",
      title: L("Practice: Write a tokenizer", "Практика: Напишіть токенізатор"),
      starter: py`from collections import Counter

def merge(ids, pair, new):
    """Replaces each pair with the number new, from left to right: merge([1, 1, 1, 2], (1, 1), 9) is [9, 1, 2]."""
    # TODO
    return ids

def train(text, count):
    """Starts from the bytes of the text (numbers 0…255). Up to count times: takes the most frequent pair of neighbours
    (if several are equal, the smallest pair) and replaces it with a new number: 256, 257, …
    Returns {pair: new number} in the order of learning. Stops when there are no pairs left."""
    # TODO
    return {}

def encode(text, merges):
    """Bytes, then all the merges in the order in which they were learned."""
    # TODO
    return list(text.encode())

def token_bytes(token, merges):
    """The bytes of which a token consists."""
    # TODO
    return bytes([min(token, 255)])

def decode(ids, merges):
    """The text. Bytes that don't make up a letter become \ufffd: bytes.decode(errors="replace")."""
    # TODO
    return ""

def show(token, merges):
    return token_bytes(token, merges).decode(errors="replace")

# ---- Checks: don't change the code below ----${BPE_CHECKS}`,
      solution: py`from collections import Counter

def merge(ids, pair, new):
    """Replaces each pair with the number new, from left to right: merge([1, 1, 1, 2], (1, 1), 9) is [9, 1, 2]."""
    result, i = [], 0
    while i < len(ids):
        if tuple(ids[i : i + 2]) == pair:
            result.append(new)
            i += 2
        else:
            result.append(ids[i])
            i += 1
    return result

def train(text, count):
    """Starts from the bytes of the text (numbers 0…255). Up to count times: takes the most frequent pair of neighbours
    (if several are equal, the smallest pair) and replaces it with a new number: 256, 257, …
    Returns {pair: new number} in the order of learning. Stops when there are no pairs left."""
    ids, merges = list(text.encode()), {}
    for new in range(256, 256 + count):
        counts = Counter(zip(ids, ids[1:]))
        if not counts:
            break
        pair = min(counts, key=lambda p: (-counts[p], p))
        merges[pair] = new
        ids = merge(ids, pair, new)
    return merges

def encode(text, merges):
    """Bytes, then all the merges in the order in which they were learned."""
    ids = list(text.encode())
    for pair, new in merges.items():
        ids = merge(ids, pair, new)
    return ids

def token_bytes(token, merges):
    """The bytes of which a token consists."""
    if token < 256:
        return bytes([token])
    left, right = next(pair for pair, new in merges.items() if new == token)
    return token_bytes(left, merges) + token_bytes(right, merges)

def decode(ids, merges):
    """The text. Bytes that don't make up a letter become \ufffd: bytes.decode(errors="replace")."""
    return b"".join(token_bytes(i, merges) for i in ids).decode(errors="replace")

def show(token, merges):
    return token_bytes(token, merges).decode(errors="replace")

# ---- Checks: don't change the code below ----${BPE_CHECKS}`,
      expectedOutput: "[('lo', 256), ('low', 257), (' low', 258), (' lowe', 259)]\nties go to the smaller pair: [(97, 98)]\nno pairs left: {(97, 97): 256}\nbytes: 546 | tokens: 154 | merges: 60\n the model -> [' the m', 'odel']\n tokens -> [' token', 's']\n zebra -> [' ', 'z', 'e', 'b', 'r', 'a']\nany text comes back: True\nthe same length, another price: 4 15\nhalf of a letter: �\n",
    }),
    quiz("transformers-quiz", L("Quiz: Transformers", "Квіз: Трансформери"), [
      q(
        "block",
        L("What does a transformer block consist of?", "З чого складається блок трансформера?"),
        [
          L("A convolution, pooling and a fully connected layer at the end", "Згортка, пулінг і повнозв'язний шар наприкінці"),
          L("An LSTM that reads forward and another one reading backward", "LSTM, що читає вперед, і ще одна, що читає назад"),
          L("An embedding table, a softmax and a cross-entropy loss", "Таблиця ембедингів, softmax і крос-ентропія"),
          L("Attention and an MLP, with normalization and residuals", "Увага та MLP, з нормалізацією й залишками"),
        ],
        "d",
        L("Attention moves information between words, the MLP processes each word separately. Then the same block is repeated dozens of times", "Увага переносить інформацію між словами, MLP обробляє кожне слово окремо. Далі такий самий блок повторюють десятки разів"),
      ),
      q(
        "bert-gpt",
        L("You need to sort letters into 5 topics cheaply and quickly, there's labelled data. What suits best?", "Треба дешево й швидко розкладати листи за 5 темами, розмічені дані є. Що пасує найкраще?"),
        [
          L("A small encoder like BERT, fine-tuned on this data", "Малий енкодер на кшталт BERT, донавчений на цих даних"),
          L("The largest generative model, with all letters in the prompt", "Найбільша генеративна модель з усіма листами в промпті"),
          L("Your own transformer, trained from scratch on the letters", "Власний трансформер, навчений на листах з нуля"),
          L("A model for generating images, as it knows more styles", "Модель для генерування зображень, бо вона знає більше стилів"),
        ],
        "a",
        L("An encoder sees the whole text at once and gives a class in milliseconds. TF-IDF with logistic regression should also be tried first", "Енкодер бачить увесь текст відразу й дає клас за мілісекунди. Спершу варто спробувати й TF-IDF з логістичною регресією"),
      ),
      q(
        "bpe",
        L("How does BPE deal with a word it has never seen?", "Що робить BPE зі словом, якого ніколи не бачив?"),
        [
          L("Replaces it with a special token for unknown words", "Замінює його спеціальним токеном для невідомих слів"),
          L("Adds it to the vocabulary under a new number", "Додає його до словника під новим номером"),
          L("Puts it together out of smaller known parts", "Складає його з менших відомих частин"),
          L("Looks for the nearest word by the number of letters", "Шукає найближче слово за кількістю літер"),
        ],
        "c",
        L("In the worst case out of separate bytes, so any text can be written. But rare words and other languages take more tokens", "У найгіршому разі з окремих байтів, тож записати можна будь-який текст. Але рідкісні слова й інші мови займають більше токенів"),
      ),
      q(
        "kv-cache",
        L("What does a KV cache keep?", "Що зберігає KV-кеш?"),
        [
          L("The answers to the questions that are asked most often", "Відповіді на запитання, які ставлять найчастіше"),
          L("The keys and values of the tokens already processed", "Ключі та значення вже оброблених токенів"),
          L("The weights of the model that didn't fit into the card", "Ваги моделі, які не вмістилися на відеокарту"),
          L("The probabilities of every token for each of the steps", "Імовірності всіх токенів для кожного з кроків"),
        ],
        "b",
        L("Thanks to the causal mask they don't change when new tokens appear. The price is memory that grows with the length of the text", "Завдяки каузальній масці вони не змінюються, коли з'являються нові токени. Ціна — пам'ять, що росте з довжиною тексту"),
      ),
      q(
        "first-token",
        L("Why does the first word of an answer to a long prompt take longer than each of the following ones?", "Чому перше слово відповіді на довгий промпт з'являється довше, ніж кожне наступне?"),
        [
          L("The model thinks up the whole answer before it starts", "Модель вигадує всю відповідь, перш ніж почати"),
          L("The first word is chosen from a much larger vocabulary", "Перше слово обирають зі значно більшого словника"),
          L("The weights are loaded from the disk for each request", "Ваги щоразу завантажуються з диска для кожного запиту"),
          L("First the whole prompt has to be processed", "Спершу треба обробити весь промпт"),
        ],
        "d",
        L("Then each step processes one new token, the rest is in the cache. That's why services can keep the cache of a common beginning (prompt caching)", "Далі кожен крок обробляє один новий токен, решта в кеші. Тому сервіси вміють зберігати кеш спільного початку (prompt caching)"),
      ),
      q(
        "letters",
        L("Why does a language model often count the letters in a word wrong?", "Чому мовна модель часто помиляється, рахуючи літери в слові?"),
        [
          L("It sees numbers of tokens, not letters", "Вона бачить номери токенів, а не літери"),
          L("It was trained only on short words of up to five letters", "Її навчали лише на коротких словах до п'яти літер"),
          L("The attention mask hides every other letter from it", "Маска уваги ховає від неї кожну другу літеру"),
          L("Numbers are forbidden in the output of language models", "Числа заборонені у виході мовних моделей"),
        ],
        "a",
        L("For the model a word is one or two numbers, and what letters they consist of it can only remember from texts. It's better to give such tasks to code", "Для моделі слово — це одне-два числа, а з яких вони літер, вона може лише пам'ятати з текстів. Такі задачі краще віддавати коду"),
      ),
    ]),
  ],
};
