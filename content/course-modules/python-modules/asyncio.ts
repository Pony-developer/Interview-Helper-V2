import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const ASK_CHECKS = py`
class FakeModel:
    """Remembers how many requests ran at the same time."""
    def __init__(self):
        self.active = self.peak = 0

    async def ask(self, prompt):
        self.active += 1
        self.peak = max(self.peak, self.active)
        try:
            await asyncio.sleep(0.02 if prompt.endswith("1") else 0.01)
            if "bad" in prompt:
                raise ValueError(f"can't answer {prompt!r}")
            return prompt.upper()
        finally:
            self.active -= 1

async def main():
    for limit in (1, 3, 100):
        model = FakeModel()
        results = await ask_all([f"q{n}" for n in range(1, 8)], model.ask, limit=limit)
        print(limit, results, "peak:", model.peak)

    model = FakeModel()
    for result in await ask_all(["one", "bad two", "three"], model.ask, limit=2):
        print(repr(result))
    print(await ask_all([], model.ask, limit=2))

asyncio.run(main())
`;

const RELAY_CHECKS = py`
async def model(pieces):
    """A stream from a model. The piece "..." means that it hangs."""
    try:
        for piece in pieces:
            await asyncio.sleep(5 if piece == "..." else 0)
            yield piece
    finally:
        print("  (connection closed)")

async def show(pieces, stop_after=None):
    received = []
    async with aclosing(relay(model(pieces), timeout=0.2, fallback="[the model is silent]")) as stream:
        async for piece in stream:
            received.append(piece)
            if len(received) == stop_after:
                break
    print(received)

async def main():
    await show(["Tokens", " are", " pieces"])
    await show(["Tokens", " are", "...", " never"])
    await show(["..."])
    await show([])
    await show(["Tokens", " are", " pieces"], stop_after=1)

asyncio.run(main())
`;

