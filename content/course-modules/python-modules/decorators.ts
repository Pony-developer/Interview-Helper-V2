import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RETRY_CHECKS = py`
def flaky(failures, error):
    """A call that fails a few times, then works."""
    state = {"calls": 0}
    def call(prompt, *, model="small"):
        """Ask the model."""
        state["calls"] += 1
        if state["calls"] <= failures:
            raise error
        return f"{model}: {prompt} (attempt {state['calls']})"
    return call

pauses = []
ask = retry(times=4, on=(TimeoutError, ConnectionError), delay=0.5, sleep=pauses.append)(flaky(2, TimeoutError("slow")))
print(ask("Hi", model="large"), pauses)
print(ask.__name__, "|", ask.__doc__)

for times, failures, error in [(3, 9, ConnectionError("no network")), (3, 9, ValueError("bad prompt"))]:
    pauses = []
    ask = retry(times=times, on=(TimeoutError, ConnectionError), delay=1, sleep=pauses.append)(flaky(failures, error))
    try:
        ask("Hi")
    except Exception as caught:
        print(type(caught).__name__, caught, pauses)

@retry()
def fine():
    return "ok"

print(fine())
`;

const TRACE_CHECKS = py`
def ticking():
    """A fake clock: every look at it takes one second."""
    now = 0
    while True:
        now += 1
        yield now

clock = ticking()
tracer = Tracer(clock=lambda: next(clock))

with tracer.span("request", user="ada") as request:
    with tracer.span("search") as search:
        search["found"] = 3
    try:
        with tracer.span("model"):
            raise TimeoutError("too slow")
    except TimeoutError:
        request["fallback"] = True
    with tracer.span("fallback model"):
        pass
tracer.report()

try:
    with tracer.span("broken"):
        with tracer.span("inner"):
            1 / 0
except ZeroDivisionError:
    print("the error came through")
with tracer.span("next"):
    pass
tracer.report()
`;

