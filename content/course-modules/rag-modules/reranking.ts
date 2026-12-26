import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RERANK_HEAD = py`import re
from dataclasses import dataclass, replace
import numpy as np

@dataclass(frozen=True)
class Found:
    id: str
    text: str
    place: int                   # in the results of the search, from 1
    score: float | None = None   # from the reranker
`;

const RERANK_CHECKS = py`
TEXTS = {
    "dimmer": "Lamps with a dimmer are controlled from the phone.",
    "separate": "The dimmer is sold without a lamp.",
    "box": "A lamp without a box can be returned.",
    "one": "A lamp without a dimmer has one brightness.",
    "bulbs": "Bulbs for a lamp without a dimmer cost less.",
    "courier": "The courier calls beforehand.",
    "care": "Wipe the shade with a dry cloth.",
}
found = [Found(id, text, place) for place, (id, text) in enumerate(TEXTS.items(), 1)]
calls = []

def cross_encoder(question, texts):
    """A stand-in: it sees both texts at once and compares pairs of neighbouring words."""
    assert 0 < len(texts) <= 3, "too many texts for one request"
    calls.append(len(texts))
    def parts(text):
        words = re.findall(r"\w+", text.lower())
        return set(words), set(zip(words, words[1:]))
    words, pairs = parts(question)
    return [round(0.3 * len(words & w) / len(words) + 0.7 * len(pairs & p) / len(pairs), 2) for w, p in map(parts, texts)]

def show(result):
    return [(f.id, f"{f.place} -> {i}", f.score) for i, f in enumerate(result, 1)]

for line in show(rerank("a lamp without a dimmer", found, cross_encoder, k=4)):
    print(*line)
print("requests:", calls)
print("only useful ones:", [f.id for f in rerank("a lamp without a dimmer", found, cross_encoder, k=4, minimum=0.8)])
print("nothing fits:", rerank("what about the director", found, cross_encoder, k=4, minimum=0.6), rerank("lamp", [], cross_encoder, k=4))
def sleepy(question, texts):
    raise TimeoutError
print("the reranker is down:", show(rerank("a lamp", found, sleepy, k=2)))

vectors = np.array([[0.95, 0.3, 0.0], [0.94, 0.34, 0.0], [0.93, 0.36, 0.0], [0.8, 0.0, 0.6], [0.1, 0.99, 0.0]])
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
query = np.array([1.0, 0, 0])
for balance in (1.0, 0.5, 0.0):
    print("balance", balance, mmr(query, vectors, 3, balance))
print("more than there is:", len(mmr(query, vectors, 10, 0.5)))

rng = np.random.default_rng(4)
hits = {n: 0 for n in (3, 10, 30)}
for _ in range(300):
    truth = rng.normal(size=30)
    search = truth + rng.normal(size=30)              # the search is quick and rough
    judge = truth + 0.3 * rng.normal(size=30)         # the reranker is slow and careful
    order = np.argsort(-search)
    for n in hits:
        candidates = [Found(str(i), str(i), place) for place, i in enumerate(order[:n], 1)]
        best = rerank("?", candidates, lambda _, texts: [judge[int(t)] for t in texts], k=3, minimum=-99)
        hits[n] += str(int(np.argmax(truth))) in {f.id for f in best}
for n, count in hits.items():
    print(f"{n:>2} candidates: the best document is in the first three in {count / 300:.0%} of the cases")
`;

const QUERY_HEAD = py`import json
import re
from collections import defaultdict

REWRITE = """Rewrite the last question so that it's clear without the conversation. Answer with the question only.
{history}
Last question: {question}"""

VARIANTS = """Write {n} other ways to ask the same as a JSON array of strings.
Question: {question}"""

def codes(text):
    """Words with digits: numbers of orders, articles, errors."""
    return set(re.findall(r"[\w-]*\d[\w-]*", text.lower()))
`;

