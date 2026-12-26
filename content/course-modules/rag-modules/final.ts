import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PROJECT_HEAD = py`import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
import numpy as np

NOT_FOUND = "The documents don't say."
STOP = set("a an and at can do does for how i in is it many me my of on the to what who with will".split())
CONCEPTS = ["return refund back exchange", "money cash refund card pay", "delivery courier parcel shipping bring", "warranty guarantee broken repair",
            "lamp aurora luna", "bulb e27 e14", "salary bonus wages", "days term when month"]

@dataclass(frozen=True)
class Chunk:
    id: str                            # rules#1
    text: str
    groups: frozenset = frozenset()    # empty: open to everybody
    current: bool = True

@dataclass
class Trace:
    question: str
    found: list[str] = field(default_factory=list)      # what the search returned
    given: list[str] = field(default_factory=list)      # what got into the prompt
    answer: str = NOT_FOUND
    sources: list[str] = field(default_factory=list)
    note: str = ""                                      # why there's no answer

def words(text):
    """Different words without endings and without the most frequent ones; codes stay whole."""
    found = re.findall(r"[a-z]+-?\d+|\w+", text.lower())
    return {re.sub(r"(?<=\w{3})(ed|s)$", "", word) for word in found} - STOP

def embed(text):
    """A toy embedding: one number for each concept."""
    vector = np.array([len(words(text) & words(concept)) for concept in CONCEPTS], dtype=float)
    return vector / (np.linalg.norm(vector) or 1)

def numbers(text):
    return set(re.findall(r"\d+", text))
`;

const PROJECT_CHECKS = py`
def staff(*names):
    return frozenset(names)
CHUNKS = [
    Chunk("rules#1", "A lamp can be returned within 14 days if it's clean."),
    Chunk("rules#2", "The refund goes to the card within 5 days."),
    Chunk("old#1", "A lamp can be returned within 30 days.", current=False),
    Chunk("delivery#1", "The courier brings the parcel in 3 days."),
    Chunk("warranty#1", "The warranty on Aurora lasts 24 months and covers the switch."),
    Chunk("errors#1", "E-4071: the lamp isn't connected to the network."),
    Chunk("errors#2", "E-5000: the lamp has overheated."),
    Chunk("faq#1", "The box for a gift costs 90 UAH."),
    Chunk("hr#1", "The bonus in December is one salary.", staff("staff")),
]

class Model:
    """Answers with the most suitable passage. If asked about gifts, it gets the price wrong."""
    def __init__(self):
        self.prompts = []
    def __call__(self, prompt):
        self.prompts.append(prompt)
        question = prompt.split("Question: ")[-1]
        best, answer = 0.6, NOT_FOUND
        for id, text in re.findall(r'<document id="(.+?)">(.+?)</document>', prompt):
            score = float(embed(question) @ embed(text)) + len(words(question) & words(text))
            if score > best:
                best, answer = score, f"{text[:-1]} [{id}]."
        return answer.replace("90", "50")

CASES = [   # (a question, the groups of the user, the needed chunk)
    ("How do I get my cash?", staff(), "rules#2"),
    ("What is E-4071?", staff(), "errors#1"),
    ("Is the switch under guarantee?", staff(), "warranty#1"),
    ("When will the shipping arrive?", staff(), "delivery#1"),
    ("How many days to return a lamp?", staff(), "rules#1"),
    ("What bonus is in December?", staff("staff"), "hr#1"),
    ("What bonus is in December?", staff(), None),
    ("Who is the director?", staff(), None),
]

model = Model()
assistant = Assistant(CHUNKS, model)
for question, groups, _ in CASES:
    t = assistant.ask(question, groups)
    print(f"{question} {sorted(groups) or ''}\n   {t.found} -> {t.given} -> {t.answer} {t.sources} {t.note}")
print("requests to the model:", len(model.prompts))
for groups in (staff("staff"), staff()):
    assistant.ask("Does a returned lamp change the bonus?", groups)
    print(f"the bonus got into the prompt for {sorted(groups) or 'a stranger'}:", "one salary" in (model.prompts or [""])[-1])

t = assistant.ask("How much is a box for a gift?")
print(t.answer, "|", t.note)
liar = Assistant(CHUNKS, lambda prompt: "The lamp is free [price#9].")
print(liar.ask("What is E-4071?").note)
print("a small budget:", Assistant(CHUNKS, model, budget=12).ask("How many days to return a lamp?").given)

for mode in ("words", "meaning", "both"):
    print(f"{mode:<8}", evaluate(Assistant(CHUNKS, Model(), mode=mode), CASES))
`;