export const asyncioModule: ModuleDef = {
  slug: "asyncio",
  title: L("Asyncio, threads and processes", "Asyncio, потоки та процеси"),
  slides: [
    lecture("async-await", L("async and await", "async та await")),
    lecture("async-control", L("Limits, timeouts and streams", "Обмеження, тайм-аути та потоки даних")),
    pyPractice({
      slug: "limited-requests",
      title: L("Practice: Many requests, but not all at once", "Практика: Багато запитів, але не всі одразу"),
      starter: py`import asyncio

async def ask_all(prompts, ask, *, limit):
    """Ask all the prompts at the same time, but at most \`limit\` at any moment."""
    # TODO: this version asks them one by one, and stops at the first error
    return [await ask(prompt) for prompt in prompts]

# ---- Checks: don't change the code below ----${ASK_CHECKS}`,
      solution: py`import asyncio

async def ask_all(prompts, ask, *, limit):
    """Ask all the prompts at the same time, but at most \`limit\` at any moment."""
    semaphore = asyncio.Semaphore(limit)

    async def one(prompt):
        async with semaphore:
            return await ask(prompt)

    return await asyncio.gather(*(one(prompt) for prompt in prompts), return_exceptions=True)

# ---- Checks: don't change the code below ----${ASK_CHECKS}`,
      expectedOutput: "1 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 1\n3 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 3\n100 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 7\n'ONE'\nValueError(\"can't answer 'bad two'\")\n'THREE'\n[]\n",
    }),
    pyPractice({
      slug: "stream-timeout",
      title: L("Practice: A stream that may hang", "Практика: Потік, який може зависнути"),
      starter: py`import asyncio
from contextlib import aclosing

async def relay(stream, *, timeout, fallback):
    """Pass the pieces on. If the next one is late, yield \`fallback\` and stop."""
    # TODO: wait for each piece with anext(stream), at most \`timeout\` seconds
    # TODO: close the stream in any case: await stream.aclose()
    async for piece in stream:
        yield piece

# ---- Checks: don't change the code below ----${RELAY_CHECKS}`,
      solution: py`import asyncio
from contextlib import aclosing

async def relay(stream, *, timeout, fallback):
    """Pass the pieces on. If the next one is late, yield \`fallback\` and stop."""
    try:
        while True:
            try:
                async with asyncio.timeout(timeout):
                    piece = await anext(stream)
            except StopAsyncIteration:
                return
            except TimeoutError:
                yield fallback
                return
            yield piece
    finally:
        await stream.aclose()

# ---- Checks: don't change the code below ----${RELAY_CHECKS}`,
      expectedOutput: "  (connection closed)\n['Tokens', ' are', ' pieces']\n  (connection closed)\n['Tokens', ' are', '[the model is silent]']\n  (connection closed)\n['[the model is silent]']\n  (connection closed)\n[]\n  (connection closed)\n['Tokens']\n",
    }),
    lecture("threads-processes", L("Threads, processes and the GIL", "Потоки, процеси та GIL")),
    quiz("asyncio-quiz", L("Quiz: Asyncio, threads and processes", "Квіз: Asyncio, потоки та процеси"), [
      q(
        "call-coroutine",
        L("What does `result = fetch()` give, if `fetch` is an `async def`?", "Що дає `result = fetch()`, якщо `fetch` оголошено через `async def`?"),
        [L("The fetched data", "Отримані дані"), L("A coroutine that hasn't started", "Корутину, яка ще не почалася"), L("A running thread", "Запущений потік"), L("A SyntaxError", "SyntaxError")],
        "b",
        L("It runs only when awaited or wrapped in a task. Python warns: \"coroutine was never awaited\"", "Вона виконується, лише коли на неї чекають через await або загорнули в задачу. Python попередить: «coroutine was never awaited»"),
      ),
      q(
        "sequential",
        L("`await ask(1); await ask(2)`, each takes a second. How long does it take together?", "`await ask(1); await ask(2)`, кожен триває секунду. Скільки разом?"),
        [L("One second", "Одну секунду"), L("Two seconds", "Дві секунди"), L("No time at all", "Анітрохи"), L("It depends on the number of cores", "Залежить від кількості ядер")],
        "b",
        L("`await` waits for the result before going on. To overlap them, use a `TaskGroup` or `gather`", "`await` чекає на результат, перш ніж іти далі. Щоб вони перекривалися, потрібні `TaskGroup` або `gather`"),
      ),
      q(
        "blocking",
        L("An async handler calls `time.sleep(5)`. What happens to the other requests?", "Асинхронний обробник викликає `time.sleep(5)`. Що буде з іншими запитами?"),
        [
          L("They go on as usual", "Вони виконуються як завжди"),
          L("They all wait five seconds", "Усі чекають п'ять секунд"),
          L("They are cancelled", "Їх буде скасовано"),
          L("They move to another thread", "Вони перейдуть в інший потік"),
        ],
        "b",
        L("One thread runs the event loop, and a blocking call stops it. Use `await asyncio.sleep(5)`, an async library, or `asyncio.to_thread`", "Цикл подій працює в одному потоці, і блокувальний виклик його зупиняє. Беріть `await asyncio.sleep(5)`, асинхронну бібліотеку або `asyncio.to_thread`"),
      ),
      q(
        "cpu-bound",
        L("You need to parse 10 000 PDF files, and it's pure Python computation. What speeds it up in the usual CPython build?", "Треба розібрати 10 000 PDF, і це чисті обчислення на Python. Що це пришвидшить у звичайній збірці CPython?"),
        [L("asyncio", "asyncio"), L("A pool of threads", "Пул потоків"), L("A pool of processes", "Пул процесів"), L("A semaphore", "Семафор")],
        "c",
        L("Only one thread at a time runs Python code because of the GIL, but each process has its own. asyncio helps only with waiting", "Через GIL код Python водночас виконує лише один потік, а кожен процес має власний GIL. asyncio допомагає лише з очікуванням"),
      ),
      q(
        "taskgroup",
        L("One task in an `asyncio.TaskGroup` raises an exception. What happens to the others?", "Одна задача в `asyncio.TaskGroup` кинула виняток. Що буде з іншими?"),
        [L("They finish as usual", "Вони завершаться як завжди"), L("They are cancelled", "Їх буде скасовано"), L("They start again", "Вони почнуться знову"), L("They become threads", "Вони стануть потоками")],
        "b",
        L("Then the group raises an `ExceptionGroup`, caught with `except*`. If each result matters by itself, catch errors inside the task, or use `gather(..., return_exceptions=True)`", "Потім група кине `ExceptionGroup`, який ловлять через `except*`. Якщо кожен результат важливий сам по собі, ловіть помилки всередині задачі або беріть `gather(..., return_exceptions=True)`"),
      ),
      q(
        "race",
        L("Why isn't `counter += 1` safe in several threads?", "Чому `counter += 1` небезпечний у кількох потоках?"),
        [
          L("Integers can't be shared", "Цілі числа не можна ділити між потоками"),
          L("It reads and writes in separate steps", "Читання й запис — окремі кроки"),
          L("Threads have their own globals", "Потоки мають власні глобальні змінні"),
          L("It always raises an error", "Він завжди спричиняє помилку"),
        ],
        "b",
        L("Another thread may run between them, and one of the changes is lost. The GIL doesn't protect such code: use a `Lock`", "Між ними може втрутитися інший потік, і одна зі змін загубиться. GIL такий код не захищає: потрібен `Lock`"),
      ),
    ]),
  ],
};
