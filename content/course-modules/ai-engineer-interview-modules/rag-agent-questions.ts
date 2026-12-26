import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RAG_HEAD = py`import math
import re
from collections import Counter

DOCS = {
    "delivery.md": """Delivery takes from thirty to sixty minutes. In the rain it may take up to ninety minutes.


The courier calls when the order is at the door. Delivery costs 60 hryvnias.""",
    "refunds.md": """If the order is late by more than thirty minutes, we return the cost of delivery.

If a dish is cold or spoiled, send a photo within two hours, and we'll return the money for it.
   
""",
    "bonuses.md": "You get one bonus for every ten hryvnias. Bonuses are valid for a year.",
}
REFUSAL = {"text": "I don't know", "sources": []}

COMMON = set("a an and any are at do does for from get how i if in is it much my of or the to we what when where who will you".split())

def words(text):
    """The words without the most common ones and without the plural "s"."""
    found = [word for word in re.findall(r"[a-z0-9]+", text.lower()) if word not in COMMON]
    return [word[:-1] if len(word) > 3 and word.endswith("s") else word for word in found]

def prompt(question, passages):
    listed = "\n".join(f"[{number}] {text}" for number, text in enumerate(passages, 1))
    return f"Answer only from the passages and refer to them as [1].\n{listed}\nQuestion: {question}"
`;

const RAG_CHECKS = py`
prompts = []
def model(text):
    """Instead of a real model: it takes the passage with the greatest number of common words."""
    prompts.append(text)
    question = text.split("Question: ")[1]
    if "bonus" in question and "money" in question:
        return "Yes, 100 bonuses are 10 hryvnias."                   # invented, without a reference
    if "year" in question:
        return "A bonus is valid for a year [1][7]."                 # there's no such passage
    passages = dict(re.findall(r"\[(\d)\] (.*)", text))
    best = max(passages, key=lambda number: len(set(words(question)) & set(words(passages[number]))))
    return f"{passages[best]} [{best}]" + (f" See also [{3 - int(best)}] and [{best}]." if "photo" in question else "")

pairs = chunks(DOCS)
print("chunks:", len(pairs), [source for source, _ in pairs])
index = Index(pairs)
for question in ("How much does delivery cost?", "The dish is cold", "zebra"):
    print(f"{question}", [(round(score, 3), source, text[:20]) for score, source, text in index.search(question, 2)])
print("limits:", len(index.search("the order", 1)), len(index.search("the order", 10)))
for question in ("How much does delivery cost?", "Where do I send a photo if the order is cold?", "Can I change bonuses for money?", "Are bonuses valid for a year?", "Do you sell flowers?"):
    asked = len(prompts)
    print(f"{question} -> {answer(question, index, model)} | the model was called: {len(prompts) > asked}")

CASES = [
    ("How much does delivery cost?", "delivery.md"), ("The courier is late, will you return the cost?", "refunds.md"),
    ("The dish is cold", "refunds.md"), ("How many bonuses do I get for every order?", "bonuses.md"),
    ("Are bonuses valid for a year?", "bonuses.md"), ("My soup got here late, what now?", "refunds.md"),
    ("Do you sell flowers?", None), ("Who's the president of France?", None), ("What does the soup cost?", None),
]
print("evaluation:", evaluate(CASES, index, model))
print("one passage:", evaluate(CASES, index, model, k=1), evaluate(CASES[:1], index, model))
`;

const AGENT_HEAD = py`import json

DANGEROUS = {"refund", "delete"}
`;

