import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const OFFICE_HEAD = py`import re
from dataclasses import dataclass

@dataclass
class Result:
    status: str    # "done" or "human"
    kind: str | None
    text: str
    reason: str

def has_amount(text):
    return None if re.search(r"\d+ UAH", text) else "no amount"

def has_date(text):
    return None if re.search(r"\d{4}-\d{2}-\d{2}", text) else "no date"

def short(text):
    return None if len(text) <= 80 else f"too long: {len(text)} characters, 80 at most"

ROUTES = {
    "invoice": [("facts", has_amount), ("draft", has_amount), ("polish", short)],
    "booking": [("facts", has_date), ("draft", has_date)],
    "complaint": [("summary", short)],
}
ALWAYS_HUMAN = {"complaint"}
`;

const OFFICE_CHECKS = py`
class Model:
    """Prepared answers for each step, in order. It remembers what it was asked."""
    def __init__(self, **answers):
        self.answers = {step: list(texts) for step, texts in answers.items()}
        self.asked = []
    def __call__(self, step, text):
        self.asked.append((step, text))
        left = self.answers.get(step)
        return left.pop(0) if left else f"nothing prepared for {step}"

def show(letter, **answers):
    model = Model(**answers)
    office = Office(model)
    result = office.handle(letter)
    print(result)
    print("   ", office.calls, "requests:", " > ".join(step for step, _ in model.asked))
    return model

show("Please pay for the lights.", classify=["Invoice."], facts=["lights, 4000 UAH"], draft=["We'll pay 4000 UAH on Friday."], polish=["We'll pay 4000 UAH on Friday. Thank you!"])
model = show("We need a hall on 7 May 2027", classify=[" booking\n"], facts=["a hall in May", "a hall, 2027-05-07"], draft=["The hall is free on 2027-05-07."])
print("the correction:", repr((model.asked + [("", "")] * 3)[2][1]))
print("the draft was written from:", repr((model.asked + [("", "")] * 4)[3][1]))
show("Pay us!", classify=["invoice"], facts=["lights, 4000 UAH"], draft=["We'll pay.", "We'll pay soon."], polish=["never needed"])
show("The band came two hours late.", classify=["complaint"], summary=["The band was two hours late; the client is angry."])
model = show("Congratulations, you've won a yacht!", classify=["It's hard to say", "spam"])
print("the second question:", repr((model.asked + [("", "")] * 2)[1][1]))
show("When do you open?", classify=["a question", "Booking"], facts=["no date here", "still none"])
`;

const IMPROVE_HEAD = py`from dataclasses import dataclass

@dataclass
class Outcome:
    best: str
    score: float
    reason: str
    history: list
`;

const IMPROVE_CHECKS = py`
def rules(draft):
    problems = []
    if len(draft) > 40:
        problems.append(f"{len(draft)} characters, 40 at most")
    if "!" in draft:
        problems.append("no exclamation marks")
    return problems

def run(name, drafts, scores, good=9, rounds=6):
    """drafts: what the generator writes, one after another; scores: how the critic judges them."""
    written, judged = [], []
    def write(task, draft, feedback):
        if len(written) == 20:
            raise RuntimeError("it doesn't stop")
        written.append((draft, feedback))
        return drafts[min(len(written), len(drafts)) - 1]
    def judge(draft):
        judged.append(draft)
        return scores[draft], f"why not 10: {draft[:6]}"
    print(f"{name}:", improve("an invitation to a concert", write, rules, judge, good, rounds))
    print("    drafts:", len(written), "| judged:", len(judged))
    return written

written = run("good at once", ["Come on Friday at 7 pm"], {"Come on Friday at 7 pm": 9})
print("    the first request:", written[0])
written = run("better and better", ["Concert", "Concert on Friday", "Concert on Friday at 7 pm"], {"Concert": 3, "Concert on Friday": 6, "Concert on Friday at 7 pm": 9})
print("    the third request:", written[-1])
written = run("against the rules", ["Come to the best concert of your whole life!!!", "Concert on Friday at 7 pm"], {"Concert on Friday at 7 pm": 9.5})
print("    the second request:", written[-1])
run("a correction may spoil", ["Concert on Friday", "Concert", "A concert"], {"Concert on Friday": 7, "Concert": 4, "A concert": 7})
run("in circles", ["one", "two", "one"], {"one": 5, "two": 6})
run("out of rounds", ["a", "b", "c", "d"], {"a": 1, "b": 2, "c": 3, "d": 4}, rounds=3)
run("never fit", ["No!", "No, no!", "No, no, no!"], {})
`;

