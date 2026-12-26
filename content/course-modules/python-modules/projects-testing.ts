import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TESTS_CHECKS = py`
import re

def correct(text):
    match = re.fullmatch(r"\$(\d+|\d{1,3}(?:,\d{3})+)(\.\d+)?", text.strip())
    if not match:
        raise ValueError(f"not a price: {text!r}")
    return float(match[0][1:].replace(",", ""))

def forgets_commas(text):
    if "," in text:
        raise ValueError(text)
    return correct(text)

def loses_cents(text):
    return float(int(correct(text)))

def hates_spaces(text):
    if text != text.strip():
        raise ValueError(text)
    return correct(text)

def needs_no_dollar(text):
    return correct("$" + text.strip().lstrip("$"))

def invents_zero(text):
    return correct(text) if text.strip() else 0.0

def first_failure():
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            try:
                test()
            except BaseException:
                return name

parse_price = correct
print("the correct version:", "a test fails!" if first_failure() else "all tests pass")
for broken in (forgets_commas, loses_cents, hates_spaces, needs_no_dollar, invents_zero):
    parse_price = broken
    print(f"{broken.__name__}:", "caught" if first_failure() else "NOT caught")
`;

const SCRIPT_CHECKS = py`
def agent(question, model, tools, max_steps=4):
    """The code we test: ask the model and run the tools it calls."""
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        if not reply.startswith("CALL "):
            return reply
        name, argument = reply.removeprefix("CALL ").split(" ", 1)
        messages.append({"role": "tool", "content": tools[name](argument)})
    return "too many steps"

tools = {"weather": lambda city: f"12 degrees in {city}"}

with ScriptedModel(["CALL weather Kyiv", "It's 12 degrees."]) as model:
    print(agent("How warm is it in Kyiv?", model, tools))
print([len(call) for call in model.calls], model.calls[1][-1])

with ScriptedModel(["CALL weather Lviv"] * 4) as model:
    print(agent("Hi", model, tools))

try:
    with ScriptedModel([TimeoutError("no answer"), "Hello"]) as model:
        agent("Hi", model, tools)
except TimeoutError as error:
    print("TimeoutError:", error)

for replies in (["Hello", "Never asked", "Me too"], ["CALL weather Odesa"]):
    try:
        with ScriptedModel(replies) as model:
            agent("Hi", model, tools)
    except AssertionError as error:
        print("AssertionError:", error)
`;

