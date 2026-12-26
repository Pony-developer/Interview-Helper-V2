import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BUDGET_HEAD = py`from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Part:
    name: str
    text: str
    priority: int      # 1 is required, then 2, 3...
    cut: bool = False  # may the text be shortened?

def count_tokens(text):
    """A rough count, one token for every 4 bytes. A real one comes from the provider."""
    return -(-len(text.encode()) // 4)

MARK = " […]"
`;

const BUDGET_CHECKS = py`
print(repr(cut_text("one two three four five", 4)), repr(cut_text("one two three", 100)), repr(cut_text("incomprehensibilities", 3)))
same = cut_text("слово " * 50, 40)
print("Ukrainian:", len(same.split()) - 1, "words | English:", len(cut_text("words " * 50, 40).split()) - 1, "words in 40 tokens")

parts = [
    Part("system", "You help the customers of a shop. " * 4, 1),
    Part("rules", "Refunds are possible within 30 days. " * 10, 2),
    Part("history", "The customer asked about a delivery to Lviv. " * 20, 4, cut=True),
    Part("order", "Order 1042, two lamps, sent on Monday. " * 3, 3),
    Part("question", "Where is my order?", 1),
]
for window in (1000, 400, 250, 160, 90):
    chosen, dropped = fit(parts, window, answer=50)
    used = sum(count_tokens(p.text) for p in chosen)
    print(f"{window}: {[p.name for p in chosen]} dropped {dropped}, {used} of {window - 50}")

chosen, _ = fit(parts, 250, answer=50)
print("shortened:", chosen[2].text[:30], "...", chosen[2].text[-15:])
print("the parts themselves haven't changed:", len(parts[2].text) == 900)
small = [Part("must", "x" * 40, 1), Part("big", "x" * 400, 2), Part("small", "x" * 40, 3)]
print("a small one may fit after a big one:", [p.name for p in fit(small, 40, answer=10)[0]])
try:
    fit(parts, 70, answer=50)
except ValueError as error:
    print("ValueError:", error)
`;

const VOTE_HEAD = py`import random
import re
from collections import Counter
from dataclasses import dataclass

@dataclass
class Vote:
    answer: str | None
    share: float   # the share of the winner among all the requests made
    asked: int
`;

const VOTE_CHECKS = py`
for text in ["17 + 25 = 42.\nAnswer: 42", "Answer: 41\nLet me check that again.\nanswer:  1,200. ", "**Answer:** Kyiv", "I'm not sure."]:
    print(final_answer(text))

class Script:
    def __init__(self, *answers):
        self.answers = list(answers)
    def __call__(self, question):
        return "Thinking...\nAnswer: " + self.answers.pop(0)

print(ask_several(Script("5", "5", "5", "5"), "2 + 3?", most=5))
print(ask_several(Script("5", "6", "5", "6", "5"), "2 + 3?", most=5))
print(ask_several(Script("1", "2", "3", "4", "5"), "2 + 3?", most=5))
print("no answer in time:", ask_several(lambda question: "Hmm.", "2 + 3?", most=3))

class Unsure:
    """Is right with the probability right. A stubborn one makes the same mistake each time."""
    def __init__(self, right, stubborn, seed=0):
        self.right, self.stubborn, self.random = right, stubborn, random.Random(seed)
    def __call__(self, question):
        if self.random.random() < self.right:
            return "Answer: yes"
        return "Answer: " + ("no" if self.stubborn else self.random.choice(["no", "maybe", "later"]))

for right, stubborn in [(0.6, False), (0.6, True), (0.4, True)]:
    for most in (1, 9):
        model = Unsure(right, stubborn)
        votes = [ask_several(model, "?", most, least=0) for _ in range(1000)]
        good = sum(v.answer == "yes" for v in votes) / 1000
        print(f"right {right:.0%}, {'one' if stubborn else 'different'} wrong answer(s), up to {most}: {good:.0%} are right, {sum(v.asked for v in votes) / 1000:.1f} requests")
`;

