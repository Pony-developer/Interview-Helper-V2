import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const EMBED_HEAD = py`import hashlib
import numpy as np

def tokens(text):
    """A rough count for this practice."""
    return len(text.split())
`;

const EMBED_CHECKS = py`
class Api:
    """Behaves like an embedding service: limits, results in any order, sometimes a failure."""
    def __init__(self, fail_on=None):
        self.requests, self.fail_on = [], fail_on
    def __call__(self, texts, model, input_type):
        if self.fail_on and any(self.fail_on in t for t in texts):
            raise ConnectionError("try later")
        assert len(texts) <= 3 and sum(map(tokens, texts)) <= 10, "the request is too large"
        self.requests.append(len(texts))
        shift = {"document": 0, "query": 1}[input_type]
        data = [{"index": i, "embedding": [3.0 * len(t), 4.0 * len(t), float(shift)]} for i, t in enumerate(texts)]
        return data[::-1]

api, cache = Api(), {}
embedder = Embedder(api, "embed-1", cache, max_items=3, max_tokens=10)
texts = ["one two three four", "a lamp", "one two three four five six", "a lamp", "x", "y", "z", "w"]
vectors = embedder.embed(texts, "document")
print(vectors.shape, vectors.dtype, "| requests:", api.requests, "| saved:", len(cache))
print("every vector has the length 1:", bool(np.allclose(np.linalg.norm(vectors, axis=1), 1)), "| the same text, the same vector:", bool((vectors[1] == vectors[3]).all()))

again = embedder.embed(["z", "new", "a lamp"], "document")
print("only the new one was sent:", api.requests, "| the order is kept:", bool((again[2] == vectors[1]).all()))
query = embedder.embed(["a lamp"], "query")
print("a query is another vector:", api.requests, [round(float(x), 2) for x in query[0]], [round(float(x), 2) for x in vectors[1]])
other = Embedder(api, "embed-2", cache, 3, 10)
other.embed(["a lamp"], "document")
print("another model doesn't take old vectors:", api.requests)

broken = Api(fail_on="bad")
cache = {}
embedder = Embedder(broken, "embed-1", cache, 3, 10)
try:
    embedder.embed(["1", "2", "3", "4", "bad"], "document")
except ConnectionError as error:
    print("ConnectionError:", error, "| not lost:", len(cache))
broken.fail_on = None
print(embedder.embed(["1", "2", "3", "4", "bad"], "document").shape, broken.requests)

for wrong in (["fine", "  "], ["word " * 11]):
    try:
        embedder.embed(wrong, "document")
    except ValueError as error:
        print("ValueError:", error)
print("nothing to do:", embedder.embed([], "document").shape[0], broken.requests)
`;

const SEARCH_HEAD = py`import numpy as np

def unit(vectors):
    """Divide every row by its length."""
    vectors = np.atleast_2d(np.asarray(vectors, dtype=np.float32))
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
`;

const SEARCH_CHECKS = py`
index = VectorIndex(2)
index.add(["returns", "delivery", "old-returns", "salaries"], [[2, 0], [0, 5], [3, 0.3], [1, 1]],
          [{"lang": "en"}, {"lang": "uk"}, {"lang": "en"}, {"lang": "en", "secret": True}])
def show(found):
    return [(id, round(score, 3)) for id, score in found]
print(show(index.search([10, 0], 3)))
print("a filter:", show(index.search([10, 0], 3, where=lambda meta: not meta.get("secret"))), show(index.search([1, 0], 3, where=lambda meta: meta["lang"] == "de")))
print("only similar enough:", show(index.search([1, 0], 3, minimum=0.9)))
index.add(["delivery"], [[1, 0]], [{"lang": "uk"}])
print("replaced, and equal scores go by id:", show(index.search([1, 0], 2)), len(index))
print("deleted:", index.delete("returns"), index.delete("returns"), show(index.search([1, 0], 2)), len(index))
try:
    index.add(["x"], [[1, 2, 3]], [{}])
except ValueError as error:
    print("ValueError:", error)
print("an empty one:", VectorIndex(2).search([1, 0], 3))

rng = np.random.default_rng(3)
strength = 0.97 ** np.arange(256)   # the first numbers matter the most, as in Matryoshka embeddings
centers = rng.normal(size=(100, 256)) * strength
docs = centers[rng.integers(0, 100, 4000)] + 0.6 * rng.normal(size=(4000, 256)) * strength
queries = docs[:50] + 0.4 * rng.normal(size=(50, 256)) * strength
def top(docs, queries):
    index = VectorIndex(docs.shape[1])
    index.add([f"{i:04}" for i in range(len(docs))], docs, [{}] * len(docs))
    return [{id for id, _ in index.search(query, 10)} for query in queries]
full = top(docs, queries)
exact = [set(f"{i:04}" for i in np.argsort(-(unit(docs) @ unit(q)[0]))[:10]) for q in queries]
print("the same as a full sort:", full == exact)
for dims in (128, 64, 16):
    short = top(shorten(docs, dims), shorten(queries, dims))
    print(f"{dims:>3} of 256 numbers: {np.mean([len(a & b) for a, b in zip(full, short)]) / 10:.0%} of the same results")
`;