const AGENT_CHECKS = py`
class Script:
    """Instead of a real model: it answers by a script and remembers what it was shown."""
    def __init__(self, *turns):
        self.turns, self.seen = turns, []

    def __call__(self, messages):
        self.seen.append([dict(message) for message in messages])
        if len(self.seen) > 20:
            raise RuntimeError("the agent doesn't stop")
        turn = self.turns[min(len(self.seen), len(self.turns)) - 1]
        return {"text": turn, "calls": []} if isinstance(turn, str) else {"text": "", "calls": [
            {"id": f"c{len(self.seen)}{number}", "name": name, "args": args} for number, (name, args) in enumerate(turn)
        ]}

done = []
def order(number):
    done.append(f"order {number}")
    return {"17": "cooking, 250 hryvnias"}[number]
def refund(number, amount):
    done.append(f"refund {amount}")
    return "returned"
TOOLS = {"refund": refund, "order": order}

def check(name, script, history=(), approve=lambda name, args: args["amount"] <= 300, limit=5):
    done.clear()
    history = list(history)
    size = len(history)
    try:
        result = run(script, TOOLS, history, "Where's my order?", approve, limit)
    except Exception as error:
        print(f"{name}: {type(error).__name__}: {error}")
        return None
    results = [message["text"] for message in result["messages"] if message["role"] == "tool"]
    print(f"{name}: {result['text']!r}, steps {result['steps']}, done {done}")
    print("   results:", results, "| the history is the same:", len(history) == size)
    return result

simple = Script([("order", {"number": "17"})], "It's being cooked.")
result = check("simple", simple, [{"role": "user", "text": "Hi"}, {"role": "assistant", "text": "Hello!", "calls": []}])
print("   roles:", [message["role"] for message in result["messages"]] if result else None, "| the model saw its own call:", any(message.get("calls") for message in simple.seen[-1]))
check("two calls", Script([("order", {"number": "17"}), ("refund", {"number": "17", "amount": 60})], "Done."))
check("no such order", Script([("order", {"number": "99"})], "I can't find it."))
check("no such tool", Script([("cancel", {"number": "17"})], "I can't do that."))
check("wrong arguments", Script([("order", {"id": 17})], [("order", {"number": "17"})], "It's being cooked."))
check("a large refund", Script([("refund", {"number": "17", "amount": 5000})], "A person will look at it."))
check("a repetition", Script([("order", {"number": "17"})], [("order", {"number": "17"})], "It's being cooked."))
check("in circles", Script([("order", {"number": "17"})]))
check("the limit", Script([("order", {"number": "17"})], "It's being cooked."), limit=1)
check("just enough", Script([("order", {"number": "17"})], "It's being cooked."), limit=2)
`;

