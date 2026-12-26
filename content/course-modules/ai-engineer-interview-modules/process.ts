import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const VACANCY_HEAD = py`import re
from collections import Counter

SKILLS = {
    "agents": ["agent", "agentic"], "docker": ["docker"], "evaluation": ["evaluation", "evals"], "fastapi": ["fastapi"],
    "kubernetes": ["kubernetes", "k8s"], "llm": ["llm", "large language model"], "python": ["python"],
    "pytorch": ["pytorch", "torch"], "rag": ["rag", "retrieval-augmented generation"], "sql": ["sql", "postgresql"],
}
NOT_NEEDED = re.compile(r"not (?:needed|required)|no experience", re.IGNORECASE)
`;

const VACANCY_CHECKS = py`
print("found:", find("LLMs and Agents in PYTHON (PyTorch); storage, NoSQL, k8s!"))
print("nothing:", find("We love coffee and fragments of torches."))

STARTUP = """
AI Engineer in a startup. We use Python a lot.
Required:
- Python and FastAPI
- two years with LLMs, RAG
- PyTorch is not required
Nice to have:
- Docker, Python
- evals of agents
"""
BANK = """Senior engineer
  REQUIRED:
- SQL (PostgreSQL), Python
- Kubernetes
- retrieval-augmented generation
Nice to have:
- agentic systems, evaluation
"""
AGENCY = """
Required:
- large language models
- agents
"""
print(read(STARTUP))
print(read(BANK))
VACANCIES = {"startup": STARTUP, "bank": BANK, "agency": AGENCY, "friends": "Just come over!"}
ME = {"python", "llm", "rag", "sql"}
for name, text in VACANCIES.items():
    print(f"{name}:", fit(text, ME))
print("rank:", rank(VACANCIES, ME))
print("learn:", learn_first(VACANCIES, ME))
print("everything's known:", learn_first(VACANCIES, set(SKILLS)))
`;

const DECK_HEAD = py`import random

PAUSES = [1, 2, 4, 8, 16]
`;

const DECK_CHECKS = py`
deck = Deck({"What's RAG?": 3, "What's the GIL?": 1, "Why isn't accuracy enough?": 3, "What's a KV cache?": 2}, interview=20)
print("day 1:", deck.today(1, 3))
for question, good in (("What's RAG?", True), ("What's the GIL?", False), ("What's a KV cache?", True)):
    deck.answer(question, good, 1)
for day in (1, 2, 3):
    print(f"day {day}:", deck.today(day, 10))
print("known:", deck.known(), "| weak:", deck.weak())
for day in (3, 7):
    deck.answer("What's RAG?", True, day)
print("known:", deck.known(), "| the next time for RAG:", [day for day in range(1, 21) if "What's RAG?" in deck.today(day, 10)][:1])
deck.answer("What's RAG?", True, 15)
print("before the interview:", [day for day in range(1, 21) if "What's RAG?" in deck.today(day, 10)][:1])
deck.answer("What's RAG?", True, 19)
print("finished:", "What's RAG?" not in deck.today(20, 10))

def person(seed, memory):
    """Remembers better what has already been repeated."""
    rng, times = random.Random(seed), {}
    def answer(question, day):
        times[question] = times.get(question, 0) + 1
        return rng.random() < min(0.95, memory + 0.15 * times[question])
    return answer

QUESTIONS = {f"question {number:02}": 3 if number < 5 else 1 for number in range(40)}
for limit in (5, 10, 20):
    deck = Deck(QUESTIONS, interview=29)
    load = prepare(deck, person(12, 0.4), limit)
    print(f"{limit} a day: known {deck.known():.0%}, answers {sum(load)}, the first and the last week: {load[:7]} {load[-7:]}")
deck = Deck(QUESTIONS, interview=3)
print("two days before:", prepare(deck, person(12, 0.4), 40), deck.known(), deck.weak(2))
`;