export const finalModule: ModuleDef = {
  slug: "rag-final",
  title: L("Beyond the basics and the final project", "Поза основами та підсумковий проєкт"),
  slides: [
    lecture("beyond-basic-rag", L("Beyond basic RAG", "За межами простого RAG")),
    lecture("rag-interview", L("RAG in an interview", "RAG на співбесіді")),
    pyPractice({
      slug: "docs-assistant",
      title: L("Project: A documentation assistant", "Проєкт: Асистент за документацією"),
      starter: py`${PROJECT_HEAD}
class Assistant:
    def __init__(self, chunks, model, mode="both", k=3, budget=30):
        self.chunks = {c.id: c for c in chunks}
        self.model, self.mode, self.k, self.budget = model, mode, k, budget

    def allowed(self, groups):
        """The current chunks that a user with these groups may see."""
        # TODO
        return []

    def by_words(self, question, chunks):
        """Ids, the best first."""
        # TODO
        return []

    def by_meaning(self, question, chunks, minimum=0.5):
        """Ids, the best first."""
        # TODO
        return []

    def search(self, question, groups):
        """At most k ids; the mode is "words", "meaning" or "both"."""
        # TODO
        return []

    def fit(self, ids):
        """The ids that fit into the budget of words."""
        # TODO
        return ids

    def ask(self, question, groups=frozenset()):
        """Returns a Trace."""
        # TODO
        return Trace(question)

def evaluate(assistant, cases):
    """{"found": "5 of 6", "right": "7 of 8", "failed": [questions]}"""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      solution: py`${PROJECT_HEAD}
class Assistant:
    def __init__(self, chunks, model, mode="both", k=3, budget=30):
        self.chunks = {c.id: c for c in chunks}
        self.model, self.mode, self.k, self.budget = model, mode, k, budget

    def allowed(self, groups):
        """The current chunks that a user with these groups may see."""
        return [c for c in self.chunks.values() if c.current and (not c.groups or c.groups & groups)]

    def by_words(self, question, chunks):
        """Ids, the best first."""
        counts = Counter(word for c in chunks for word in words(c.text))
        scores = {c.id: sum(1 / counts[word] for word in words(question) & words(c.text)) for c in chunks}
        return sorted((id for id in scores if scores[id] > 0), key=lambda id: (-scores[id], id))

    def by_meaning(self, question, chunks, minimum=0.5):
        """Ids, the best first."""
        vector = embed(question)
        scores = {c.id: round(float(vector @ embed(c.text)), 6) for c in chunks}
        return sorted((id for id in scores if scores[id] >= minimum), key=lambda id: (-scores[id], id))

    def search(self, question, groups):
        """At most k ids; the mode is "words", "meaning" or "both"."""
        chunks, scores = self.allowed(groups), defaultdict(float)
        rankings = {"words": self.by_words, "meaning": self.by_meaning}
        for mode, rank in rankings.items():
            if self.mode in (mode, "both"):
                for place, id in enumerate(rank(question, chunks), 1):
                    scores[id] += 1 / (60 + place)
        return sorted(scores, key=lambda id: (-scores[id], id))[:self.k]

    def fit(self, ids):
        """The ids that fit into the budget of words."""
        left, result = self.budget, []
        for id in ids:
            size = len(self.chunks[id].text.split())
            if size <= left:
                result.append(id)
                left -= size
        return result

    def ask(self, question, groups=frozenset()):
        """Returns a Trace."""
        trace = Trace(question, self.search(question, groups))
        trace.given = self.fit(trace.found)
        if not trace.given:
            trace.note = "nothing was found"
            return trace
        documents = "\n".join(f'<document id="{id}">{self.chunks[id].text}</document>' for id in trace.given)
        answer = self.model(f"{documents}\nAnswer only from the documents, with the id of the source in square brackets. If they don't say, write: {NOT_FOUND}\nQuestion: {question}")
        if answer == NOT_FOUND:
            trace.note = "the model refused"
            return trace
        sources = list(dict.fromkeys(re.findall(r"\[(.+?)\]", answer)))
        if not sources or not set(sources) <= set(trace.given):
            trace.note = "a wrong source"
            return trace
        text = re.sub(r"\s*\[.+?\]", "", answer)
        if not numbers(text) <= numbers(" ".join(self.chunks[id].text for id in sources)):
            trace.note = "a number isn't confirmed"
            return trace
        trace.answer, trace.sources = text, sources
        return trace

def evaluate(assistant, cases):
    """{"found": "5 of 6", "right": "7 of 8", "failed": [questions]}"""
    found, answerable, failed = 0, 0, []
    for question, groups, needed in cases:
        trace = assistant.ask(question, groups)
        if needed:
            answerable += 1
            found += needed in trace.given
        if trace.sources != ([needed] if needed else []):
            failed.append(question)
    return {"found": f"{found} of {answerable}", "right": f"{len(cases) - len(failed)} of {len(cases)}", "failed": failed}

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      expectedOutput: "How do I get my cash? \n   ['rules#2'] -> ['rules#2'] -> The refund goes to the card within 5 days. ['rules#2'] \nWhat is E-4071? \n   ['errors#1'] -> ['errors#1'] -> E-4071: the lamp isn't connected to the network. ['errors#1'] \nIs the switch under guarantee? \n   ['warranty#1'] -> ['warranty#1'] -> The warranty on Aurora lasts 24 months and covers the switch. ['warranty#1'] \nWhen will the shipping arrive? \n   ['delivery#1'] -> ['delivery#1'] -> The courier brings the parcel in 3 days. ['delivery#1'] \nHow many days to return a lamp? \n   ['rules#1', 'errors#1', 'errors#2'] -> ['rules#1', 'errors#1', 'errors#2'] -> A lamp can be returned within 14 days if it's clean. ['rules#1'] \nWhat bonus is in December? ['staff']\n   ['hr#1'] -> ['hr#1'] -> The bonus in December is one salary. ['hr#1'] \nWhat bonus is in December? \n   [] -> [] -> The documents don't say. [] nothing was found\nWho is the director? \n   [] -> [] -> The documents don't say. [] nothing was found\nrequests to the model: 6\nthe bonus got into the prompt for ['staff']: True\nthe bonus got into the prompt for a stranger: False\nThe documents don't say. | a number isn't confirmed\na wrong source\na small budget: ['rules#1']\nwords    {'found': '4 of 6', 'right': '6 of 8', 'failed': ['How do I get my cash?', 'When will the shipping arrive?']}\nmeaning  {'found': '5 of 6', 'right': '7 of 8', 'failed': ['What is E-4071?']}\nboth     {'found': '6 of 6', 'right': '8 of 8', 'failed': []}\n",
    }),
    quiz("rag-final-quiz", L("Final quiz: RAG and vector search", "Підсумковий квіз: RAG і векторний пошук"), [
      q(
        "fin-first-step",
        L("You've been asked to “make a chat with our documents”. What do you do first?", "Вас попросили «зробити чат із нашими документами». Що зробите найперше?"),
        [
          L("Choose a vector database that can hold a hundred million rows", "Оберете векторну базу, яка витримає сто мільйонів рядків"),
          L("Collect real questions and look at the documents themselves", "Зберете справжні питання й переглянете самі документи"),
          L("Fine-tune a model on the whole archive", "Донавчите модель на всьому архіві"),
          L("Build a graph of knowledge from all the letters", "Побудуєте граф знань з усіх листів"),
        ],
        "b",
        L("The questions show whether a search is needed at all, and the documents show whether they contain answers. The technology is chosen after that.", "Питання покажуть, чи потрібен пошук узагалі, а документи — чи є в них відповіді. Технологію обирають після цього."),
      ),
      q(
        "fin-aggregate",
        L("“Which topic do customers complain about the most?” over 50,000 letters. Why does ordinary RAG fail?", "«На що клієнти скаржаться найчастіше?» за 50 000 листів. Чому звичайний RAG не впорається?"),
        [
          L("Letters can't be turned into vectors", "Листи не можна перетворити на вектори"),
          L("The question contains no numbers or codes", "У питанні немає чисел чи кодів"),
          L("Customers write with mistakes", "Клієнти пишуть із помилками"),
          L("A few found letters don't represent all of them", "Кілька знайдених листів не відбивають усіх"),
        ],
        "d",
        L("All the letters have to be processed: label each with a topic in advance and count with an ordinary query. Search answers questions about a place, not about the whole.", "Треба обробити всі листи: заздалегідь позначити кожен темою й порахувати звичайним запитом. Пошук відповідає на питання про місце, а не про ціле."),
      ),
      q(
        "fin-agentic",
        L("How does agentic RAG differ from ordinary RAG?", "Чим агентний RAG відрізняється від звичайного?"),
        [
          L("The model itself decides whether to search, for what and how many times", "Модель сама вирішує, чи шукати, що саме й скільки разів"),
          L("The documents are kept without cutting into chunks", "Документи зберігаються без поділу на фрагменти"),
          L("The answers are given without links to sources", "Відповіді даються без посилань на джерела"),
          L("Each user gets a separate vector database with the documents of their own department", "Кожен користувач отримує окрему векторну базу з документами свого відділу"),
        ],
        "a",
        L("This helps with questions of several steps, but it's slower, dearer and less predictable. The number of steps has to be limited.", "Це допомагає з питаннями на кілька кроків, але повільніше, дорожче й менш передбачувано. Кількість кроків треба обмежувати."),
      ),
      q(
        "fin-diagnose",
        L("Recall@50 is 96%, recall@5 is 58%. What do you improve?", "Recall@50 — 96%, recall@5 — 58%. Що покращуєте?"),
        [
          L("The extraction of text from PDFs", "Витягування тексту з PDF"),
          L("The wording of the refusal", "Формулювання відмови"),
          L("The order: add a reranker", "Порядок: додаєте переранжувач"),
          L("The size of the embedding", "Розмір ембединга"),
        ],
        "c",
        L("The needed is among the candidates, but too low. Everything before this step works well enough.", "Потрібне є серед кандидатів, але надто низько. Усе до цього кроку працює достатньо добре."),
      ),
      q(
        "fin-table",
        L("Users ask about the prices and stock of 20,000 goods. Where should the answers come from?", "Користувачі питають про ціни й залишки 20 000 товарів. Звідки брати відповіді?"),
        [
          L("From chunks of a price list exported once a month", "Із фрагментів прайсу, вивантаженого раз на місяць"),
          L("From the knowledge of a fine-tuned model", "Зі знань донавченої моделі"),
          L("From photos of price tags with a multimodal search", "З фото цінників через мультимодальний пошук"),
          L("From a query to the database, called as a tool", "Із запиту до бази даних, викликаного як інструмент"),
        ],
        "d",
        L("Exact and changing values live in a database. RAG suits descriptions, rules and instructions, and both can be offered to one assistant.", "Точні й мінливі значення живуть у базі даних. RAG підходить для описів, правил та інструкцій, а одному асистентові можна дати обидва."),
      ),
      q(
        "fin-chunk-change",
        L("After increasing the chunks from 300 to 900 tokens, recall@5 grew. Is that enough to be pleased?", "Після збільшення фрагментів із 300 до 900 токенів recall@5 зріс. Чи досить цього, щоб радіти?"),
        [
          L("Yes, recall is the only thing that matters", "Так, важить лише recall"),
          L("No: compare with an equal budget of tokens", "Ні: порівнюйте за однакового бюджету токенів"),
          L("No: large chunks can't be embedded at all", "Ні: великі фрагменти взагалі не перетворити на вектори"),
          L("Yes, if the documents are in English", "Так, якщо документи англійською"),
        ],
        "b",
        L("Five chunks of 900 are three times more text than five of 300. A fair comparison is 5 × 900 with 15 × 300, together with the quality of the answers.", "П'ять фрагментів по 900 — утричі більше тексту, ніж п'ять по 300. Чесне порівняння — 5 × 900 з 15 × 300, і разом з якістю відповідей."),
      ),
      q(
        "fin-latency",
        L("An answer takes 6 seconds. What makes it feel faster without a loss of quality? Choose all that apply.", "Відповідь триває 6 секунд. Що зробить її швидшою на відчуття без втрати якості? Виберіть усі правильні варіанти."),
        [
          L("Showing the answer as it's being written", "Показувати відповідь у міру написання"),
          L("Turning off the filter on rights", "Вимкнути фільтр за правами"),
          L("Running the search by words and by meaning in parallel", "Запускати пошук за словами й за змістом паралельно"),
          L("Removing references to sources", "Прибрати посилання на джерела"),
        ],
        ["a", "c"],
        L("Measure each step first: usually it's the generation that takes the most, and there streaming changes the impression the most.", "Спершу виміряйте кожен крок: зазвичай найбільше забирає генерування, а там найсильніше враження змінює потокова видача."),
      ),
      q(
        "fin-multilingual",
        L("The documents are in English, and the questions are in Ukrainian. Which part of a hybrid search suffers the most?", "Документи англійською, а питання українською. Яка частина гібридного пошуку постраждає найбільше?"),
        [
          L("Search by words: there are almost no common words", "Пошук за словами: спільних слів майже немає"),
          L("Search by meaning with a multilingual model", "Пошук за змістом із багатомовною моделлю"),
          L("The filter by date and by rights", "Фільтр за датою та правами"),
          L("Merging the lists with RRF", "Об'єднання списків через RRF"),
        ],
        "a",
        L("Only codes and names will match. It helps to translate the question into the language of the documents before searching by words.", "Збігатимуться лише коди й назви. Допомагає переклад питання мовою документів перед пошуком за словами."),
      ),
      q(
        "fin-old-version",
        L("The assistant quotes rules from 2023, although there are new ones. What's the most reliable solution?", "Асистент цитує правила 2023 року, хоча є нові. Яке рішення найнадійніше?"),
        [
          L("Asking the model to prefer something fresher", "Просити модель віддавати перевагу свіжішому"),
          L("Adding the word “new” to each question", "Додавати слово «нові» до кожного питання"),
          L("Marking versions and searching only among those in force", "Позначати версії й шукати лише серед чинних"),
          L("Increasing the number of chunks in the prompt", "Збільшити кількість фрагментів у промпті"),
        ],
        "c",
        L("A filter on metadata works always, and a request in the prompt only if both versions were found.", "Фільтр за метаданими працює завжди, а прохання в промпті — лише якщо знайдено обидві версії."),
      ),
      q(
        "fin-graph",
        L("When does it make sense to think about GraphRAG?", "Коли варто подумати про GraphRAG?"),
        [
          L("When there are fewer than a hundred documents", "Коли документів менш ніж сто"),
          L("When answers need links between many documents, and simpler ways aren't enough", "Коли відповідям потрібні зв'язки між багатьма документами, а простішого замало"),
          L("When users ask about codes of errors", "Коли користувачі питають про коди помилок"),
          L("Right from the first version, so as not to have to redo the whole system for it later", "Одразу з першої версії, щоб потім не довелося переробляти під нього всю систему цілком"),
        ],
        "b",
        L("Building a graph with a model is dear and has to be repeated when documents change. For most tasks hybrid search with reranking is enough.", "Побудова графа за допомогою моделі дорога, і її треба повторювати, коли документи змінюються. Для більшості завдань досить гібридного пошуку з переранжуванням."),
      ),
    ]),
  ],
};
