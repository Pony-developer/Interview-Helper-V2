import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FIRST_HEAD = py`import re
from collections import Counter
from dataclasses import dataclass

NOT_FOUND = "The documents don't say."

@dataclass(frozen=True)
class Chunk:
    id: str
    text: str

@dataclass
class Trace:
    """Everything that happened on the way to an answer."""
    question: str
    found: list[str]     # the identifiers of the chunks, the best first
    prompt: str          # "" if the model wasn't asked
    answer: str
    sources: list[str]   # the chunks that the answer refers to

def words(text):
    return set(re.findall(r"[\w']+", text.lower()))

def make_prompt(question, chunks):
    documents = "\n".join(f'<document id="{c.id}">{c.text}</document>' for c in chunks)
    return f"{documents}\nAnswer only from the documents and add the id of the source in square brackets. If they don't say, write: {NOT_FOUND}\nQuestion: {question}"
`;

const FIRST_CHECKS = py`
CHUNKS = [Chunk(*pair) for pair in [
    ("returns", "The customer can return a lamp within 14 days. The lamp must be clean."),
    ("delivery", "The courier brings the lamp within 3 days. The delivery costs 80 UAH."),
    ("warranty", "The warranty on every lamp lasts 24 months from the day of purchase."),
    ("bulbs", "The lamp Aurora takes E27 bulbs up to 60 W."),
]]

class Reader:
    """A tiny stand-in for a language model: it answers with the sentence that is the most similar to the question."""
    def __init__(self):
        self.requests = 0
    def __call__(self, prompt):
        self.requests += 1
        question = words(prompt.split("Question: ")[1])
        best = (1, NOT_FOUND)
        for id, text in re.findall(r'<document id="(.+?)">(.+?)</document>', prompt):
            for sentence in re.findall(r"[^.]+\.", text):
                best = max(best, (len(question & words(sentence)), f"{sentence.strip()} [{id}]"), key=lambda pair: pair[0])
        return best[1]

reader = Reader()
rag = Rag(CHUNKS, reader)
print("common words:", sorted(rag.common))
print("rare words weigh more:", [(id, round(score, 2)) for id, score in rag.search("How many days does the delivery take?")])
for question in ["What does the delivery cost?", "How long does the warranty last from the purchase?", "Which bulbs does Aurora take?"]:
    trace = rag.ask(question)
    print(trace.found, trace.sources, trace.answer)

trace = rag.ask("Who is the director?")
print(trace.found, trace.sources, trace.answer, repr(trace.prompt), "| requests:", reader.requests)
trace = rag.ask("Can I pay by the days?")
print("found, but it isn't about that:", trace.found, trace.sources, trace.answer)

invented = Rag(CHUNKS, lambda prompt: "It's free [prices], as [delivery] says. See [delivery].")
print("a source that wasn't given:", invented.ask("What does the delivery cost?").sources)
print("only k chunks:", len(Rag(CHUNKS, reader, k=1).ask("days delivery warranty bulbs").found))
`;

const DIAGNOSE_HEAD = py`from collections import Counter
from dataclasses import dataclass

@dataclass(frozen=True)
class Case:
    question: str
    fact: str              # the words without which there's no right answer
    documents: list[str]   # all the documents of the company
    chunks: list[str]      # what they were cut into
    ranked: list[int]      # the numbers of the chunks that the search returned, the best first
    given: list[int]       # the numbers of the chunks that got into the prompt
    right: bool            # was the answer right?

ADVICE = {
    "no document": "write the document or answer that there's no data",
    "cut in two": "change the chunking",
    "not found": "improve the search",
    "ranked too low": "add reranking or give more chunks",
    "model missed it": "improve the prompt or take a stronger model",
    "lucky guess": "check it: the answer wasn't in the prompt",
}

def normal(text):
    return " ".join(text.lower().split())
`;

const DIAGNOSE_CHECKS = py`
DOCS = ["A lamp can be returned within\n14 days. The money comes back in 5 days.", "The warranty lasts 24 months."]
CHUNKS = ["A lamp can be returned within", "14 days. The money comes back in 5 days.", "The warranty lasts 24 months."]
def case(question, fact, ranked, given, right=False):
    return Case(question, fact, DOCS, CHUNKS, ranked, given, right)

cases = [
    case("When does the money come?", "money comes back in 5 days", [1, 0], [1], right=True),
    case("Who's the director?", "the director is", [0, 2], [0]),
    case("How many days to return?", "returned within 14 days", [0, 1], [0, 1]),
    case("How long is the guarantee?", "warranty lasts 24 months", [0, 1], [0]),
    case("And the warranty?", "Warranty  lasts 24 months", [0, 1, 2], [0]),
    case("Is the warranty two years?", "24 months", [2, 0], [2, 0]),
    case("What's the warranty?", "24 months", [0, 1], [0], right=True),
    case("Is a year covered?", "24 months", [1, 0], [1]),
]
for c in cases:
    print(f"{c.question:<28} {diagnose(c)}")
for line in report(cases):
    print(line)
print(report(cases[:1]), report([]))
`;