export const processModule: ModuleDef = {
  slug: "interview-process",
  title: L("How interviews work", "Як влаштовані співбесіди"),
  slides: [
    lecture("how-interviews-go", L("Roles, stages and a plan", "Ролі, етапи й план")),
    pyPractice({
      slug: "match-a-vacancy",
      title: L("Practice: What do vacancies ask for?", "Практика: Чого хочуть вакансії?"),
      starter: py`${VACANCY_HEAD}
def find(text):
    # TODO
    return []

def read(vacancy):
    # TODO
    return {"required": [], "nice": []}

def fit(vacancy, known):
    # TODO
    return {"score": 0.0, "missing": []}

def rank(vacancies, known):
    # TODO
    return []

def learn_first(vacancies, known, n=3):
    # TODO
    return []

# ---- Checks: don't change the code below ----${VACANCY_CHECKS}`,
      solution: py`${VACANCY_HEAD}
def find(text):
    return sorted(
        skill for skill, spellings in SKILLS.items()
        if any(re.search(rf"(?<!\w){re.escape(spelling)}s?(?!\w)", text, re.IGNORECASE) for spelling in spellings)
    )

def read(vacancy):
    found, current = {"required": set(), "nice": set()}, None
    for line in vacancy.splitlines():
        heading = line.strip().lower()
        if heading == "required:":
            current = "required"
        elif heading == "nice to have:":
            current = "nice"
        elif current and not NOT_NEEDED.search(line):
            found[current].update(find(line))
    return {"required": sorted(found["required"]), "nice": sorted(found["nice"] - found["required"])}

def points(vacancy):
    asked = read(vacancy)
    return {skill: 2 for skill in asked["required"]} | {skill: 1 for skill in asked["nice"]}

def fit(vacancy, known):
    asked = points(vacancy)
    got = sum(value for skill, value in asked.items() if skill in known)
    missing = [skill for skill, value in asked.items() if value == 2 and skill not in known]
    return {"score": round(got / sum(asked.values()), 2) if asked else 1.0, "missing": missing}

def rank(vacancies, known):
    scores = [(name, fit(text, known)["score"]) for name, text in vacancies.items()]
    return sorted(scores, key=lambda pair: (-pair[1], pair[0]))

def learn_first(vacancies, known, n=3):
    total = Counter()
    for text in vacancies.values():
        total.update({skill: value for skill, value in points(text).items() if skill not in known})
    return sorted(total.items(), key=lambda pair: (-pair[1], pair[0]))[:n]

# ---- Checks: don't change the code below ----${VACANCY_CHECKS}`,
      expectedOutput: "found: ['agents', 'kubernetes', 'llm', 'python', 'pytorch']\nnothing: []\n{'required': ['fastapi', 'llm', 'python', 'rag'], 'nice': ['agents', 'docker', 'evaluation']}\n{'required': ['kubernetes', 'python', 'rag', 'sql'], 'nice': ['agents', 'evaluation']}\nstartup: {'score': 0.55, 'missing': ['fastapi']}\nbank: {'score': 0.6, 'missing': ['kubernetes']}\nagency: {'score': 0.5, 'missing': ['agents']}\nfriends: {'score': 1.0, 'missing': []}\nrank: [('friends', 1.0), ('bank', 0.6), ('startup', 0.55), ('agency', 0.5)]\nlearn: [('agents', 4), ('evaluation', 2), ('fastapi', 2)]\neverything's known: []\n",
    }),
    lecture("answering-well", L("How to answer", "Як відповідати")),
    pyPractice({
      slug: "repeat-questions",
      title: L("Practice: What to repeat today", "Практика: Що повторити сьогодні"),
      starter: py`${DECK_HEAD}
class Deck:
    def __init__(self, questions, interview):
        self.questions, self.interview = questions, interview
        # TODO: a box, the next day and the bad answers for each question

    def today(self, day, limit):
        # TODO
        return list(self.questions)[:limit]

    def answer(self, question, good, day):
        # TODO
        pass

    def known(self):
        # TODO
        return 0.0

    def weak(self, n=3):
        # TODO
        return []

def prepare(deck, person, limit):
    # TODO
    return []

# ---- Checks: don't change the code below ----${DECK_CHECKS}`,
      solution: py`${DECK_HEAD}
class Deck:
    def __init__(self, questions, interview):
        self.questions, self.interview = questions, interview
        self.box = dict.fromkeys(questions, 0)
        self.due = dict.fromkeys(questions, 1)
        self.bad = dict.fromkeys(questions, 0)

    def today(self, day, limit):
        waiting = [question for question, due in self.due.items() if due is not None and due <= day]
        waiting.sort(key=lambda question: (-self.questions[question], self.box[question], self.due[question], question))
        return waiting[:limit]

    def answer(self, question, good, day):
        self.box[question] = min(4, self.box[question] + 1) if good else 0
        self.bad[question] += not good
        due = day + PAUSES[self.box[question]]
        if due >= self.interview:
            due = self.interview - 1 if self.interview - 1 > day else None
        self.due[question] = due

    def known(self):
        good = sum(weight for question, weight in self.questions.items() if self.box[question] >= 2)
        return round(good / sum(self.questions.values()), 2)

    def weak(self, n=3):
        return sorted((question for question, bad in self.bad.items() if bad), key=lambda question: (-self.bad[question], question))[:n]

def prepare(deck, person, limit):
    load = []
    for day in range(1, deck.interview):
        questions = deck.today(day, limit)
        for question in questions:
            deck.answer(question, person(question, day), day)
        load.append(len(questions))
    return load

# ---- Checks: don't change the code below ----${DECK_CHECKS}`,
      expectedOutput: "day 1: [\"What's RAG?\", \"Why isn't accuracy enough?\", \"What's a KV cache?\"]\nday 1: [\"Why isn't accuracy enough?\"]\nday 2: [\"Why isn't accuracy enough?\", \"What's the GIL?\"]\nday 3: [\"Why isn't accuracy enough?\", \"What's RAG?\", \"What's a KV cache?\", \"What's the GIL?\"]\nknown: 0.0 | weak: [\"What's the GIL?\"]\nknown: 0.33 | the next time for RAG: [15]\nbefore the interview: [19]\nfinished: True\n5 a day: known 88%, answers 140, the first and the last week: [5, 5, 5, 5, 5, 5, 5] [5, 5, 5, 5, 5, 5, 5]\n10 a day: known 94%, answers 219, the first and the last week: [10, 10, 10, 10, 10, 10, 10] [5, 2, 7, 6, 1, 2, 10]\n20 a day: known 98%, answers 224, the first and the last week: [20, 20, 20, 20, 18, 8, 6] [0, 2, 2, 0, 0, 0, 20]\ntwo days before: [40, 40] 0.54 ['question 08', 'question 09']\n",
    }),
    quiz("process-quiz", L("Quiz: How interviews work", "Квіз: Як влаштовані співбесіди"), [
      q(
        "prc-role",
        L("A vacancy is called “AI Engineer”, and the text says “train recommendation models, run experiments, improve metrics”. What should you prepare for the most?", "Вакансія називається «AI Engineer», а в тексті: «навчати рекомендаційні моделі, проводити експерименти, покращувати метрики». До чого готуватися найбільше?"),
        [
          L("Prompts, agents and calls to a provider's API", "До промптів, агентів і викликів API провайдера"),
          L("Machine learning, metrics and statistics", "До машинного навчання, метрик і статистики"),
          L("Setting up clusters and graphics cards for others", "До налаштування кластерів і відеокарт для інших"),
          L("Nothing in particular, as the name says it all", "Ні до чого особливого, бо назва каже все сама"),
        ],
        "b",
        L("The text describes the work of an ML engineer. The duties matter, and not the title.", "Текст описує роботу ML-інженера. Важать обов'язки, а не назва."),
      ),
      q(
        "prc-funnel",
        L("Out of 40 letters, 2 were answered, and both conversations went well. What should be improved first?", "Із 40 листів відповіли на 2, і обидві розмови пройшли добре. Що покращувати передусім?"),
        [
          L("The solving of difficult algorithmic tasks", "Розв'язання складних алгоритмічних задач"),
          L("The knowledge of transformers' mathematics", "Знання математики трансформерів"),
          L("The speed of typing during live coding", "Швидкість набору під час кодування наживо"),
          L("The CV and the choice of vacancies", "Резюме та вибір вакансій"),
        ],
        "d",
        L("The narrowest place is the first stage. The rest can't be improved until there are conversations.", "Найвужче місце — перший етап. Решту не покращити, доки немає розмов."),
      ),
      q(
        "prc-assistant",
        L("It isn't clear whether an AI assistant may be used at the coding stage. What should you do?", "Незрозуміло, чи можна на етапі кодування користуватися ШІ-асистентом. Що робити?"),
        [
          L("Ask the recruiter in advance and keep to the answer", "Спитати рекрутера заздалегідь і дотриматися відповіді"),
          L("Use it, and say so only if somebody notices the hints", "Користуватися й зізнатися, лише якщо хтось помітить підказки"),
          L("Open it on a second screen, in case the task is hard", "Відкрити його на другому екрані, раптом задача буде складна"),
          L("Refuse the stage, since such rules must be the same for all", "Відмовитися від етапу, бо такі правила мають бути однакові для всіх"),
        ],
        "a",
        L("Companies have different rules. Hidden use costs an offer, and a question costs nothing.", "Правила в компаній різні. Приховане використання коштує пропозиції, а питання не коштує нічого."),
      ),
      q(
        "prc-order",
        L("You're asked, “What is overfitting?” Which beginning is the best?", "Вас питають: «Що таке перенавчання?» Який початок найкращий?"),
        [
          L("“I'd like to begin with the history of statistics…”", "«Я почну, мабуть, з історії статистики…»"),
          L("“Well, there's dropout, regularization, early stopping…”", "«Ну, є dropout, регуляризація, рання зупинка…»"),
          L("“The model has memorized the examples and does badly on new ones”", "«Модель запам'ятала приклади й погано працює на нових»"),
          L("“It's a very broad topic, and everyone understands it in their own way”", "«Це дуже широка тема, і кожен фахівець розуміє її трохи по-своєму»"),
        ],
        "c",
        L("First the answer itself, then the reason, an example and the limits. A list of remedies isn't a definition.", "Спершу сама відповідь, потім причина, приклад і межі. Перелік засобів — це не визначення."),
      ),
      q(
        "prc-unknown",
        L("You haven't worked with the technology you're asked about. Which answer is the best?", "Ви не працювали з технологією, про яку питають. Яка відповідь найкраща?"),
        [
          L("A confident story about it, without mentioning that you have any doubts", "Упевнена розповідь про неї без жодної згадки про те, що у вас є сумніви"),
          L("An honest “I haven't worked with it”, then a guess and how to check it", "Чесне «досвіду з нею не маю», далі припущення і як його перевірити"),
          L("A change of the subject to what you know very well", "Зміна теми на те, що ви знаєте дуже добре"),
          L("Silence, until the interviewer moves on to the next question", "Мовчання, доки людина навпроти не перейде до наступного питання"),
        ],
        "b",
        L("Nobody knows everything. What's checked is whether you separate knowledge from guesses.", "Усього не знає ніхто. Перевіряють, чи відрізняєте ви знання від здогадів."),
      ),
      q(
        "prc-depends",
        L("“Which is better, RAG or fine-tuning?” Which answers are good? Choose all that apply.", "«Що краще, RAG чи донавчання?» Які відповіді добрі? Виберіть усі правильні варіанти."),
        [
          L("“It depends.”", "«Залежить»."),
          L("“RAG for facts that change, fine-tuning for style and form”", "«RAG для фактів, які змінюються, донавчання для стилю й форми»"),
          L("“Fine-tuning, because it's more modern and more serious”", "«Донавчання, бо це сучасніше й серйозніше»"),
          L("“What's the task: do we lack knowledge or behaviour?”", "«Яке завдання: нам бракує знань чи поведінки?»"),
        ],
        ["b", "d"],
        L("“It depends” becomes an answer only when you say what it depends on.", "«Залежить» стає відповіддю, лише коли ви кажете, від чого саме."),
      ),
    ]),
  ],
};