export const embeddingsModule: ModuleDef = {
  slug: "embeddings-and-search",
  title: L("Embeddings and search by meaning", "Ембединги та пошук за змістом"),
  slides: [
    lecture("embedding-models", L("Embedding models", "Моделі ембедингів")),
    pyPractice({
      slug: "embed-documents",
      title: L("Practice: Embedding without waste", "Практика: Ембединги без марнотратства"),
      starter: py`${EMBED_HEAD}
class Embedder:
    def __init__(self, api, model, cache, max_items, max_tokens):
        self.api, self.model, self.cache = api, model, cache
        self.max_items, self.max_tokens = max_items, max_tokens

    def batches(self, texts):
        """Divide the texts into requests: as many in a row as the limits allow."""
        # TODO
        return [texts]

    def embed(self, texts, input_type):
        """A matrix with a unit vector for each text, in the same order."""
        # TODO
        return np.ones((max(len(texts), 1), 3))

# ---- Checks: don't change the code below ----${EMBED_CHECKS}`,
      solution: py`${EMBED_HEAD}
class Embedder:
    def __init__(self, api, model, cache, max_items, max_tokens):
        self.api, self.model, self.cache = api, model, cache
        self.max_items, self.max_tokens = max_items, max_tokens

    def key(self, text, input_type):
        return hashlib.sha256("\0".join([self.model, input_type, text]).encode()).hexdigest()

    def batches(self, texts):
        """Divide the texts into requests: as many in a row as the limits allow."""
        batch, size = [], 0
        for text in texts:
            n = tokens(text)
            if batch and (len(batch) == self.max_items or size + n > self.max_tokens):
                yield batch
                batch, size = [], 0
            batch.append(text)
            size += n
        if batch:
            yield batch

    def embed(self, texts, input_type):
        """A matrix with a unit vector for each text, in the same order."""
        for i, text in enumerate(texts):
            if not text.strip():
                raise ValueError(f"text {i} is empty")
            if tokens(text) > self.max_tokens:
                raise ValueError(f"text {i} is too long: {tokens(text)} tokens")
        new = [text for text in dict.fromkeys(texts) if self.key(text, input_type) not in self.cache]
        for batch in self.batches(new):
            for item in self.api(batch, model=self.model, input_type=input_type):
                vector = np.array(item["embedding"], dtype=np.float32)
                self.cache[self.key(batch[item["index"]], input_type)] = vector / np.linalg.norm(vector)
        return np.array([self.cache[self.key(text, input_type)] for text in texts], dtype=np.float32)

# ---- Checks: don't change the code below ----${EMBED_CHECKS}`,
      expectedOutput: "(8, 3) float32 | requests: [2, 3, 2] | saved: 7\nevery vector has the length 1: True | the same text, the same vector: True\nonly the new one was sent: [2, 3, 2, 1] | the order is kept: True\na query is another vector: [2, 3, 2, 1, 1] [0.6, 0.8, 0.03] [0.6, 0.8, 0.0]\nanother model doesn't take old vectors: [2, 3, 2, 1, 1, 1]\nConnectionError: try later | not lost: 3\n(5, 3) [3, 2]\nValueError: text 1 is empty\nValueError: text 0 is too long: 11 tokens\nnothing to do: 0 [3, 2]\n",
    }),
    lecture("search-by-meaning", L("Search by meaning and its limits", "Пошук за змістом і його межі")),
    pyPractice({
      slug: "exact-search",
      title: L("Practice: An exact vector index", "Практика: Точний векторний індекс"),
      starter: py`${SEARCH_HEAD}
def shorten(vectors, dims):
    """Leave the first dims numbers of each vector and make the length 1 again."""
    # TODO
    return np.asarray(vectors)

class VectorIndex:
    def __init__(self, dims):
        self.dims = dims
        # TODO

    def __len__(self):
        # TODO
        return 0

    def add(self, ids, vectors, metas):
        """Add records; one with a known id replaces the old one."""
        # TODO

    def delete(self, id):
        """Returns True if there was such a record."""
        # TODO
        return False

    def search(self, query, k, where=None, minimum=-1.0):
        """At most k pairs (id, cosine), the best first."""
        # TODO
        return []

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      solution: py`${SEARCH_HEAD}
def shorten(vectors, dims):
    """Leave the first dims numbers of each vector and make the length 1 again."""
    return unit(np.asarray(vectors)[:, :dims])

class VectorIndex:
    def __init__(self, dims):
        self.dims = dims
        self.ids, self.metas = [], []
        self.matrix = np.empty((0, dims), dtype=np.float32)

    def __len__(self):
        return len(self.ids)

    def add(self, ids, vectors, metas):
        """Add records; one with a known id replaces the old one."""
        vectors = unit(vectors)
        if vectors.shape[1] != self.dims:
            raise ValueError(f"expected {self.dims} numbers, got {vectors.shape[1]}")
        known = set(self.ids)
        for id in ids:
            if id in known:
                self.delete(id)
        self.ids += ids
        self.metas += metas
        self.matrix = np.vstack([self.matrix, vectors])

    def delete(self, id):
        """Returns True if there was such a record."""
        if id not in self.ids:
            return False
        i = self.ids.index(id)
        del self.ids[i], self.metas[i]
        self.matrix = np.delete(self.matrix, i, axis=0)
        return True

    def search(self, query, k, where=None, minimum=-1.0):
        """At most k pairs (id, cosine), the best first."""
        scores = self.matrix @ unit(query)[0]
        allowed = [i for i, meta in enumerate(self.metas) if (where is None or where(meta)) and scores[i] >= minimum]
        best = sorted(allowed, key=lambda i: (-scores[i], self.ids[i]))[:k]
        return [(self.ids[i], float(scores[i])) for i in best]

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      expectedOutput: "[('returns', 1.0), ('old-returns', 0.995), ('salaries', 0.707)]\na filter: [('returns', 1.0), ('old-returns', 0.995), ('delivery', 0.0)] []\nonly similar enough: [('returns', 1.0), ('old-returns', 0.995)]\nreplaced, and equal scores go by id: [('delivery', 1.0), ('returns', 1.0)] 4\ndeleted: True False [('delivery', 1.0), ('old-returns', 0.995)] 3\nValueError: expected 2 numbers, got 3\nan empty one: []\nthe same as a full sort: True\n128 of 256 numbers: 100% of the same results\n 64 of 256 numbers: 99% of the same results\n 16 of 256 numbers: 63% of the same results\n",
    }),
    quiz("embeddings-quiz", L("Quiz: Embeddings and search by meaning", "Квіз: Ембединги та пошук за змістом"), [
      q(
        "emb-change-model",
        L("You've decided to change the embedding model. What has to be done with the index?", "Ви вирішили змінити модель ембедингів. Що треба зробити з індексом?"),
        [
          L("Nothing, if the new vectors have the same number of dimensions", "Нічого, якщо в нових векторів стільки ж вимірів"),
          L("Recompute the vectors only for new documents", "Обчислювати вектори новою моделлю лише для нових документів"),
          L("Normalize the old vectors once more", "Ще раз нормалізувати старі вектори"),
          L("Recompute the vectors of all the chunks", "Обчислити заново вектори всіх фрагментів"),
        ],
        "d",
        L("Each model has its own space: the third number of one means something quite different in another. A mix gives random results without any error.", "Кожна модель має власний простір: третє число однієї означає зовсім інше в іншій. Суміш дає випадкові результати без жодної помилки."),
      ),
      q(
        "emb-query-type",
        L("Why do many models ask you to state whether a text is a query or a document?", "Чому багато моделей просять указати, чи це запит, чи документ?"),
        [
          L("A question and its answer look different, and the model brings them together", "Питання й відповідь мають різний вигляд, і модель зводить їх докупи"),
          L("Queries are billed at a different rate from that for the documents", "Запити оплачуються за іншим тарифом, ніж документи"),
          L("Documents have to be stored on the provider's side for thirty days, unlike the queries", "Документи, на відміну від запитів, мають зберігатися на боці провайдера тридцять днів"),
          L("The vector of a query is always shorter than the vector of a document", "Вектор запиту завжди коротший за вектор документа"),
        ],
        "a",
        L("“How do I get my money back?” is unlike the paragraph about refunds. The model was trained on pairs of both roles, so tell it the role.", "«Як повернути гроші?» не схоже на абзац про повернення. Модель навчали на парах обох ролей, тож називайте роль."),
      ),
      q(
        "emb-metrics",
        L("All the vectors have the length 1. Which measure of similarity gives the best order of results?", "Усі вектори мають довжину 1. Яка міра схожості дасть найкращий порядок результатів?"),
        [
          L("The cosine", "Косинус"),
          L("The Euclidean distance between their ends", "Евклідова відстань між їхніми кінцями"),
          L("They all give the same order", "Усі дають однаковий порядок"),
          L("The dot product", "Скалярний добуток"),
        ],
        "c",
        L("With unit vectors the cosine equals the dot product, and the square of the distance is 2 − 2 · cosine. The dot product is just the fastest to compute.", "Для одиничних векторів косинус дорівнює скалярному добутку, а квадрат відстані — 2 − 2 · косинус. Просто скалярний добуток найшвидше обчислити."),
      ),
      q(
        "emb-weak",
        L("Which questions is search by embeddings weak at? Choose all that apply.", "Із якими питаннями пошук за ембедингами справляється погано? Виберіть усі правильні варіанти."),
        [
          L("“How do I get my money back?”, if the document says “refund”", "«Як забрати гроші назад?», якщо в документі «повернення коштів»"),
          L("“Error E-4071”", "«Помилка E-4071»"),
          L("“Lamps without a dimmer”", "«Лампи без димера»"),
          L("A question in English to documents in Ukrainian", "Питання англійською до документів українською"),
        ],
        ["b", "c"],
        L("Codes have no “meaning”, and a negation hardly changes a vector. Synonyms and, with a multilingual model, other languages are its strength.", "Коди не мають «змісту», а заперечення майже не змінює вектора. Синоніми та, з багатомовною моделлю, інші мови — навпаки, його сила."),
      ),
      q(
        "emb-threshold",
        L("The best chunk has a cosine of 0.62. Does that mean it's relevant?", "Найкращий фрагмент має косинус 0,62. Чи означає це, що він доречний?"),
        [
          L("Yes, everything above 0.5 is relevant", "Так, усе понад 0,5 доречне"),
          L("It's unknown: the scale depends on the model and the texts", "Невідомо: шкала залежить від моделі й текстів"),
          L("No, relevant ones always have at least 0.8", "Ні, доречні завжди мають щонайменше 0,8"),
          L("Yes, because it's the best one of all the chunks in the whole index", "Так, бо він найкращий з усіх фрагментів у цілому індексі"),
        ],
        "b",
        L("One model gives 0.6 to unrelated texts and another to the same thought in other words. Choose a threshold on your own marked-up questions.", "Одна модель дає 0,6 непов'язаним текстам, інша — тій самій думці іншими словами. Поріг обирайте на власних розмічених питаннях."),
      ),
      q(
        "emb-exact",
        L("There are 20,000 chunks. Which index is needed?", "Є 20 000 фрагментів. Який індекс потрібен?"),
        [
          L("A distributed cluster of a vector database", "Розподілений кластер векторної бази"),
          L("HNSW, since comparing with everything takes minutes", "HNSW, бо порівняння з усіма фрагментами триває хвилини"),
          L("One index for every hundred of the chunks", "По індексу на кожну сотню фрагментів"),
          L("None: comparing with all of them takes milliseconds", "Ніякий: порівняння з усіма триває мілісекунди"),
        ],
        "d",
        L("One multiplication of a matrix by a vector, and the result is exact. Approximate indexes begin to pay off at hundreds of thousands.", "Одне множення матриці на вектор, і результат точний. Наближені індекси починають окупатися на сотнях тисяч."),
      ),
    ]),
  ],
};