export const modelsModule: ModuleDef = {
  slug: "how-models-answer",
  title: L("How a model answers", "Як відповідає модель"),
  slides: [
    lecture("what-an-llm-does", L("What an LLM does with your request", "Що LLM робить із вашим запитом")),
    pyPractice({
      slug: "context-budget",
      title: L("Practice: A budget for the context", "Практика: Бюджет контексту"),
      starter: py`${BUDGET_HEAD}
def cut_text(text, limit):
    """The most whole words from the start, with MARK at the end, in at most limit tokens.
    A text that fits is returned as it is; if not even one word fits, return ""."""
    # TODO
    return text

def fit(parts, window, answer):
    """Choose the parts for a window of tokens where answer tokens are left for the reply.
    Returns (chosen parts in their first order, names of those left out)."""
    # TODO
    return list(parts), []

# ---- Checks: don't change the code below ----${BUDGET_CHECKS}`,
      solution: py`${BUDGET_HEAD}
def cut_text(text, limit):
    """The most whole words from the start, with MARK at the end, in at most limit tokens.
    A text that fits is returned as it is; if not even one word fits, return ""."""
    if count_tokens(text) <= limit:
        return text
    words = text.split()
    while words and count_tokens(" ".join(words) + MARK) > limit:
        words.pop()
    return " ".join(words) + MARK if words else ""

def fit(parts, window, answer):
    """Choose the parts for a window of tokens where answer tokens are left for the reply.
    Returns (chosen parts in their first order, names of those left out)."""
    left = window - answer
    required = sum(count_tokens(p.text) for p in parts if p.priority == 1)
    if required > left:
        raise ValueError(f"the required parts need {required} tokens, there are {left}")
    left -= required
    chosen = {i: p for i, p in enumerate(parts) if p.priority == 1}
    for i, part in sorted(enumerate(parts), key=lambda pair: pair[1].priority):
        if part.priority == 1:
            continue
        if part.cut:
            part = replace(part, text=cut_text(part.text, left))
        size = count_tokens(part.text)
        if part.text and size <= left:
            chosen[i] = part
            left -= size
    return [chosen[i] for i in sorted(chosen)], [p.name for i, p in enumerate(parts) if i not in chosen]

# ---- Checks: don't change the code below ----${BUDGET_CHECKS}`,
      expectedOutput: "'one two […]' 'one two three' ''\nUkrainian: 14 words | English: 25 words in 40 tokens\n1000: ['system', 'rules', 'history', 'order', 'question'] dropped [], 387 of 950\n400: ['system', 'rules', 'history', 'order', 'question'] dropped [], 350 of 350\n250: ['system', 'rules', 'history', 'order', 'question'] dropped [], 198 of 200\n160: ['system', 'history', 'order', 'question'] dropped ['rules'], 109 of 110\n90: ['system', 'question'] dropped ['rules', 'history', 'order'], 39 of 40\nshortened: The customer asked about a del ... o Lviv. The […]\nthe parts themselves haven't changed: True\na small one may fit after a big one: ['must', 'small']\nValueError: the required parts need 39 tokens, there are 20\n",
    }),
    lecture("tokens-and-context", L("Tokens, the context window and randomness", "Токени, контекстне вікно та випадковість")),
    pyPractice({
      slug: "ask-several-times",
      title: L("Practice: Ask several times", "Практика: Запитати кілька разів"),
      starter: py`${VOTE_HEAD}
def final_answer(text):
    """What follows the last "Answer:", in lower case, without asterisks, commas inside numbers and a full stop at the end.
    None if there's no such line."""
    # TODO
    return text

def ask_several(ask, question, most, least=0.5):
    """Ask up to most times and take the most common final answer."""
    # TODO
    return Vote(final_answer(ask(question)), 1.0, 1)

# ---- Checks: don't change the code below ----${VOTE_CHECKS}`,
      solution: py`${VOTE_HEAD}
def final_answer(text):
    """What follows the last "Answer:", in lower case, without asterisks, commas inside numbers and a full stop at the end.
    None if there's no such line."""
    found = re.findall(r"^answer:(.*)$", text.replace("*", ""), re.IGNORECASE | re.MULTILINE)
    if not found:
        return None
    answer = found[-1].strip().rstrip(".").lower()
    return re.sub(r"(?<=\d),(?=\d)", "", answer)

def ask_several(ask, question, most, least=0.5):
    """Ask up to most times and take the most common final answer."""
    votes = Counter()
    asked = 0
    while asked < most:
        answer = final_answer(ask(question))
        asked += 1
        if answer is not None:
            votes[answer] += 1
        top = [count for _, count in votes.most_common(2)] + [0, 0]
        if top[0] - top[1] > most - asked:
            break
    if not votes:
        return Vote(None, 0.0, asked)
    answer, count = votes.most_common(1)[0]
    share = count / asked
    return Vote(answer if share >= least else None, share, asked)

# ---- Checks: don't change the code below ----${VOTE_CHECKS}`,
      expectedOutput: "42\n1200\nkyiv\nNone\nVote(answer='5', share=1.0, asked=3)\nVote(answer='5', share=0.6, asked=5)\nVote(answer=None, share=0.2, asked=5)\nno answer in time: Vote(answer=None, share=0.0, asked=3)\nright 60%, different wrong answer(s), up to 1: 60% are right, 1.0 requests\nright 60%, different wrong answer(s), up to 9: 92% are right, 7.4 requests\nright 60%, one wrong answer(s), up to 1: 60% are right, 1.0 requests\nright 60%, one wrong answer(s), up to 9: 72% are right, 7.4 requests\nright 40%, one wrong answer(s), up to 1: 40% are right, 1.0 requests\nright 40%, one wrong answer(s), up to 9: 25% are right, 7.3 requests\n",
    }),
    quiz("how-models-answer-quiz", L("Quiz: How a model answers", "Квіз: Як відповідає модель"), [
      q(
        "llm-stateless",
        L("In the second message a user writes “make it shorter”, and the model asks “make what shorter?”. What's the most likely reason?", "У другому повідомленні користувач пише «зроби коротше», а модель питає «що саме зробити коротшим?». Яка найімовірніша причина?"),
        [
          L("The temperature of the second request was higher than that of the first one", "Температура другого запиту була вищою, ніж першого"),
          L("The model hasn't been trained on dialogues between people in this language", "Модель не навчали на діалогах між людьми цією мовою"),
          L("The app sent only the new message, without the earlier ones", "Застосунок надіслав лише нове повідомлення, без попередніх"),
          L("The provider deleted the first answer to free the context window", "Провайдер видалив першу відповідь, щоб звільнити контекстне вікно"),
        ],
        "c",
        L("A model keeps nothing between requests. Everything it should know has to be in the request: the instructions, the earlier messages and the data.", "Модель нічого не зберігає між запитами. Усе, що їй потрібно знати, має бути в запиті: інструкції, попередні повідомлення та дані."),
      ),
      q(
        "llm-cutoff",
        L("Users ask an assistant about this morning's exchange rate. What should the developer do?", "Користувачі питають асистента про сьогоднішній ранковий курс валют. Що має зробити розробник?"),
        [
          L("Get the rate from a service and put it into the request", "Отримати курс із сервісу й додати його в запит"),
          L("Ask the model to answer only if it's completely sure about the rate", "Попросити модель відповідати, лише якщо вона цілком певна щодо курсу"),
          L("Choose the largest model, because it knows more than the others do", "Обрати найбільшу модель, адже вона знає більше за інші"),
          L("Lower the temperature to zero so that the model doesn't invent rates", "Знизити температуру до нуля, щоб модель не вигадувала курсів"),
        ],
        "a",
        L("The model's knowledge ends at the date of its training data. Neither its size nor its settings bring fresh facts; only the request can.", "Знання моделі закінчуються на даті її навчальних даних. Свіжих фактів не додасть ні розмір, ні налаштування, лише сам запит."),
      ),
      q(
        "llm-window",
        L("The window is 200,000 tokens and the request takes 199,000. What follows?", "Вікно має 200 000 токенів, а запит займає 199 000. Що з цього випливає?"),
        [
          L("The answer will be written as usual, because the window is only for the input", "Відповідь буде звичайною, бо вікно призначене лише для вхідних даних"),
          L("Little room is left for the answer, and it may be cut off", "Для відповіді лишається мало місця, і її може бути обрізано"),
          L("The model will read only the last part of the text and ignore the beginning", "Модель прочитає лише останню частину тексту, а початок пропустить"),
          L("The price of the request will be the same as that of a short one", "Ціна запиту буде така сама, як у короткого"),
        ],
        "b",
        L("The input and the output share the window. Leave room for the answer in advance, including the model's hidden reasoning if there is any.", "Вхід і вихід ділять одне вікно. Заздалегідь лишайте місце для відповіді, зокрема й для прихованих міркувань моделі, якщо вони є."),
      ),
      q(
        "llm-tokens-language",
        L("Why is the same text usually more expensive to process in Ukrainian than in English?", "Чому той самий текст українською зазвичай дорожче обробляти, ніж англійською?"),
        [
          L("Providers have a separate, higher price list for languages other than English", "Провайдери мають окремі, вищі тарифи для інших мов, крім англійської"),
          L("The model first translates it into English and is paid for two texts at once", "Модель спершу перекладає його англійською, і платять одразу за два тексти"),
          L("Ukrainian answers need a higher temperature, which costs more", "Українські відповіді потребують вищої температури, а вона коштує більше"),
          L("It's cut into more tokens, and one pays per token", "Він ділиться на більше токенів, а платять за токени"),
        ],
        "d",
        L("Vocabularies of tokens are built mostly on English texts, so words of other languages fall into more pieces. Measure on your own texts.", "Словники токенів будують здебільшого на англійських текстах, тож слова інших мов розпадаються на більше частин. Вимірюйте на власних текстах."),
      ),
      q(
        "llm-vote",
        L("When does asking the model several times and voting help?", "Коли допомагає кілька разів запитати модель і проголосувати?"),
        [
          L("When the model always makes the same mistake in this kind of task", "Коли модель у таких задачах завжди робить ту саму помилку"),
          L("When its mistakes are different, and the right answer is the most frequent", "Коли її помилки різні, а правильна відповідь трапляється найчастіше"),
          L("When the question is about facts that appeared after its training", "Коли питання стосується фактів, що з'явилися після її навчання"),
          L("When you need an answer as quickly and cheaply as possible", "Коли відповідь потрібна якнайшвидше й найдешевше"),
        ],
        "b",
        L("Voting removes random mistakes. If the error is systematic, the vote only makes it look more certain, and every extra request costs money.", "Голосування прибирає випадкові помилки. Якщо помилка систематична, воно лише додає їй переконливості, а кожен зайвий запит коштує грошей."),
      ),
      q(
        "llm-properties",
        L("Which properties of an LLM must an app take into account? Choose all that apply.", "Які властивості LLM має враховувати застосунок? Виберіть усі правильні варіанти."),
        [
          L("The same request may give different texts", "Той самий запит може дати різні тексти"),
          L("It sounds equally confident when it's right and when it's wrong", "Вона звучить однаково впевнено, і коли має рацію, і коли помиляється"),
          L("It learns from the messages of your users while it answers them", "Вона вчиться на повідомленнях ваших користувачів, поки їм відповідає"),
          L("It can open links and files on its own without any tools", "Вона може сама відкривати посилання й файли без жодних інструментів"),
        ],
        ["a", "b"],
        L("The weights don't change while the model answers, and by itself it only produces text. Opening a link or a file is the job of a tool that the app gives it.", "Поки модель відповідає, її ваги не змінюються, а сама вона лише створює текст. Відкрити посилання чи файл може інструмент, який їй дає застосунок."),
      ),
    ]),
  ],
};