export const projectsTestingModule: ModuleDef = {
  slug: "projects-testing",
  title: L("Projects and tests", "Проєкти та тести"),
  slides: [
    lecture("projects", L("Modules, environments and tools", "Модулі, середовища та інструменти")),
    lecture("pytest", L("Tests with pytest", "Тести з pytest")),
    pyPractice({
      slug: "write-tests",
      title: L("Practice: Write tests that catch bugs", "Практика: Напишіть тести, що ловлять баги"),
      starter: py`import pytest

# parse_price(text) turns "$1,234.50" into 1234.5. Test it here:

def test_simple_price():
    assert parse_price("$12") == 12

# TODO: more tests

# ---- Checks: don't change the code below ----${TESTS_CHECKS}`,
      solution: py`import pytest

# parse_price(text) turns "$1,234.50" into 1234.5. Test it here:

def test_simple_price():
    assert parse_price("$12") == 12

def test_thousands_and_cents():
    assert parse_price("$1,234.50") == pytest.approx(1234.5)

def test_spaces_around():
    assert parse_price("  $5 ") == 5

def test_rejects_other_text():
    for text in ["12", "", "   ", "free"]:
        with pytest.raises(ValueError):
            parse_price(text)

# ---- Checks: don't change the code below ----${TESTS_CHECKS}`,
      expectedOutput: "the correct version: all tests pass\nforgets_commas: caught\nloses_cents: caught\nhates_spaces: caught\nneeds_no_dollar: caught\ninvents_zero: caught\n",
    }),
    lecture("test-doubles", L("Testing code that calls a model", "Тестування коду, що викликає модель")),
    pyPractice({
      slug: "scripted-model",
      title: L("Practice: A model that follows a script", "Практика: Модель, що грає за сценарієм"),
      starter: py`import copy

class ScriptedModel:
    """A test double: gives prepared replies and remembers what it was asked."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def __call__(self, messages):
        # TODO: remember the messages as they are now; give the next reply or raise it
        return self.replies[0]

    def __enter__(self):
        return self

    def __exit__(self, error_type, error, traceback):
        # TODO: complain about unused replies
        return False

# ---- Checks: don't change the code below ----${SCRIPT_CHECKS}`,
      solution: py`import copy

class ScriptedModel:
    """A test double: gives prepared replies and remembers what it was asked."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def __call__(self, messages):
        self.calls.append(copy.deepcopy(messages))
        if not self.replies:
            raise AssertionError(f"unexpected call {len(self.calls)}")
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return reply

    def __enter__(self):
        return self

    def __exit__(self, error_type, error, traceback):
        if error is None and self.replies:
            raise AssertionError(f"unused replies: {self.replies}")
        return False

# ---- Checks: don't change the code below ----${SCRIPT_CHECKS}`,
      expectedOutput: "It's 12 degrees.\n[1, 3] {'role': 'tool', 'content': '12 degrees in Kyiv'}\ntoo many steps\nTimeoutError: no answer\nAssertionError: unused replies: ['Never asked', 'Me too']\nAssertionError: unexpected call 2\n",
    }),
    quiz("projects-testing-quiz", L("Quiz: Projects and tests", "Квіз: Проєкти та тести"), [
      q(
        "venv",
        L("Why does every project get its own virtual environment?", "Навіщо кожному проєкту власне віртуальне середовище?"),
        [
          L("Code runs faster in it", "Код у ньому швидший"),
          L("Projects may need different versions of one library", "Проєктам можуть бути потрібні різні версії однієї бібліотеки"),
          L("It hides the source code", "Воно ховає вихідний код"),
          L("Python doesn't start without it", "Без нього Python не запуститься"),
        ],
        "b",
        L("The folder `.venv` holds the packages of this project only. It isn't committed: anyone can rebuild it from the lock file", "Тека `.venv` містить пакети лише цього проєкту. Її не комітять: будь-хто відтворить її з файлу блокування"),
      ),
      q(
        "lockfile",
        L("What does `uv.lock` have that `pyproject.toml` doesn't?", "Що є в `uv.lock`, чого немає в `pyproject.toml`?"),
        [
          L("Exact versions of all packages, also indirect ones", "Точні версії всіх пакетів, і непрямих теж"),
          L("Secret keys", "Секретні ключі"),
          L("The source code of the packages", "Вихідний код пакетів"),
          L("The settings of the tests", "Налаштування тестів"),
        ],
        "a",
        L("`pyproject.toml` says what you need (\"httpx 0.28 or later\"), the lock file what was installed. Commit both", "`pyproject.toml` каже, що вам треба («httpx 0.28 або новіший»), а файл блокування — що саме встановлено. Комітьте обидва"),
      ),
      q(
        "main-guard",
        L("When does the code under `if __name__ == \"__main__\":` run?", "Коли виконується код під `if __name__ == \"__main__\":`?"),
        [
          L("On every import of the file", "За кожного імпорту файлу"),
          L("Only when the file is started as a program", "Лише коли файл запущено як програму"),
          L("Only in tests", "Лише в тестах"),
          L("Before all the other code", "Перед усім іншим кодом"),
        ],
        "b",
        L("On import `__name__` is the module's name. So a test can import your functions without starting the program", "За імпорту `__name__` — це назва модуля. Тож тест може імпортувати ваші функції, не запускаючи програми"),
      ),
      q(
        "fixture",
        L("What is a pytest fixture?", "Що таке фікстура pytest?"),
        [
          L("A function that prepares something for tests", "Функція, що готує щось для тестів"),
          L("A test that always passes", "Тест, який завжди проходить"),
          L("A list of known bugs", "Перелік відомих багів"),
          L("A report about coverage", "Звіт про покриття"),
        ],
        "a",
        L("A test asks for it by the name of a parameter. What's after `yield` in the fixture cleans up afterwards", "Тест просить її за назвою параметра. Те, що стоїть у фікстурі після `yield`, прибирає після тесту"),
      ),
      q(
        "patch-where",
        L("`bot.py` has `from llm import ask`. What should a test patch?", "У `bot.py` є `from llm import ask`. Що має підмінити тест?"),
        [L("`llm.ask`", "`llm.ask`"), L("`bot.ask`", "`bot.ask`"), L("`builtins.ask`", "`builtins.ask`"), L("`sys.ask`", "`sys.ask`")],
        "b",
        L("The import made a second name, and `bot` uses its own. Passing the model as an argument avoids the whole question", "Імпорт створив друге ім'я, і `bot` користується своїм. Якщо передавати модель аргументом, питання взагалі не виникає"),
      ),
      q(
        "test-llm",
        L("What belongs in the unit tests of a chatbot, which run on each commit?", "Що має бути в модульних тестах чат-бота, які запускаються на кожен коміт?"),
        [
          L("Calls to the real model with exact expected texts", "Виклики справжньої моделі з точними очікуваними текстами"),
          L("Your own logic, with a fake model", "Ваша логіка з підставною моделлю"),
          L("Nothing: such code can't be tested", "Нічого: такий код не тестують"),
          L("The speed of the provider", "Швидкість постачальника"),
        ],
        "b",
        L("Real models are slow, cost money and answer differently each time. Their quality is measured separately, by evaluations", "Справжні моделі повільні, коштують грошей і щоразу відповідають інакше. Їхню якість вимірюють окремо, за допомогою оцінювань (evals)"),
      ),
    ]),
  ],
};
