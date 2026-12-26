import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BM25_HEAD = py`import math
import re
from collections import Counter, defaultdict

STOP = {"the", "a", "is", "of", "to", "in", "and", "for", "it", "with", "how"}

def terms(text):
    """Words without endings: "Lamps," -> "lamp". Codes such as E-4071 stay whole."""
    found = re.findall(r"[a-z]+-\d+|\w+", text.lower())
    return [re.sub(r"(?<=\w{3})(ing|ed|es|s)$", "", word) for word in found if word not in STOP]
`;

const BM25_CHECKS = py`
DOCS = {
    "returns": "Returns of lamps. A lamp is returned within 14 days, and the money for the returned lamp comes back.",
    "error": "Error E-4071: the lamp isn't connected to the network.",
    "short": "Lamp care.",
    "long": "Lamp care. " + "Wipe the shade with a dry cloth and avoid water near the switch. " * 4,
    "delivery": "The courier brings the order within 3 days.",
}
bm25 = BM25()
for id, text in DOCS.items():
    bm25.add(id, text)

def show(query, **options):
    print(f"{query!r}:", [(id, round(score, 2)) for id, score in bm25.search(query, **options)])
print("rare words weigh more:", {t: round(bm25.idf(t), 2) for t in ("lamp", "return", "e-4071", "sofa")})
show("e-4071")
show("returning lamps")
show("lamp care")
show("the sofa")
show("lamp", k=2)
print("why:", {t: round(s, 2) for t, s in bm25.explain("lamp returns, sofa", "returns").items()})

one = BM25()
for n in (1, 2, 5, 50):
    one.add(str(n), "lamp " * n + "x " * (50 - n))
print("50 repeats aren't 50 times better:", [round(s, 2) for _, s in one.search("lamp")])
flat = BM25(b=0)
for id in ("short", "long"):
    flat.add(id, DOCS[id])
print("without a penalty for length:", len({round(s, 6) for _, s in flat.search("lamp care")}) == 1)

bm25.add("error", "Error E-5000.")
print("replaced:", bm25.search("e-4071"), [id for id, _ in bm25.search("error e-5000")], len(bm25.lengths))
bm25.remove("short")
print("removed:", [id for id, _ in bm25.search("lamp care")], round(bm25.idf("lamp"), 2), "| nothing at all:", BM25().search("lamp"))
`;

const FUSE_HEAD = py`from collections import defaultdict
`;

const FUSE_CHECKS = py`
words = ["error", "returns", "care"]
meaning = ["returns", "money", "error", "delivery"]
print([(id, round(s, 4)) for id, s in rrf([words, meaning])])
print("the words matter three times more:", [id for id, _ in rrf([words, meaning], weights=[3, 1])])
print("a small k trusts the first places:", [id for id, _ in rrf([["a", "b"], ["c", "b"]], k=0)], [id for id, _ in rrf([["a", "b"], ["c", "b"]])])
print("one list is empty:", [id for id, _ in rrf([[], meaning])], rrf([[], []]))

print(scaled({"a": 12.0, "b": 3.0, "c": 7.5}), scaled({"a": 0.7, "b": 0.7}), scaled({}))
print([(id, round(s, 2)) for id, s in blend({"a": 12.0, "b": 3.0, "c": 7.5}, {"b": 0.81, "c": 0.8, "d": 0.6}, alpha=0.5)])
print("one outlier:", [(id, round(s, 2)) for id, s in blend({"a": 95.0, "b": 6.0, "c": 5.0}, {"b": 0.8, "c": 0.7, "a": 0.6}, alpha=0.5)])
print("different documents:", per_document(["rules#1", "rules#2", "faq#0", "rules#3", "faq#1", "price#4"], 1), per_document(["rules#1", "rules#2", "faq#0", "rules#3"], 2))

# question: (the needed chunk, the results of search by words, the results of search by meaning)
TESTS = {
    "get my money back": ("returns", ["care", "delivery"], ["returns", "money", "care"]),
    "E-4071": ("error-4071", ["error-4071"], ["error-5000", "error-3000", "care", "error-4071"]),
    "Aurora bulbs": ("bulbs-aurora", ["bulbs-aurora", "aurora"], ["bulbs-luna", "bulbs-aurora", "bulbs-sol"]),
    "lamp flickers": ("contacts", ["lamp", "flicker", "contacts"], ["voltage", "contacts", "dimmer"]),
    "is it covered": ("warranty", [], ["warranty", "returns"]),
    "gift card": ("cards", ["cards", "card-bank"], ["presents", "wrapping", "cards"]),
}
for k in (1, 2):
    results = {"words": [w for _, w, _ in TESTS.values()], "meaning": [m for _, _, m in TESTS.values()], "both": [[id for id, _ in rrf([w, m])] for _, w, m in TESTS.values()]}
    print(f"found in the first {k}:", {name: sum(right in found[:k] for (right, _, _), found in zip(TESTS.values(), lists)) for name, lists in results.items()}, "of", len(TESTS))
`;