export const decoratorsModule: ModuleDef = {
  slug: "decorators",
  title: L("Decorators and context managers", "Декоратори та контекстні менеджери"),
  slides: [
    lecture("closures-decorators", L("Closures and decorators", "Замикання та декоратори")),
    pyPractice({
      slug: "retry-decorator",
      title: L("Practice: A decorator that retries", "Практика: Декоратор, що повторює спроби"),
      starter: py`import functools
import time

def retry(*, times=3, on=(Exception,), delay=0.1, sleep=time.sleep):
    """Call the function up to \`times\` times while it raises one of the \`on\` exceptions."""
    def decorator(function):
        # TODO: a wrapper that tries again, with pauses of delay, delay * 2, delay * 4...
        return function
    return decorator

# ---- Checks: don't change the code below ----${RETRY_CHECKS}`,
      solution: py`import functools
import time

def retry(*, times=3, on=(Exception,), delay=0.1, sleep=time.sleep):
    """Call the function up to \`times\` times while it raises one of the \`on\` exceptions."""
    def decorator(function):
        @functools.wraps(function)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return function(*args, **kwargs)
                except on:
                    if attempt == times - 1:
                        raise
                    sleep(delay * 2 ** attempt)
        return wrapper
    return decorator

# ---- Checks: don't change the code below ----${RETRY_CHECKS}`,
      expectedOutput: "large: Hi (attempt 3) [0.5, 1.0]\ncall | Ask the model.\nConnectionError no network [1, 2]\nValueError bad prompt []\nok\n",
    }),
    lecture("context-managers", L("Context managers", "Контекстні менеджери")),
    pyPractice({
      slug: "tracing-spans",
      title: L("Practice: Trace a request", "Практика: Трасуйте запит"),
      starter: py`from contextlib import contextmanager

class Tracer:
    def __init__(self, clock):
        self.clock = clock      # call it to get the time
        self.depth = 0
        self.spans = []

    @contextmanager
    def span(self, name, **data):
        # TODO: remember the name, the depth and the start; give the dictionary \`data\` to the with block;
        # TODO: at the end, also after an exception, store the duration and the status
        yield data

    def report(self):
        """Print the spans in the order they started, then forget them."""
        for span in self.spans:
            data = "".join(f" {key}={value}" for key, value in span["data"].items())
            print(f"{'  ' * span['depth']}{span['name']}: {span['seconds']}s {span['status']}{data}")
        self.spans = []

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      solution: py`from contextlib import contextmanager

class Tracer:
    def __init__(self, clock):
        self.clock = clock      # call it to get the time
        self.depth = 0
        self.spans = []

    @contextmanager
    def span(self, name, **data):
        span = {"name": name, "depth": self.depth, "data": data, "status": "ok"}
        self.spans.append(span)
        self.depth += 1
        start = self.clock()
        try:
            yield data
        except Exception as error:
            span["status"] = type(error).__name__
            raise
        finally:
            span["seconds"] = self.clock() - start
            self.depth -= 1

    def report(self):
        """Print the spans in the order they started, then forget them."""
        for span in self.spans:
            data = "".join(f" {key}={value}" for key, value in span["data"].items())
            print(f"{'  ' * span['depth']}{span['name']}: {span['seconds']}s {span['status']}{data}")
        self.spans = []

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      expectedOutput: "request: 7s ok user=ada fallback=True\n  search: 1s ok found=3\n  model: 1s TimeoutError\n  fallback model: 1s ok\nthe error came through\nbroken: 3s ZeroDivisionError\n  inner: 1s ZeroDivisionError\nnext: 1s ok\n",
    }),
    quiz("decorators-quiz", L("Quiz: Decorators and context managers", "Квіз: Декоратори та контекстні менеджери"), [
      q(
        "at-syntax",
        L("What does `@log` above `def ask(): ...` mean?", "Що означає `@log` над `def ask(): ...`?"),
        [L("`ask = log(ask)`", "`ask = log(ask)`"), L("`ask = log(ask())`", "`ask = log(ask())`"), L("`log(ask())` on each call", "`log(ask())` на кожен виклик"), L("`log = ask`", "`log = ask`")],
        "a",
        L("It happens once, when the function is defined. After that the name `ask` refers to whatever `log` returned", "Це стається один раз, під час визначення функції. Далі ім'я `ask` указує на те, що повернув `log`"),
      ),
      q(
        "late-binding",
        L("`fs = [lambda: i for i in range(3)]`. What is `[f() for f in fs]`?", "`fs = [lambda: i for i in range(3)]`. Чому дорівнює `[f() for f in fs]`?"),
        [L("`[0, 1, 2]`", "`[0, 1, 2]`"), L("`[2, 2, 2]`", "`[2, 2, 2]`"), L("`[0, 0, 0]`", "`[0, 0, 0]`"), L("A NameError", "NameError")],
        "b",
        L("A closure remembers the variable, not its value at that moment, and all three see the last `i`. Fix it with a default: `lambda i=i: i`", "Замикання запам'ятовує змінну, а не її тодішнє значення, тож усі три бачать останнє `i`. Виправлення: типове значення `lambda i=i: i`"),
      ),
      q(
        "wraps",
        L("What is `functools.wraps` for?", "Для чого потрібен `functools.wraps`?"),
        [
          L("It makes the wrapper faster", "Пришвидшує обгортку"),
          L("It copies the name and docstring to the wrapper", "Копіює в обгортку ім'я та документацію"),
          L("It catches exceptions of the function", "Ловить винятки функції"),
          L("It allows several decorators", "Дозволяє кілька декораторів"),
        ],
        "b",
        L("Without it every decorated function is called `wrapper` in logs, help and frameworks that read signatures", "Без нього кожна декорована функція називається `wrapper` у журналах, довідці та фреймворках, що читають сигнатури"),
      ),
      q(
        "cache-args",
        L("Which function is a bad candidate for `@functools.cache`?", "Яка функція погано підходить для `@functools.cache`?"),
        [
          L("One that counts the tokens of a string", "Та, що рахує токени рядка"),
          L("One that returns the current price", "Та, що повертає поточну ціну"),
          L("One that computes a factorial", "Та, що обчислює факторіал"),
          L("One that compiles a pattern", "Та, що компілює шаблон"),
        ],
        "b",
        L("The first answer would be returned forever. A cached function must depend only on its arguments, and those must be hashable", "Перша відповідь поверталася б завжди. Кешована функція має залежати лише від аргументів, а вони мусять бути хешовними"),
      ),
      q(
        "with-exception",
        L("An exception is raised inside a `with` block. What happens?", "Усередині блоку `with` виник виняток. Що станеться?"),
        [
          L("The cleanup is skipped", "Прибирання пропускається"),
          L("The exception is always hidden", "Виняток завжди приховується"),
          L("The cleanup runs, then the exception goes on", "Прибирання виконується, далі виняток летить вище"),
          L("The block starts again", "Блок починається знову"),
        ],
        "c",
        L("`__exit__` is called in any case. Only if it returns a true value is the exception swallowed, as `contextlib.suppress` does", "`__exit__` викликається в будь-якому разі. Виняток гаситься, лише якщо він повернув істинне значення, як робить `contextlib.suppress`"),
      ),
      q(
        "contextmanager",
        L("In a `@contextmanager` function, why put `yield` into `try/finally`?", "Навіщо у функції з `@contextmanager` брати `yield` у `try/finally`?"),
        [
          L("So that cleanup runs after an exception", "Щоб прибирання виконалося й після винятку"),
          L("So that the block can run twice", "Щоб блок міг виконатися двічі"),
          L("Because `yield` needs it by syntax", "Бо `yield` цього вимагає синтаксично"),
          L("To return a value to the block", "Щоб повернути значення в блок"),
        ],
        "a",
        L("An exception from the block is raised at the `yield`. Without `finally` the lines below it would never run", "Виняток із блоку виникає на місці `yield`. Без `finally` рядки нижче ніколи б не виконалися"),
      ),
    ]),
  ],
};