const QUERY_CHECKS = py`
class Model:
    def __init__(self, *answers):
        self.answers, self.prompts = list(answers), []
    def __call__(self, prompt):
        self.prompts.append(prompt)
        return self.answers.pop(0)

HISTORY = [("user", "Hello!"), ("assistant", "Hello! How can I help?"), ("user", "Do you have the lamp Aurora?"),
           ("assistant", "Yes, there are 3 left."), ("user", "Is it bright?"), ("assistant", "Up to 60 W.")]
model = Model(' "How long is the warranty on the lamp Aurora?"\n')
print(standalone("And the warranty?", HISTORY, model))
print((model.prompts or ["(the model wasn't asked)"])[0])
print("the first question isn't sent:", standalone("Where are you?", [], model), len(model.prompts))
for bad in ["", "Sure! Here is the question:\nHow long is the warranty?", "x" * 201, "What does the error mean?"]:
    print("a fallback:", standalone("What's E-4071?", HISTORY, Model(bad)))
print("codes are in place:", standalone("What's E-4071?", HISTORY, Model("What does the error e-4071 of the lamp Aurora mean?")))

print(variants("How do I get a refund?", Model('Here: ["Return of money", " how do i get a REFUND? ", "", "Money back", "Return of money", "Cancel a payment"]'), 3))
for bad in ["I can't", '{"a": 1}', '["x", 5, "y"', '[1, null, "Money back"]']:
    print(variants("How do I get a refund?", Model(bad), 3))

INDEX = {
    "How do I get a refund?": ["delivery", "prices", "cards"],
    "Return of money": ["refunds", "cards", "delivery"],
    "Money back": ["cards", "refunds"],
}
asked = []
def search(question):
    asked.append(question)
    if question == "broken":
        raise ConnectionError
    return INDEX.get(question, [])
print("one question:", search_all(["How do I get a refund?"], search, 2))
print("three questions:", search_all(list(INDEX), search, 3))
print("one of them failed:", search_all(["broken", "Money back"], search, 3))
try:
    search_all(["broken"], search, 3)
except ConnectionError:
    print("all of them failed: ConnectionError")
`;