export const basicsModule: ModuleDef = {
  slug: "what-is-rag",
  title: L("What RAG is", "Що таке RAG"),
  slides: [
    lecture("why-rag", L("Answers from your own data", "Відповіді за власними даними")),
    pyPractice({
      slug: "first-rag",
      title: L("Practice: The first RAG", "Практика: Перший RAG"),
      starter: py`${FIRST_HEAD}
class Rag:
    def __init__(self, chunks, model, k=2):
        self.chunks, self.model, self.k = chunks, model, k
        # TODO: in how many chunks each word occurs, and the common words
        self.common = set()

    def search(self, question):
        """The best k pairs (id, score)."""
        # TODO
        return []

    def ask(self, question):
        """Returns a Trace."""
        # TODO
        return Trace(question, [], "", "", [])

# ---- Checks: don't change the code below ----${FIRST_CHECKS}`,
      solution: py`${FIRST_HEAD}
class Rag:
    def __init__(self, chunks, model, k=2):
        self.chunks, self.model, self.k = chunks, model, k
        self.counts = Counter(word for c in chunks for word in words(c.text))
        self.common = {word for word, n in self.counts.items() if n > len(chunks) / 2}

    def search(self, question):
        """The best k pairs (id, score)."""
        asked = words(question) - self.common
        scores = [(c.id, sum(1 / self.counts[word] for word in asked & words(c.text))) for c in self.chunks]
        return sorted([pair for pair in scores if pair[1] > 0], key=lambda pair: -pair[1])[:self.k]

    def ask(self, question):
        """Returns a Trace."""
        found = [id for id, _ in self.search(question)]
        if not found:
            return Trace(question, [], "", NOT_FOUND, [])
        by_id = {c.id: c for c in self.chunks}
        prompt = make_prompt(question, [by_id[id] for id in found])
        answer = self.model(prompt)
        named = dict.fromkeys(re.findall(r"\[(.+?)\]", answer))
        return Trace(question, found, prompt, answer, [id for id in named if id in found])

# ---- Checks: don't change the code below ----${FIRST_CHECKS}`,
      expectedOutput: "common words: ['lamp', 'the']\nrare words weigh more: [('delivery', 1.5), ('returns', 0.5)]\n['delivery'] ['delivery'] The delivery costs 80 UAH. [delivery]\n['warranty'] ['warranty'] The warranty on every lamp lasts 24 months from the day of purchase. [warranty]\n['bulbs'] ['bulbs'] The lamp Aurora takes E27 bulbs up to 60 W. [bulbs]\n[] [] The documents don't say. '' | requests: 3\nfound, but it isn't about that: ['returns', 'delivery'] ['returns'] The customer can return a lamp within 14 days. [returns]\na source that wasn't given: ['delivery']\nonly k chunks: 1\n",
    }),
    lecture("rag-pipeline", L("The parts of a RAG system", "Частини системи RAG")),
    pyPractice({
      slug: "find-the-broken-step",
      title: L("Practice: Where did it break?", "Практика: Де зламалося?"),
      starter: py`${DIAGNOSE_HEAD}
def diagnose(case):
    """One of the keys of ADVICE or "fine"."""
    # TODO
    return "fine"

def report(cases):
    """Lines about the failures, the most frequent first."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${DIAGNOSE_CHECKS}`,
      solution: py`${DIAGNOSE_HEAD}
def diagnose(case):
    """One of the keys of ADVICE or "fine"."""
    fact = normal(case.fact)
    holders = {i for i, chunk in enumerate(case.chunks) if fact in normal(chunk)}
    if case.right:
        return "fine" if holders & set(case.given) else "lucky guess"
    if not any(fact in normal(document) for document in case.documents):
        return "no document"
    if not holders:
        return "cut in two"
    if holders & set(case.given):
        return "model missed it"
    return "ranked too low" if holders & set(case.ranked) else "not found"

def report(cases):
    """Lines about the failures, the most frequent first."""
    counts = Counter(kind for kind in map(diagnose, cases) if kind != "fine")
    return [f"{n} of {len(cases)}: {kind} -> {ADVICE[kind]}" for kind, n in counts.most_common()]

# ---- Checks: don't change the code below ----${DIAGNOSE_CHECKS}`,
      expectedOutput: "When does the money come?    fine\nWho's the director?          no document\nHow many days to return?     cut in two\nHow long is the guarantee?   not found\nAnd the warranty?            ranked too low\nIs the warranty two years?   model missed it\nWhat's the warranty?         lucky guess\nIs a year covered?           not found\n2 of 8: not found -> improve the search\n1 of 8: no document -> write the document or answer that there's no data\n1 of 8: cut in two -> change the chunking\n1 of 8: ranked too low -> add reranking or give more chunks\n1 of 8: model missed it -> improve the prompt or take a stronger model\n1 of 8: lucky guess -> check it: the answer wasn't in the prompt\n[] []\n",
    }),
    quiz("what-is-rag-quiz", L("Quiz: What RAG is", "Квіз: Що таке RAG"), [
      q(
        "rag-idea",
        L("What does a RAG system do with a question?", "Що система RAG робить із питанням?"),
        [
          L("It trains the model on the company's documents and then asks it", "Навчає модель на документах компанії, а потім питає її"),
          L("It finds suitable passages and gives them to the model with the question", "Знаходить потрібні уривки й дає їх моделі разом із питанням"),
          L("It asks several models and takes the most frequent answer among them all", "Питає кілька моделей і бере найчастішу відповідь серед усіх"),
          L("It translates the question into SQL and shows the rows of the table", "Перекладає питання на SQL і показує рядки таблиці"),
        ],
        "b",
        L("Retrieval-augmented generation: search first, then an answer from what was found. The model itself doesn't change.", "Retrieval-augmented generation: спершу пошук, потім відповідь за знайденим. Сама модель не змінюється."),
      ),
      q(
        "rag-not-needed",
        L("A chatbot answers questions about a 12-page guide that changes once a year. Where do you begin?", "Чатбот відповідає на питання про посібник на 12 сторінок, який змінюється раз на рік. З чого почати?"),
        [
          L("With a vector database with two replicas", "З векторної бази з двома репліками"),
          L("With fine-tuning a model on this guide", "З донавчання моделі на цьому посібнику"),
          L("With hybrid search and a reranker", "З гібридного пошуку й переранжування"),
          L("With the whole guide in the prompt", "З усього посібника в промпті"),
        ],
        "d",
        L("Twelve pages are a few thousand tokens. They fit into the prompt, the cache makes it cheap, and there's no search that could miss.", "Дванадцять сторінок — це кілька тисяч токенів. Вони вміщуються в промпт, кеш здешевлює їх, і немає пошуку, який міг би схибити."),
      ),
      q(
        "rag-vs-finetune",
        L("Why is RAG usually better than fine-tuning for prices that change every day?", "Чому для цін, які змінюються щодня, RAG зазвичай кращий за донавчання?"),
        [
          L("A new price is a new record in the index, without training", "Нова ціна — це новий запис в індексі, без навчання"),
          L("A fine-tuned model can't give exact numbers, such as prices, at all", "Донавчена модель взагалі не може називати точних чисел, як-от ціни"),
          L("Fine-tuning is forbidden by the majority of the providers", "Більшість провайдерів забороняє донавчання"),
          L("RAG doesn't need any model for its answers", "RAG не потребує моделі для відповідей"),
        ],
        "a",
        L("Besides, the source can be shown, and an old price disappears together with its record. Fine-tuning teaches a style and a form, not fresh facts.", "До того ж можна показати джерело, а стара ціна зникає разом із записом. Донавчання вчить стилю та форми, а не свіжих фактів."),
      ),
      q(
        "rag-first-check",
        L("The assistant gave a wrong answer. What do you look at first?", "Асистент дав неправильну відповідь. На що глянути найперше?"),
        [
          L("At the temperature of the model", "На температуру моделі"),
          L("At the size of the vector database", "На розмір векторної бази"),
          L("At the passages that got into the prompt", "На уривки, які потрапили в промпт"),
          L("At the rating of the model on the internet", "На рейтинг цієї мовної моделі в інтернеті"),
        ],
        "c",
        L("If the needed passage isn't there, the matter is in the search or the documents, and changing the model won't help.", "Якщо потрібного уривка там немає, справа в пошуку або документах, і зміна моделі не допоможе."),
      ),
      q(
        "rag-offline",
        L("Which steps are done in advance, before any question? Choose all that apply.", "Які кроки виконують заздалегідь, до будь-якого питання? Виберіть усі правильні варіанти."),
        [
          L("Cutting documents into chunks", "Поділ документів на фрагменти"),
          L("Embedding the question", "Ембединг питання"),
          L("Embedding the chunks", "Ембединг фрагментів"),
          L("Building the prompt", "Складання промпта"),
        ],
        ["a", "c"],
        L("Indexing is done once and repeated when documents change. The question and the prompt are different every time.", "Індексування виконують один раз і повторюють, коли документи змінюються. Питання й промпт щоразу інші."),
      ),
      q(
        "rag-no-answer",
        L("The documents have no answer to the question, but the search still returned five passages. What should the assistant do?", "У документах немає відповіді, але пошук усе одно повернув п'ять уривків. Що має зробити асистент?"),
        [
          L("Answer from the most similar passage: it's better than nothing", "Відповісти за найсхожішим уривком: це краще, ніж нічого"),
          L("Say that the documents don't have it, and suggest where to ask", "Сказати, що в документах цього немає, і підказати, де запитати"),
          L("Answer from the model's own knowledge without mentioning it", "Відповісти з власних знань моделі, не згадуючи про це"),
          L("Search again and again until something suitable comes up", "Шукати знову й знову іншими словами, доки не трапиться щось підхоже"),
        ],
        "b",
        L("A search always returns the nearest, even if it isn't near at all. Honest “I don't know” has to be allowed in the prompt and tested.", "Пошук завжди повертає найближче, навіть якщо воно зовсім не близьке. Чесне «не знаю» треба дозволити в промпті й перевірити."),
      ),
    ]),
  ],
};
