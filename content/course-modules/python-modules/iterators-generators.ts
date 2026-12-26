import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SSE_CHECKS = py`
def network():
    """Pieces of a response, cut at random places."""
    for piece in ["data: Hel", "lo\n\nda", "ta: wor", "ld\n: ping\n", "data: !\ndata: [DO", "NE]\n", "data: late\n"]:
        print(f"  received {piece!r}")
        yield piece

for text in events(network()):
    print("event:", text)

print(list(events(["data: a\ndata: b\n", "\n"])))
print(list(events([])))
`;

const BATCH_CHECKS = py`
from itertools import count, islice

texts = ["one two", "three", "four five six", "a very long text of eight words here", "seven", "eight nine"]
for batch in batches(texts, limit=5):
    print(sum(len(text.split()) for text in batch), batch)

endless = (f"text {n}" for n in count(1))
print(list(islice(batches(endless, limit=4), 2)))
print(next(endless))
print(list(batches([], limit=4)))
`;

export const iteratorsGeneratorsModule: ModuleDef = {
  slug: "iterators-generators",
  title: L("Iterators and generators", "Ітератори та генератори"),
  slides: [
    lecture("iteration", L("How iteration works", "Як працює ітерація")),
    lecture("generators", L("Generators: values on demand", "Генератори: значення на вимогу")),
    pyPractice({
      slug: "event-stream",
      title: L("Practice: Read a stream of events", "Практика: Прочитайте потік подій"),
      starter: py`def events(chunks):
    """Yield the text of every "data: ..." line as soon as the line is complete."""
    buffer = ""
    for chunk in chunks:
        buffer += chunk
        # TODO: while the buffer has a complete line, cut it off and handle it
        yield buffer

# ---- Checks: don't change the code below ----${SSE_CHECKS}`,
      solution: py`def events(chunks):
    """Yield the text of every "data: ..." line as soon as the line is complete."""
    buffer = ""
    for chunk in chunks:
        buffer += chunk
        while "\n" in buffer:
            line, buffer = buffer.split("\n", 1)
            if not line.startswith("data: "):
                continue
            text = line.removeprefix("data: ")
            if text == "[DONE]":
                return
            yield text

# ---- Checks: don't change the code below ----${SSE_CHECKS}`,
      expectedOutput: "  received 'data: Hel'\n  received 'lo\\n\\nda'\nevent: Hello\n  received 'ta: wor'\n  received 'ld\\n: ping\\n'\nevent: world\n  received 'data: !\\ndata: [DO'\nevent: !\n  received 'NE]\\n'\n['a', 'b']\n[]\n",
    }),
    pyPractice({
      slug: "lazy-batches",
      title: L("Practice: Batches within a limit", "Практика: Пакети в межах ліміту"),
      starter: py`def batches(texts, *, limit):
    """Group neighbouring texts into lists of at most \`limit\` words in total."""
    # TODO: yield a batch when the next text doesn't fit any more
    yield list(texts)

# ---- Checks: don't change the code below ----${BATCH_CHECKS}`,
      solution: py`def batches(texts, *, limit):
    """Group neighbouring texts into lists of at most \`limit\` words in total."""
    batch, size = [], 0
    for text in texts:
        words = len(text.split())
        if batch and size + words > limit:
            yield batch
            batch, size = [], 0
        batch.append(text)
        size += words
    if batch:
        yield batch

# ---- Checks: don't change the code below ----${BATCH_CHECKS}`,
      expectedOutput: "3 ['one two', 'three']\n3 ['four five six']\n8 ['a very long text of eight words here']\n3 ['seven', 'eight nine']\n[['text 1', 'text 2'], ['text 3', 'text 4']]\ntext 6\n[]\n",
    }),
    quiz("iterators-quiz", L("Quiz: Iterators and generators", "Квіз: Ітератори та генератори"), [
      q(
        "iterable-iterator",
        L("What's the difference between an iterable and an iterator?", "Чим ітерований об'єкт відрізняється від ітератора?"),
        [
          L("An iterable gives iterators; an iterator gives items", "Ітерований об'єкт дає ітератори, а ітератор — елементи"),
          L("An iterator is always a list", "Ітератор — це завжди список"),
          L("They are two names for one thing", "Це дві назви одного й того самого"),
          L("An iterable can be used only once", "Ітерований об'єкт можна використати лише раз"),
        ],
        "a",
        L("`iter(x)` asks an iterable for a fresh iterator, and `next(it)` asks the iterator for the next item. It's the iterator that runs out", "`iter(x)` просить в ітерованого об'єкта новий ітератор, а `next(it)` — наступний елемент в ітератора. Вичерпується саме ітератор"),
      ),
      q(
        "exhausted",
        L("`g = (x for x in [1, 2, 3])`. What does `print(sum(g), sum(g))` show?", "`g = (x for x in [1, 2, 3])`. Що виведе `print(sum(g), sum(g))`?"),
        [L("`6 6`", "`6 6`"), L("`6 0`", "`6 0`"), L("`0 6`", "`0 6`"), L("An error on the second `sum`", "Помилку на другому `sum`")],
        "b",
        L("A generator can be walked through once. The second `sum` finds nothing left, and there is no error to warn you", "Генератор можна пройти один раз. Другий `sum` уже нічого не знаходить, і жодна помилка про це не попередить"),
      ),
      q(
        "call-generator",
        L("What happens when you call a function that contains `yield`?", "Що стається, коли викликати функцію, у якій є `yield`?"),
        [
          L("It runs to the first `yield`", "Вона виконується до першого `yield`"),
          L("It runs to the end and returns a list", "Вона виконується до кінця й повертає список"),
          L("Nothing runs: you get a generator", "Нічого не виконується: ви отримуєте генератор"),
          L("It runs in the background", "Вона виконується у фоні"),
        ],
        "c",
        L("The body starts only with the first `next()`, for example from a `for` loop. That's why a check at the top of a generator fails later than you expect", "Тіло починає виконуватися лише з першим `next()`, наприклад із циклу `for`. Тому перевірка на початку генератора спрацьовує пізніше, ніж ви чекаєте"),
      ),
      q(
        "memory",
        L("Why read a 20 GB log with `for line in file` and not `file.readlines()`?", "Чому журнал на 20 ГБ читають через `for line in file`, а не `file.readlines()`?"),
        [
          L("`readlines()` skips empty lines", "`readlines()` пропускає порожні рядки"),
          L("The loop keeps one line in memory at a time", "Цикл тримає в пам'яті по одному рядку"),
          L("The loop reads lines in parallel", "Цикл читає рядки паралельно"),
          L("`readlines()` works only with small files", "`readlines()` працює лише з малими файлами"),
        ],
        "b",
        L("A file object is an iterator over lines, while `readlines()` builds a list of all of them", "Файловий об'єкт — це ітератор по рядках, а `readlines()` створює список з усіх"),
      ),
      q(
        "yield-from",
        L("What does `yield from other()` do?", "Що робить `yield from other()`?"),
        [
          L("Yields the generator as one item", "Віддає генератор як один елемент"),
          L("Yields every item of `other()`", "Віддає кожен елемент `other()`"),
          L("Runs `other()` in a new thread", "Запускає `other()` в новому потоці"),
          L("Returns the first item of `other()`", "Повертає перший елемент `other()`"),
        ],
        "b",
        L("It delegates to another iterable, the same as `for x in other(): yield x`", "Він передає роботу іншому ітерованому об'єкту, як `for x in other(): yield x`"),
      ),
      q(
        "itertools",
        L("Which calls are safe on an endless generator `g`?", "Які виклики безпечні для нескінченного генератора `g`?"),
        [L("`list(g)`", "`list(g)`"), L("`next(g)`", "`next(g)`"), L("`list(islice(g, 10))`", "`list(islice(g, 10))`"), L("`sorted(g)`", "`sorted(g)`"), L("`next(x for x in g if x > 5)`", "`next(x for x in g if x > 5)`")],
        ["b", "c", "e"],
        L("They take only what they need (the last one stops at the first match). `list` and `sorted` wait for an end that never comes", "Вони беруть лише потрібне (останній зупиняється на першому збігу). `list` і `sorted` чекають кінця, якого не буде"),
      ),
    ]),
  ],
};