export const patternsModule: ModuleDef = {
  slug: "workflows-and-agents",
  title: L("Workflows and agents", "Робочі процеси й агенти"),
  slides: [
    lecture("what-is-an-agent", L("What an agent is", "Що таке агент")),
    pyPractice({
      slug: "route-and-chain",
      title: L("Practice: Sorting letters and a chain with gates", "Практика: Сортування листів і ланцюжок із воротами"),
      starter: py`${OFFICE_HEAD}
class Office:
    def __init__(self, model):
        self.model = model
        self.calls = 0

    def ask(self, step, text):
        # TODO: count the requests
        return self.model(step, text)

    def classify(self, letter):
        """The kind of the letter or None."""
        # TODO
        return None

    def step(self, name, gate, text):
        """(the output, the problem or None)"""
        # TODO
        return text, None

    def handle(self, letter):
        """Returns a Result."""
        # TODO
        return Result("human", None, letter, "unknown kind")

# ---- Checks: don't change the code below ----${OFFICE_CHECKS}`,
      solution: py`${OFFICE_HEAD}
class Office:
    def __init__(self, model):
        self.model = model
        self.calls = 0

    def ask(self, step, text):
        self.calls += 1
        return self.model(step, text)

    def classify(self, letter):
        """The kind of the letter or None."""
        for text in (letter, f"{letter}\n\nAnswer with one word: {', '.join(sorted(ROUTES))}"):
            kind = self.ask("classify", text).strip(" .\n").lower()
            if kind in ROUTES:
                return kind
        return None

    def step(self, name, gate, text):
        """(the output, the problem or None)"""
        output = self.ask(name, text)
        problem = gate(output)
        if problem:
            output = self.ask(name, f"{text}\n\nFix this: {problem}")
            problem = gate(output)
        return output, problem

    def handle(self, letter):
        """Returns a Result."""
        kind = self.classify(letter)
        if kind is None:
            return Result("human", None, letter, "unknown kind")
        text = letter
        for name, gate in ROUTES[kind]:
            output, problem = self.step(name, gate, text)
            if problem:
                return Result("human", kind, text, f"{name}: {problem}")
            text = output
        if kind in ALWAYS_HUMAN:
            return Result("human", kind, text, "always checked")
        return Result("done", kind, text, "")

# ---- Checks: don't change the code below ----${OFFICE_CHECKS}`,
      expectedOutput: "Result(status='done', kind='invoice', text=\"We'll pay 4000 UAH on Friday. Thank you!\", reason='')\n    4 requests: classify > facts > draft > polish\nResult(status='done', kind='booking', text='The hall is free on 2027-05-07.', reason='')\n    4 requests: classify > facts > facts > draft\nthe correction: 'We need a hall on 7 May 2027\\n\\nFix this: no date'\nthe draft was written from: 'a hall, 2027-05-07'\nResult(status='human', kind='invoice', text='lights, 4000 UAH', reason='draft: no amount')\n    4 requests: classify > facts > draft > draft\nResult(status='human', kind='complaint', text='The band was two hours late; the client is angry.', reason='always checked')\n    2 requests: classify > summary\nResult(status='human', kind=None, text=\"Congratulations, you've won a yacht!\", reason='unknown kind')\n    2 requests: classify > classify\nthe second question: \"Congratulations, you've won a yacht!\\n\\nAnswer with one word: booking, complaint, invoice\"\nResult(status='human', kind='booking', text='When do you open?', reason='facts: no date')\n    4 requests: classify > classify > facts > facts\n",
    }),
    lecture("workflow-patterns", L("Five patterns of workflows", "П'ять патернів робочих процесів")),
    pyPractice({
      slug: "improve-until-good",
      title: L("Practice: A generator and a critic", "Практика: Генератор і критик"),
      starter: py`${IMPROVE_HEAD}
def improve(task, write, rules, judge, good, rounds):
    """Write, judge and correct until there's a reason to stop."""
    draft = write(task, "", "")
    # TODO
    return Outcome(draft, 0, "", [])

# ---- Checks: don't change the code below ----${IMPROVE_CHECKS}`,
      solution: py`${IMPROVE_HEAD}
def improve(task, write, rules, judge, good, rounds):
    """Write, judge and correct until there's a reason to stop."""
    draft, feedback = "", ""
    best, best_score = "", -1
    seen, history, worse = set(), [], 0
    for _ in range(rounds):
        draft = write(task, draft, feedback)
        if draft in seen:
            return Outcome(best, best_score, "going in circles", history)
        seen.add(draft)
        problems = rules(draft)
        score, feedback = (0, "; ".join(problems)) if problems else judge(draft)
        history.append(score)
        if score > best_score:
            best, best_score, worse = draft, score, 0
        else:
            worse += 1
        if score >= good:
            return Outcome(best, best_score, "good enough", history)
        if worse == 2:
            return Outcome(best, best_score, "no progress", history)
    return Outcome(best, best_score, "out of rounds", history)

# ---- Checks: don't change the code below ----${IMPROVE_CHECKS}`,
      expectedOutput: "good at once: Outcome(best='Come on Friday at 7 pm', score=9, reason='good enough', history=[9])\n    drafts: 1 | judged: 1\n    the first request: ('', '')\nbetter and better: Outcome(best='Concert on Friday at 7 pm', score=9, reason='good enough', history=[3, 6, 9])\n    drafts: 3 | judged: 3\n    the third request: ('Concert on Friday', 'why not 10: Concer')\nagainst the rules: Outcome(best='Concert on Friday at 7 pm', score=9.5, reason='good enough', history=[0, 9.5])\n    drafts: 2 | judged: 1\n    the second request: ('Come to the best concert of your whole life!!!', '46 characters, 40 at most; no exclamation marks')\na correction may spoil: Outcome(best='Concert on Friday', score=7, reason='no progress', history=[7, 4, 7])\n    drafts: 3 | judged: 3\nin circles: Outcome(best='two', score=6, reason='going in circles', history=[5, 6])\n    drafts: 3 | judged: 2\nout of rounds: Outcome(best='c', score=3, reason='out of rounds', history=[1, 2, 3])\n    drafts: 3 | judged: 3\nnever fit: Outcome(best='No!', score=0, reason='no progress', history=[0, 0, 0])\n    drafts: 3 | judged: 0\n",
    }),
    quiz("patterns-quiz", L("Quiz: Workflows and agents", "Квіз: Робочі процеси й агенти"), [
      q(
        "pat-difference",
        L("What makes a system an agent, not a workflow?", "Що робить систему агентом, а не робочим процесом?"),
        [
          L("It calls a model more than three times for each request of a user", "Вона викликає модель понад три рази на кожен запит користувача"),
          L("It has a chat window in which one can write to it", "Вона має вікно чату, у якому їй можна написати"),
          L("The model itself chooses the next step, in a loop", "Модель сама обирає наступний крок, і так у циклі"),
          L("It uses a framework for agents and a vector database", "Вона використовує фреймворк для агентів і векторну базу"),
        ],
        "c",
        L("A workflow may have twenty requests to a model, but their order is written in the code.", "Робочий процес може мати двадцять запитів до моделі, але їхній порядок написано в коді."),
      ),
      q(
        "pat-invoice",
        L("Each day 500 invoices of the same form arrive. The amount, the date and the supplier must be entered into a table. What do you choose?", "Щодня надходить 500 рахунків однакової форми. Треба вносити в таблицю суму, дату й постачальника. Що ви оберете?"),
        [
          L("One request with output by a schema and a check in code", "Один запит із відповіддю за схемою та перевіркою в коді"),
          L("An agent with the tools “open an invoice” and “write to the table”", "Агента з інструментами «відкрити рахунок» і «записати в таблицю»"),
          L("Three agents: a reader, an accountant and an inspector above them", "Трьох агентів: читача, бухгалтера та інспектора над ними"),
          L("An orchestrator that makes a plan for each invoice separately", "Оркестратора, що складає план для кожного рахунка окремо"),
        ],
        "a",
        L("The path is known in advance and always the same. An agent would do this more slowly, dearer and less predictably.", "Шлях відомий заздалегідь і завжди однаковий. Агент робив би це повільніше, дорожче й менш передбачувано."),
      ),
      q(
        "pat-other",
        L("Why does a router need a branch “something else”?", "Навіщо маршрутизатору гілка «щось інше»?"),
        [
          L("Providers charge less for requests that have such a branch", "Провайдери беруть менше за запити, у яких є така гілка"),
          L("So that a strange input isn't forced into the nearest kind", "Щоб дивний випадок не заштовхувало в найближчий вид"),
          L("So that the model can rest between difficult letters", "Щоб модель могла перепочити між складними листами"),
          L("It replaces measuring the quality of sorting", "Вона замінює вимірювання якості сортування"),
        ],
        "b",
        L("If the model has only three answers, a letter about a lost umbrella will become a booking. And how many letters fall into this branch shows what kinds you've missed.", "Якщо модель має лише три відповіді, лист про загублену парасольку стане бронюванням. А кількість листів у цій гілці показує, яких видів ви не врахували."),
      ),
      q(
        "pat-orchestrator",
        L("How does an orchestrator with workers differ from parallel work by parts?", "Чим оркестратор із виконавцями відрізняється від паралельної роботи за частинами?"),
        [
          L("Its workers are always different models from different providers", "Його виконавці — завжди різні моделі від різних провайдерів"),
          L("It never joins the results of the workers into one answer", "Він ніколи не з'єднує результати виконавців в одну відповідь"),
          L("Its parts are always done strictly one after another", "Його частини завжди виконуються суворо одна за одною"),
          L("The model decides what parts there will be, not the code", "Які будуть частини, вирішує модель, а не код"),
        ],
        "d",
        L("It fits if the number and content of the subtasks become clear only from the task itself.", "Він підходить, якщо кількість і зміст підзавдань стають зрозумілі лише з самого завдання."),
      ),
      q(
        "pat-critic",
        L("When is a pair of a generator and a critic worth using? Choose all that apply.", "Коли варто застосувати пару генератора й критика? Виберіть усі правильні варіанти."),
        [
          L("There's a clear criterion by which a draft can be judged", "Є чіткий критерій, за яким можна оцінити чернетку"),
          L("The first draft is already always good enough", "Перша чернетка вже завжди досить добра"),
          L("The answer is needed within a second", "Відповідь потрібна протягом секунди"),
          L("A remark really does make the next draft better", "Зауваження справді робить наступну чернетку кращою"),
        ],
        ["a", "d"],
        L("Both conditions are checked by hand: write a remark yourself and see whether the model corrects the text in the right way.", "Обидві умови перевіряють руками: напишіть зауваження самі й подивіться, чи модель виправить текст як слід."),
      ),
      q(
        "pat-best",
        L("The critic gave the drafts the scores 5, 8 and 6, and then the attempts ran out. Which draft should be returned?", "Критик поставив чернеткам оцінки 5, 8 і 6, а тоді спроби скінчилися. Яку чернетку повернути?"),
        [
          L("The third, since all the remarks have been taken into account in it", "Третю, бо в ній ураховано всі зауваження"),
          L("The second, since a correction may also spoil a text", "Другу, бо виправлення може й зіпсувати текст"),
          L("None of them, since the attempts have run out without success", "Жодної, бо спроби скінчилися без успіху"),
          L("A new one, joined from all three by one more request", "Нову, з'єднану з усіх трьох ще одним запитом"),
        ],
        "b",
        L("The last doesn't mean the best. That's why the loop remembers the best draft together with its score.", "Остання не означає найкраща. Тому цикл пам'ятає найкращу чернетку разом з її оцінкою."),
      ),
    ]),
  ],
};