export const hybridModule: ModuleDef = {
  slug: "keywords-and-hybrid",
  title: L("Search by words and hybrid search", "Пошук за словами та гібридний пошук"),
  slides: [
    lecture("keyword-search", L("Search by words", "Пошук за словами")),
    pyPractice({
      slug: "bm25-search",
      title: L("Practice: BM25", "Практика: BM25"),
      starter: py`${BM25_HEAD}
class BM25:
    def __init__(self, k1=1.5, b=0.75):
        self.k1, self.b = k1, b
        self.postings = defaultdict(dict)   # {term: {id: how many times}}
        self.lengths = {}                   # {id: how many terms}

    def add(self, id, text):
        # TODO
        pass

    def remove(self, id):
        # TODO
        pass

    def idf(self, term):
        # TODO
        return 0.0

    def explain(self, query, id):
        """{a term of the query: what it adds to the score of the document}"""
        # TODO
        return {}

    def search(self, query, k=10):
        """At most k pairs (id, score), the best first."""
        # TODO
        return []

# ---- Checks: don't change the code below ----${BM25_CHECKS}`,
      solution: py`${BM25_HEAD}
class BM25:
    def __init__(self, k1=1.5, b=0.75):
        self.k1, self.b = k1, b
        self.postings = defaultdict(dict)   # {term: {id: how many times}}
        self.lengths = {}                   # {id: how many terms}

    def add(self, id, text):
        self.remove(id)
        found = terms(text)
        self.lengths[id] = len(found)
        for term, n in Counter(found).items():
            self.postings[term][id] = n

    def remove(self, id):
        if self.lengths.pop(id, None) is None:
            return
        for term in [t for t, documents in self.postings.items() if id in documents]:
            del self.postings[term][id]
            if not self.postings[term]:
                del self.postings[term]

    def idf(self, term):
        n = len(self.postings.get(term, ()))
        return math.log(1 + (len(self.lengths) - n + 0.5) / (n + 0.5))

    def explain(self, query, id):
        """{a term of the query: what it adds to the score of the document}"""
        average = sum(self.lengths.values()) / len(self.lengths)
        norm = self.k1 * (1 - self.b + self.b * self.lengths[id] / average)
        result = {}
        for term in dict.fromkeys(terms(query)):
            n = self.postings.get(term, {}).get(id)
            if n:
                result[term] = self.idf(term) * n * (self.k1 + 1) / (n + norm)
        return result

    def search(self, query, k=10):
        """At most k pairs (id, score), the best first."""
        found = {id for term in terms(query) for id in self.postings.get(term, ())}
        scores = [(id, sum(self.explain(query, id).values())) for id in found]
        return sorted(scores, key=lambda pair: (-pair[1], pair[0]))[:k]

# ---- Checks: don't change the code below ----${BM25_CHECKS}`,
      expectedOutput: "rare words weigh more: {'lamp': 0.29, 'return': 1.39, 'e-4071': 1.39, 'sofa': 2.48}\n'e-4071': [('error', 1.72)]\n'returning lamps': [('returns', 2.8), ('short', 0.46), ('error', 0.36), ('long', 0.16)]\n'lamp care': [('short', 1.86), ('long', 0.64), ('returns', 0.48), ('error', 0.36)]\n'the sofa': []\n'lamp': [('returns', 0.48), ('short', 0.46)]\nwhy: {'lamp': 0.48, 'return': 2.32}\n50 repeats aren't 50 times better: [0.26, 0.2, 0.15, 0.11]\nwithout a penalty for length: True\nreplaced: [] ['error'] 5\nremoved: ['returns', 'long'] 0.69 | nothing at all: []\n",
    }),
    lecture("hybrid-search", L("Hybrid search", "Гібридний пошук")),
    pyPractice({
      slug: "fuse-results",
      title: L("Practice: Merging two searches", "Практика: Об'єднати два пошуки"),
      starter: py`${FUSE_HEAD}
def rrf(rankings, weights=None, k=60):
    """Lists of ids -> pairs (id, score), the best first."""
    # TODO
    return []

def scaled(scores):
    """{id: score} -> {id: from 0 to 1}"""
    # TODO
    return {}

def blend(first, second, alpha):
    """alpha of the first scaled scores and the rest of the second ones."""
    # TODO
    return []

def per_document(ids, n):
    """At most n chunks of one document; the id is "document#number"."""
    # TODO
    return ids

# ---- Checks: don't change the code below ----${FUSE_CHECKS}`,
      solution: py`${FUSE_HEAD}
def ordered(scores):
    return sorted(scores.items(), key=lambda pair: (-pair[1], pair[0]))

def rrf(rankings, weights=None, k=60):
    """Lists of ids -> pairs (id, score), the best first."""
    scores = defaultdict(float)
    for ranking, weight in zip(rankings, weights or [1] * len(rankings)):
        for place, id in enumerate(ranking, 1):
            scores[id] += weight / (k + place)
    return ordered(scores)

def scaled(scores):
    """{id: score} -> {id: from 0 to 1}"""
    if not scores:
        return {}
    low, high = min(scores.values()), max(scores.values())
    return {id: (s - low) / (high - low) if high > low else 1.0 for id, s in scores.items()}

def blend(first, second, alpha):
    """alpha of the first scaled scores and the rest of the second ones."""
    a, b = scaled(first), scaled(second)
    return ordered({id: alpha * a.get(id, 0) + (1 - alpha) * b.get(id, 0) for id in a | b})

def per_document(ids, n):
    """At most n chunks of one document; the id is "document#number"."""
    counts, result = defaultdict(int), []
    for id in ids:
        document = id.split("#")[0]
        if counts[document] < n:
            counts[document] += 1
            result.append(id)
    return result

# ---- Checks: don't change the code below ----${FUSE_CHECKS}`,
      expectedOutput: "[('returns', 0.0325), ('error', 0.0323), ('money', 0.0161), ('care', 0.0159), ('delivery', 0.0156)]\nthe words matter three times more: ['error', 'returns', 'care', 'money', 'delivery']\na small k trusts the first places: ['a', 'b', 'c'] ['b', 'a', 'c']\none list is empty: ['returns', 'money', 'error', 'delivery'] []\n{'a': 1.0, 'b': 0.0, 'c': 0.5} {'a': 1.0, 'b': 1.0} {}\n[('c', 0.73), ('a', 0.5), ('b', 0.5), ('d', 0.0)]\none outlier: [('b', 0.51), ('a', 0.5), ('c', 0.25)]\ndifferent documents: ['rules#1', 'faq#0', 'price#4'] ['rules#1', 'rules#2', 'faq#0']\nfound in the first 1: {'words': 3, 'meaning': 2, 'both': 5} of 6\nfound in the first 2: {'words': 3, 'meaning': 4, 'both': 6} of 6\n",
    }),
    quiz("hybrid-quiz", L("Quiz: Words and hybrid search", "Квіз: Пошук за словами та гібридний"), [
      q(
        "hyb-idf",
        L("Why does the word “E-4071” weigh more than “lamp” in BM25 for the shop's documents?", "Чому в BM25 для документів магазину слово «E-4071» важить більше за «лампа»?"),
        [
          L("It has digits, and they're counted twice", "У ньому є цифри, а їх рахують двічі"),
          L("It's longer than the other word", "Воно довше за інше слово"),
          L("It stands at the beginning of the question", "Воно стоїть на самому початку питання користувача"),
          L("It occurs in few documents", "Воно трапляється в небагатьох документах"),
        ],
        "d",
        L("This is IDF: a word that's everywhere doesn't help to choose. The weights are computed from your own documents, so no dictionary is needed.", "Це IDF: слово, яке є всюди, не допомагає обрати. Ваги обчислюються за вашими документами, тож словник не потрібен."),
      ),
      q(
        "hyb-saturation",
        L("The word “return” occurs in one document 2 times and in another of the same length 20 times. How do their BM25 scores compare?", "Слово «повернення» трапляється в одному документі 2 рази, а в іншому такої самої довжини — 20. Як співвідносяться їхні оцінки BM25?"),
        [
          L("The second is 10 times greater", "Друга в 10 разів більша"),
          L("The second is greater, but not even twice", "Друга більша, але навіть не вдвічі"),
          L("They're equal: only the presence of the word counts", "Однакові: важить лише наявність слова"),
          L("The first is greater: repeats are punished as spam", "Перша більша: повтори караються як спам"),
        ],
        "b",
        L("Each next repeat adds less and less, and k1 controls this. Otherwise a document with a hundred repeats would beat everything else.", "Кожен наступний повтор додає дедалі менше, і цим керує k1. Інакше документ зі сотнею повторів перемагав би все."),
      ),
      q(
        "hyb-ukrainian",
        L("A search by words for «лампи» doesn't find «лампою». What's missing?", "Пошук за словами «лампи» не знаходить «лампою». Чого бракує?"),
        [
          L("Bringing words to a base form for Ukrainian", "Зведення слів до початкової форми для української"),
          L("A larger value of the parameter b", "Більшого значення параметра b"),
          L("The vectors of a higher precision", "Векторів вищої точності"),
          L("An index on the date of the document", "Індексу за датою документа"),
        ],
        "a",
        L("PostgreSQL has no ready configuration for Ukrainian, so a dictionary is added, or the words are processed before indexing. Trigrams or embeddings partly help too.", "PostgreSQL не має готової конфігурації для української, тож додають словник або обробляють слова перед індексуванням. Частково допомагають і триграми чи ембединги."),
      ),
      q(
        "hyb-why-rrf",
        L("Why does RRF add up places and not the scores themselves?", "Чому RRF додає місця, а не самі оцінки?"),
        [
          L("Places take less memory in the database", "Місця займають менше пам'яті в базі"),
          L("The scores of search by words are secret, and a database doesn't return them", "Оцінки пошуку за словами секретні, і база даних їх не повертає"),
          L("The scores have different scales: 0.8 and 14.2 can't be compared", "Оцінки мають різні шкали: 0,8 і 14,2 не порівняти"),
          L("A sum of scores can be negative and breaks sorting", "Сума оцінок буває від'ємною й ламає сортування"),
        ],
        "c",
        L("A place means the same in any list. So nothing has to be adjusted, and one outlier doesn't break the result.", "Місце означає те саме в будь-якому списку. Тож нічого не треба підганяти, і один викид не зламає результату."),
      ),
      q(
        "hyb-when",
        L("In which questions will the search by words help the most? Choose all that apply.", "У яких питаннях найбільше допоможе пошук за словами? Виберіть усі правильні варіанти."),
        [
          L("“Article LMP-2203-B”", "«Артикул LMP-2203-B»"),
          L("“It got dark and won't turn on”", "«Згасла і не вмикається»"),
          L("“The contract with Vesna Ltd”", "«Договір із ТОВ “Весна”»"),
          L("“How do I get my money?”", "«Як забрати гроші?»"),
        ],
        ["a", "c"],
        L("Codes and proper names have to match literally. In the other two the words of the question may not occur in the document at all, and there search by meaning helps.", "Коди та власні назви мають збігатися буквально. У двох інших слів із питання може взагалі не бути в документі, і там допомагає пошук за змістом."),
      ),
      q(
        "hyb-rank-cd",
        L("What's worth knowing about ts_rank_cd in PostgreSQL?", "Що варто знати про ts_rank_cd у PostgreSQL?"),
        [
          L("It returns the cosine between the vectors of two texts", "Вона повертає косинус між векторами двох текстів"),
          L("It works only with documents in English", "Вона працює лише з документами англійською"),
          L("It has to be trained on the company's documents", "Її треба навчити на документах компанії"),
          L("It doesn't take into account how rare a word is", "Вона не враховує, наскільки рідкісне слово"),
        ],
        "d",
        L("It isn't BM25: it doesn't use statistics over all the documents. For real BM25 there are extensions and search engines. In a hybrid with RRF even such an order is useful.", "Це не BM25: вона не використовує статистики за всіма документами. Для справжнього BM25 є розширення та пошукові рушії. У гібриді з RRF корисний навіть такий порядок."),
      ),
    ]),
  ],
};