export const rerankingModule: ModuleDef = {
  slug: "reranking-and-queries",
  title: L("Reranking and better questions", "Переранжування та кращі питання"),
  slides: [
    lecture("reranking", L("Reranking", "Переранжування")),
    pyPractice({
      slug: "rerank-results",
      title: L("Practice: Reranking and variety", "Практика: Переранжування та різноманітність"),
      starter: py`${RERANK_HEAD}
def rerank(question, found, model, k, minimum=0.0, batch=3):
    """At most k results, the most suitable first."""
    # TODO
    return found[:k]

def mmr(query, vectors, k, balance):
    """The numbers of k vectors that are both close to the query and unlike one another."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${RERANK_CHECKS}`,
      solution: py`${RERANK_HEAD}
def rerank(question, found, model, k, minimum=0.0, batch=3):
    """At most k results, the most suitable first."""
    scores = []
    try:
        for start in range(0, len(found), batch):
            scores += model(question, [f.text for f in found[start:start + batch]])
    except TimeoutError:
        return found[:k]
    scored = [replace(f, score=s) for f, s in zip(found, scores) if s >= minimum]
    return sorted(scored, key=lambda f: (-f.score, f.place))[:k]

def mmr(query, vectors, k, balance):
    """The numbers of k vectors that are both close to the query and unlike one another."""
    close = vectors @ query
    alike = np.zeros(len(vectors))     # the greatest similarity to those already chosen
    chosen, left = [], list(range(len(vectors)))
    while left and len(chosen) < k:
        value = balance * close - (1 - balance) * alike
        best = max(left, key=lambda i: value[i])
        left.remove(best)
        alike = vectors @ vectors[best] if not chosen else np.maximum(alike, vectors @ vectors[best])
        chosen.append(best)
    return chosen

# ---- Checks: don't change the code below ----${RERANK_CHECKS}`,
      expectedOutput: "one 4 -> 1 1.0\nbulbs 5 -> 2 1.0\nbox 3 -> 3 0.75\nseparate 2 -> 4 0.65\nrequests: [3, 3, 1]\nonly useful ones: ['one', 'bulbs']\nnothing fits: [] []\nthe reranker is down: [('dimmer', '1 -> 1', None), ('separate', '2 -> 2', None)]\nbalance 1.0 [0, 1, 2]\nbalance 0.5 [0, 3, 1]\nbalance 0.0 [0, 4, 3]\nmore than there is: 5\n 3 candidates: the best document is in the first three in 62% of the cases\n10 candidates: the best document is in the first three in 89% of the cases\n30 candidates: the best document is in the first three in 95% of the cases\n",
    }),
    lecture("better-questions", L("Improving the question", "Покращити питання")),
    pyPractice({
      slug: "rewrite-questions",
      title: L("Practice: Questions the search understands", "Практика: Питання, які розуміє пошук"),
      starter: py`${QUERY_HEAD}
def standalone(question, history, model, last=4):
    """A question that's clear without the conversation."""
    # TODO
    return question

def variants(question, model, n=3):
    """The question itself and at most n other ways to ask it."""
    # TODO
    return [question]

def search_all(questions, search, k):
    """The best k ids over all the questions."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${QUERY_CHECKS}`,
      solution: py`${QUERY_HEAD}
def standalone(question, history, model, last=4):
    """A question that's clear without the conversation."""
    if not history:
        return question
    lines = "\n".join(f"{role}: {text}" for role, text in history[-last:])
    new = model(REWRITE.format(history=lines, question=question)).strip().strip('"').strip()
    if new and "\n" not in new and len(new) <= 200 and codes(question) <= codes(new):
        return new
    previous = [text for role, text in history if role == "user"]
    return " ".join(previous[-1:] + [question])

def variants(question, model, n=3):
    """The question itself and at most n other ways to ask it."""
    answer = model(VARIANTS.format(n=n, question=question))
    try:
        ideas = json.loads(answer[answer.index("["):answer.rindex("]") + 1])
    except ValueError:
        ideas = []
    result = {question.lower(): question}
    for idea in ideas:
        if isinstance(idea, str) and idea.strip():
            result.setdefault(idea.strip().lower(), idea.strip())
    return list(result.values())[:n + 1]

def search_all(questions, search, k):
    """The best k ids over all the questions."""
    scores, errors = defaultdict(float), []
    for question in questions:
        try:
            for place, id in enumerate(search(question), 1):
                scores[id] += 1 / (60 + place)
        except ConnectionError as error:
            errors.append(error)
    if len(errors) == len(questions):
        raise errors[0]
    return sorted(scores, key=lambda id: (-scores[id], id))[:k]

# ---- Checks: don't change the code below ----${QUERY_CHECKS}`,
      expectedOutput: "How long is the warranty on the lamp Aurora?\nRewrite the last question so that it's clear without the conversation. Answer with the question only.\nuser: Do you have the lamp Aurora?\nassistant: Yes, there are 3 left.\nuser: Is it bright?\nassistant: Up to 60 W.\nLast question: And the warranty?\nthe first question isn't sent: Where are you? 1\na fallback: Is it bright? What's E-4071?\na fallback: Is it bright? What's E-4071?\na fallback: Is it bright? What's E-4071?\na fallback: Is it bright? What's E-4071?\ncodes are in place: What does the error e-4071 of the lamp Aurora mean?\n['How do I get a refund?', 'Return of money', 'Money back', 'Cancel a payment']\n['How do I get a refund?']\n['How do I get a refund?']\n['How do I get a refund?']\n['How do I get a refund?', 'Money back']\none question: ['delivery', 'prices']\nthree questions: ['cards', 'refunds', 'delivery']\none of them failed: ['cards', 'refunds']\nall of them failed: ConnectionError\n",
    }),
    quiz("reranking-quiz", L("Quiz: Reranking and questions", "Квіз: Переранжування та питання"), [
      q(
        "rr-why-slow",
        L("Why isn't a cross-encoder applied to all the documents at once?", "Чому крос-енкодер не застосовують одразу до всіх документів?"),
        [
          L("It works only with texts in one language", "Він працює лише з текстами однією мовою"),
          L("It reads the question together with each document, so nothing is computed in advance", "Він читає питання разом із кожним документом, тож заздалегідь нічого не обчислити"),
          L("It can compare documents with one another but not with a question", "Він уміє порівнювати документи між собою, але не з питанням"),
          L("Its scores are less exact than a cosine", "Його оцінки менш точні за косинус"),
        ],
        "b",
        L("A million documents would mean a million runs of the model for each question. So a quick search chooses dozens, and the reranker puts them in order.", "Мільйон документів означав би мільйон запусків моделі на кожне питання. Тому швидкий пошук обирає десятки, а переранжувач їх упорядковує."),
      ),
      q(
        "rr-cannot",
        L("The needed chunk isn't among the 50 candidates from the search. What will a reranker do?", "Потрібного фрагмента немає серед 50 кандидатів із пошуку. Що зробить переранжувач?"),
        [
          L("It will find it in the database by itself", "Сам знайде його в базі"),
          L("It will lower the scores and repeat the search", "Знизить оцінки й повторить пошук"),
          L("It will generate the missing text", "Згенерує відсутній текст"),
          L("It will only reorder the unsuitable ones", "Лише змінить порядок непідхожих"),
        ],
        "d",
        L("That's why recall at 50 is measured apart from the order at 5. If the first is poor, improve the search, the chunks or the question.", "Тому recall на 50 вимірюють окремо від порядку на 5. Якщо перше погане, покращуйте пошук, фрагменти або питання."),
      ),
      q(
        "rr-followup",
        L("In a chat a user asks “And how much is it?”. What should be sent to the search?", "У чаті користувач питає «А скільки вона коштує?». Що надіслати в пошук?"),
        [
          L("A question rewritten with the conversation in mind", "Питання, переписане з урахуванням розмови"),
          L("These very words, since the embedding understands the hint", "Саме ці слова, адже ембединг зрозуміє натяк"),
          L("The whole conversation from the very beginning", "Усю розмову від самого початку"),
          L("Nothing: such questions are always refused", "Нічого: на такі питання завжди відмовляють"),
        ],
        "a",
        L("“How much is the lamp Aurora?” can be found. A whole conversation as a query blurs the vector with old topics.", "«Скільки коштує лампа Aurora?» можна знайти. Уся розмова як запит розмиває вектор старими темами."),
      ),
      q(
        "rr-hyde",
        L("What's the idea of HyDE?", "У чому ідея HyDE?"),
        [
          L("To hide personal data in a question before the search", "Приховати особисті дані в питанні перед пошуком"),
          L("To store two vectors of different length for each chunk", "Зберігати для кожного фрагмента два вектори різної довжини"),
          L("To search by the embedding of an invented answer", "Шукати за ембедингом вигаданої відповіді"),
          L("To ask the user to describe the document in detail", "Попросити користувача докладно описати документ"),
        ],
        "c",
        L("An invented answer looks more like a document than a question does. It may contain errors, so it's used only for searching and never shown.", "Вигадана відповідь більше схожа на документ, ніж питання. У ній можуть бути помилки, тож її використовують лише для пошуку й ніколи не показують."),
      ),
      q(
        "rr-decompose",
        L("“Which has the longer warranty, Aurora or Luna?” Each of the facts is in its own document. What helps the most?", "«У кого довша гарантія, в Aurora чи Luna?» Кожен факт — у своєму документі. Що допоможе найбільше?"),
        [
          L("A lower temperature of the model that answers", "Нижча температура моделі, яка відповідає"),
          L("Splitting it into two questions and searching for each", "Поділити на два питання й шукати за кожним"),
          L("A vector index with a larger number of links", "Векторний індекс із більшою кількістю зв'язків"),
          L("Removing the names of the lamps from the question", "Прибрати з питання назви ламп"),
        ],
        "b",
        L("One vector for a comparison lies between the two topics and may be close to neither. Two simple searches bring both facts.", "Один вектор для порівняння лежить між двома темами й може не бути близьким до жодної. Два прості пошуки принесуть обидва факти."),
      ),
      q(
        "rr-cost",
        L("What do you have to remember when adding rewriting and reranking? Choose all that apply.", "Про що слід пам'ятати, додаючи переписування й переранжування? Виберіть усі правильні варіанти."),
        [
          L("Each step adds time before the first word of the answer", "Кожен крок додає час до першого слова відповіді"),
          L("The index has to be rebuilt after each question", "Індекс треба перебудовувати після кожного питання"),
          L("The vectors stop being needed at all", "Вектори взагалі перестають бути потрібними"),
          L("If a step fails, the system has to work without it", "Якщо крок зазнає невдачі, система має працювати без нього"),
        ],
        ["a", "d"],
        L("Both steps improve the search but aren't necessary for an answer. A timeout and a fallback cost a few lines and save the whole service.", "Обидва кроки покращують пошук, але не є необхідними для відповіді. Тайм-аут і запасний шлях — це кілька рядків, які рятують увесь сервіс."),
      ),
    ]),
  ],
};