export const ragAgentQuestionsModule: ModuleDef = {
  slug: "rag-agent-questions",
  title: L("RAG and agent questions", "Питання про RAG та агентів"),
  slides: [
    lecture("rag-answers", L("What's asked about RAG", "Що питають про RAG")),
    pyPractice({
      slug: "rag-in-half-an-hour",
      title: L("Practice: RAG in half an hour", "Практика: RAG за пів години"),
      starter: py`${RAG_HEAD}
def chunks(docs):
    # TODO
    return list(docs.items())

class Index:
    def __init__(self, pairs):
        self.pairs = pairs
        # TODO

    def search(self, question, k):
        # TODO
        return []

def answer(question, index, model, k=2, threshold=0.2):
    # TODO
    return REFUSAL

def evaluate(cases, index, model, k=2):
    # TODO
    return {"search": None, "answers": None, "refusals": None}

# ---- Checks: don't change the code below ----${RAG_CHECKS}`,
      solution: py`${RAG_HEAD}
def chunks(docs):
    return [
        (source, paragraph.strip())
        for source, text in docs.items() for paragraph in re.split(r"\n\s*\n", text) if paragraph.strip()
    ]

class Index:
    def __init__(self, pairs):
        self.pairs = pairs
        df = Counter(word for _, text in pairs for word in set(words(text)))
        self.idf = {word: math.log((1 + len(pairs)) / (1 + count)) + 1 for word, count in df.items()}
        self.vectors = [self.vector(text) for _, text in pairs]

    def vector(self, text):
        weights = {word: count * self.idf[word] for word, count in Counter(words(text)).items() if word in self.idf}
        length = math.sqrt(sum(weight**2 for weight in weights.values()))
        return {word: weight / length for word, weight in weights.items()}

    def search(self, question, k):
        asked = self.vector(question)
        scored = [
            (sum(weight * vector.get(word, 0) for word, weight in asked.items()), source, text)
            for vector, (source, text) in zip(self.vectors, self.pairs)
        ]
        # The sort is stable, so equal ones stay in the order of the chunks
        return sorted((item for item in scored if item[0] > 0), key=lambda item: -item[0])[:k]

def answer(question, index, model, k=2, threshold=0.2):
    found = index.search(question, k)
    if not found or found[0][0] < threshold:
        return REFUSAL
    text = model(prompt(question, [passage for _, _, passage in found]))
    references = [int(number) for number in re.findall(r"\[(\d+)\]", text)]
    if not references or not all(1 <= number <= len(found) for number in references):
        return REFUSAL
    return {"text": text, "sources": list(dict.fromkeys(found[number - 1][1] for number in references))}

def evaluate(cases, index, model, k=2):
    def share(results):
        return round(sum(results) / len(results), 2) if results else None
    known = [(question, source) for question, source in cases if source]
    return {
        "search": share([source in {found for _, found, _ in index.search(question, k)} for question, source in known]),
        "answers": share([source in answer(question, index, model, k)["sources"] for question, source in known]),
        "refusals": share([answer(question, index, model, k) == REFUSAL for question, source in cases if not source]),
    }

# ---- Checks: don't change the code below ----${RAG_CHECKS}`,
      expectedOutput: "chunks: 5 ['delivery.md', 'delivery.md', 'refunds.md', 'refunds.md', 'bonuses.md']\nHow much does delivery cost? [(0.414, 'delivery.md', 'The courier calls wh'), (0.378, 'refunds.md', 'If the order is late')]\nThe dish is cold [(0.433, 'refunds.md', 'If a dish is cold or')]\nzebra []\nlimits: 1 2\nHow much does delivery cost? -> {'text': 'The courier calls when the order is at the door. Delivery costs 60 hryvnias. [1]', 'sources': ['delivery.md']} | the model was called: True\nWhere do I send a photo if the order is cold? -> {'text': \"If a dish is cold or spoiled, send a photo within two hours, and we'll return the money for it. [1] See also [2] and [1].\", 'sources': ['refunds.md', 'delivery.md']} | the model was called: True\nCan I change bonuses for money? -> {'text': \"I don't know\", 'sources': []} | the model was called: True\nAre bonuses valid for a year? -> {'text': \"I don't know\", 'sources': []} | the model was called: True\nDo you sell flowers? -> {'text': \"I don't know\", 'sources': []} | the model was called: False\nevaluation: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67}\none passage: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67} {'search': 1.0, 'answers': 1.0, 'refusals': None}\n",
    }),
    lecture("agent-answers", L("What's asked about agents", "Що питають про агентів")),
    pyPractice({
      slug: "fix-the-agent",
      title: L("Practice: Fix the agent", "Практика: Полагодити агента"),
      starter: py`${AGENT_HEAD}
def run(model, tools, history, question, approve, limit=5):
    messages = history
    messages.append({"role": "user", "text": question})
    steps = 0
    while True:
        answer = model(messages)
        steps += 1
        if not answer["calls"]:
            messages.append({"role": "assistant", "text": answer["text"], "calls": []})
            return {"text": answer["text"], "steps": steps, "messages": messages}
        call = answer["calls"][0]
        result = tools[call["name"]](**call["args"])
        messages.append({"role": "tool", "id": call["id"], "text": result})

# ---- Checks: don't change the code below ----${AGENT_CHECKS}`,
      solution: py`${AGENT_HEAD}
def perform(call, tools, approve, already):
    name, args = call["name"], call["args"]
    if name not in tools:
        return f"error: there's no tool {name}, use: {', '.join(sorted(tools))}"
    key = name, json.dumps(args, sort_keys=True)
    if key in already:
        return "error: you've already done this, see the result above"
    already.add(key)
    try:
        if name in DANGEROUS and approve(name, args) is not True:
            return "error: a person has refused"
        return str(tools[name](**args))
    except Exception as error:                       # the model should see the error and correct itself
        return f"error: {error}"

def run(model, tools, history, question, approve, limit=5):
    messages = [*history, {"role": "user", "text": question}]      # a new list: the caller's one doesn't change
    already = set()
    for step in range(1, limit + 1):
        answer = model(messages)
        messages.append({"role": "assistant", "text": answer["text"], "calls": answer["calls"]})
        if not answer["calls"]:
            return {"text": answer["text"], "steps": step, "messages": messages}
        for call in answer["calls"]:
            messages.append({"role": "tool", "id": call["id"], "text": perform(call, tools, approve, already)})
    text = "I couldn't finish, I'm passing you to a person"
    messages.append({"role": "assistant", "text": text, "calls": []})
    return {"text": text, "steps": limit, "messages": messages}

# ---- Checks: don't change the code below ----${AGENT_CHECKS}`,
      expectedOutput: "simple: \"It's being cooked.\", steps 2, done ['order 17']\n   results: ['cooking, 250 hryvnias'] | the history is the same: True\n   roles: ['user', 'assistant', 'user', 'assistant', 'tool', 'assistant'] | the model saw its own call: True\ntwo calls: 'Done.', steps 2, done ['order 17', 'refund 60']\n   results: ['cooking, 250 hryvnias', 'returned'] | the history is the same: True\nno such order: \"I can't find it.\", steps 2, done ['order 99']\n   results: [\"error: '99'\"] | the history is the same: True\nno such tool: \"I can't do that.\", steps 2, done []\n   results: [\"error: there's no tool cancel, use: order, refund\"] | the history is the same: True\nwrong arguments: \"It's being cooked.\", steps 3, done ['order 17']\n   results: [\"error: order() got an unexpected keyword argument 'id'\", 'cooking, 250 hryvnias'] | the history is the same: True\na large refund: 'A person will look at it.', steps 2, done []\n   results: ['error: a person has refused'] | the history is the same: True\na repetition: \"It's being cooked.\", steps 3, done ['order 17']\n   results: ['cooking, 250 hryvnias', \"error: you've already done this, see the result above\"] | the history is the same: True\nin circles: \"I couldn't finish, I'm passing you to a person\", steps 5, done ['order 17']\n   results: ['cooking, 250 hryvnias', \"error: you've already done this, see the result above\", \"error: you've already done this, see the result above\", \"error: you've already done this, see the result above\", \"error: you've already done this, see the result above\"] | the history is the same: True\nthe limit: \"I couldn't finish, I'm passing you to a person\", steps 1, done ['order 17']\n   results: ['cooking, 250 hryvnias'] | the history is the same: True\njust enough: \"It's being cooked.\", steps 2, done ['order 17']\n   results: ['cooking, 250 hryvnias'] | the history is the same: True\n",
    }),
    quiz("rag-agent-quiz", L("Quiz: RAG and agent questions", "Квіз: Питання про RAG та агентів"), [
      q(
        "raq-search",
        L("The needed chunk is found in 60% of cases, and when it's found, 97% of answers are right. What should be improved?", "Потрібний чанк знаходиться в 60% випадків, а коли знайдено, 97% відповідей правильні. Що покращувати?"),
        [
          L("The model that writes the answers: take a stronger one", "Модель, яка пише відповіді: узяти сильнішу"),
          L("The instructions about the tone and the length of answers", "Вказівки про тон, стиль і бажану довжину відповідей"),
          L("The search: the chunks, the words, a reranker", "Пошук: чанки, пошук за словами, переранжування"),
          L("The interface, so that people would ask more briefly", "Інтерфейс, щоб люди питали коротше"),
        ],
        "c",
        L("Even a perfect model would raise the result from 58% to 60%. The search limits everything here.", "Навіть ідеальна модель підняла б результат із 58% до 60%. Тут усе обмежує пошук."),
      ),
      q(
        "raq-rights",
        L("Employees mustn't see other people's salaries. How should this be done in a RAG?", "Працівники не мають бачити чужих зарплат. Як це зробити в RAG?"),
        [
          L("Filter the documents by the user's rights in the search", "Фільтрувати документи за правами користувача в пошуку"),
          L("Write in the prompt that salaries are strictly confidential", "Написати в промпті великими літерами, що зарплати суворо конфіденційні"),
          L("Ask another model whether the answer is too frank", "Спитати іншу модель, чи відповідь не надто відверта"),
          L("Hide the name of the document from which the answer came", "Приховати назву документа, з якого взято відповідь"),
        ],
        "a",
        L("What didn't get into the prompt can't get out. All the rest are requests which can be bypassed.", "Що не потрапило в промпт, те й не вийде назовні. Решта — прохання, які можна обійти."),
      ),
      q(
        "raq-million",
        L("The company has 12 short instructions, 30 pages in total. What would you offer for answers to questions about them?", "У компанії 12 коротких інструкцій, разом 30 сторінок. Що запропонувати для відповідей на питання про них?"),
        [
          L("A vector database with HNSW and a separate reranker", "Векторну базу з HNSW і окремий переранжувальник"),
          L("Fine-tuning of an open model on these instructions", "Донавчання відкритої моделі на цих інструкціях"),
          L("Several agents, one for each of the instructions", "Кілька агентів, по одному на кожну інструкцію"),
          L("All of it in the prompt, with a cache", "Усе одразу в промпт, із кешем"),
        ],
        "d",
        L("30 pages are about 20 thousand tokens. A simple solution is easier to build, check and update.", "30 сторінок — це близько 20 тисяч токенів. Просте рішення легше зробити, перевірити й оновити."),
      ),
      q(
        "raq-agent",
        L("Each request goes through the same five steps in the same order. Is an agent needed?", "Кожен запит проходить ті самі п'ять кроків у тому самому порядку. Чи потрібен агент?"),
        [
          L("Yes, since there are more than three steps in the process", "Так, бо в процесі більше трьох кроків"),
          L("No: an ordinary chain in code is cheaper and more reliable", "Ні: звичайний ланцюжок у коді дешевший і надійніший"),
          L("Yes, because otherwise a model can't be used in the steps", "Так, бо інакше в кроках не можна використати модель"),
          L("No, as agents aren't allowed to work with clients' requests", "Ні, бо агентам не можна працювати із запитами клієнтів"),
        ],
        "b",
        L("An agent is needed when the order isn't known in advance. A model can be called from ordinary code too.", "Агент потрібен, коли порядок невідомий заздалегідь. Модель можна викликати й зі звичайного коду."),
      ),
      q(
        "raq-circles",
        L("In the trace an agent calls the same search with the same words six times. What's the most probable reason?", "У трасуванні агент шість разів викликає той самий пошук із тими самими словами. Яка причина найімовірніша?"),
        [
          L("The provider charges for each call and so repeats it itself several times", "Провайдер бере плату за кожен виклик і тому сам його повторює"),
          L("The model has too much memory of earlier conversations", "Модель має забагато пам'яті про попередні розмови"),
          L("The tool returns nothing useful and doesn't say what to do", "Інструмент не дає нічого корисного й не каже, що робити"),
          L("The user has pressed the button six times in a row", "Користувач шість разів поспіль натиснув кнопку"),
        ],
        "c",
        L("“Nothing found, try fewer words” helps more than an empty list. And the limit protects from the rest.", "«Нічого не знайдено, спробуйте менше слів» допомагає більше, ніж порожній список. А від решти захищає ліміт."),
      ),
      q(
        "raq-leak",
        L("An agent reads incoming letters and has access to the client database. What reduces the danger of a leak? Choose all that apply.", "Агент читає вхідні листи й має доступ до бази клієнтів. Що зменшує небезпеку витоку? Виберіть усі правильні варіанти."),
        [
          L("Taking away its ability to send data to arbitrary addresses", "Забрати можливість надсилати дані на довільні адреси"),
          L("Asking it politely not to obey the letters of strangers", "Ввічливо попросити не слухатися листів незнайомців"),
          L("Choosing a model with the longest possible context", "Обрати модель із якнайдовшим контекстом"),
          L("Giving it only the records of the client who has written", "Давати лише записи того клієнта, який написав"),
        ],
        ["a", "d"],
        L("Assume that an injection will work one day, and limit what it can achieve.", "Вважайте, що одного дня ін'єкція спрацює, і обмежуйте те, чого вона досягне."),
      ),
    ]),
  ],
};
