import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BUGS_CHECKS = py`
print(add_tag("ai"), add_tag("python"))
print(add_tag("new", ["old"]))
print(remove_short(["a", "is", "tokens", "of", "in", "model"]))
print([price(100) for price in discounts([10, 20, 50])])

grid = empty_grid(3, 2)
grid[0][0] = "x"
print(grid)

print(read_number("42"), read_number("0"), read_number("abc"))
try:
    read_number(None)
except TypeError:
    print("TypeError")

totals = word_lengths(word for word in ["to", "ken", "s"])
print(totals)
print(count_calls(), count_calls(), count_calls())
`;

const PROJECT_CHECKS = py`
DOCUMENTS = {
    "tokens.md": "A token is a piece of text. Models read tokens and not words. One word is often several tokens.",
    "rag.md": "RAG finds documents and puts them into the prompt. The model answers from these documents.",
    "gil.md": "The GIL lets one thread run Python code at a time.",
}

class FakeModel:
    """Gives prepared replies for each question. None means that it hangs."""
    def __init__(self, replies):
        self.replies = {question: list(items) for question, items in replies.items()}
        self.prompts = []

    async def __call__(self, prompt):
        self.prompts.append(prompt)
        question = prompt.splitlines()[-1].removeprefix("Question: ")
        reply = self.replies[question].pop(0)
        await asyncio.sleep(5 if reply is None else 0.01)
        return reply

chunks = split(DOCUMENTS, size=6)
print(type(chunks).__name__, next(chunks))
index = Index(split(DOCUMENTS, size=6))
print(len(index.chunks), [(chunk.source, chunk.text) for chunk in index.search("What is a token?", k=2)])
print(index.search("Quantum physics!"))

good = '{"text": "A piece of text.", "sources": ["tokens.md"]}'
model = FakeModel({
    "What is a token?": [good],
    "What is RAG?": ["RAG is great!", '{"text": "Search plus a model.", "sources": ["rag.md"]}'],
    "What is the GIL?": [None, '{"text": "A lock.", "sources": ["gil.md"]}'],
    "Who reads tokens?": ['{"text": "Models.", "sources": ["wikipedia"]}', '{"text": "", "sources": ["tokens.md"]}'],
})

async def main():
    questions = ["What is a token?", "What is RAG?", "What is the GIL?", "Who reads tokens?", "Quantum physics!"]
    for question, answer in zip(questions, await ask_many(questions, index, model, timeout=0.3)):
        print(question, "->", answer)
    print("requests:", len(model.prompts))
    print(model.prompts[0])

asyncio.run(main())
`;

export const pythonInterviewModule: ModuleDef = {
  slug: "python-interview",
  title: L("Python at an interview", "Python на співбесіді"),
  slides: [
    lecture("python-questions", L("Questions they ask", "Питання, які ставлять")),
    lecture("tricky-python", L("What will this print?", "Що виведе цей код?")),
    pyPractice({
      slug: "fix-the-bugs",
      title: L("Practice: Fix the classic bugs", "Практика: Виправте класичні баги"),
      starter: py`# Every function hides a classic bug. The docstrings say what the function should do.

def add_tag(tag, tags=[]):
    """Return the tags with one more; without a list start a new one."""
    tags.append(tag)
    return tags

def remove_short(words):
    """Remove the words shorter than three letters."""
    for word in words:
        if len(word) < 3:
            words.remove(word)
    return words

def discounts(percents):
    """A function for every percent; it takes that percent off a price."""
    return [lambda price: price * (100 - percent) // 100 for percent in percents]

def empty_grid(width, height):
    """A list of rows with dots; the rows are independent."""
    return [["."] * width] * height

def read_number(text):
    """The number, or None if the text isn't a number. Other mistakes must be visible."""
    try:
        return int(text) or None
    except:
        return None

def word_lengths(words):
    """The number of words and of letters. \`words\` may be any iterable."""
    return len(list(words)), sum(len(word) for word in words)

calls = 0

def count_calls():
    """1 on the first call, then 2, 3..."""
    calls += 1
    return calls

# ---- Checks: don't change the code below ----${BUGS_CHECKS}`,
      solution: py`# Every function hides a classic bug. The docstrings say what the function should do.

def add_tag(tag, tags=None):
    """Return the tags with one more; without a list start a new one."""
    return [*(tags or []), tag]

def remove_short(words):
    """Remove the words shorter than three letters."""
    return [word for word in words if len(word) >= 3]

def discounts(percents):
    """A function for every percent; it takes that percent off a price."""
    return [lambda price, percent=percent: price * (100 - percent) // 100 for percent in percents]

def empty_grid(width, height):
    """A list of rows with dots; the rows are independent."""
    return [["."] * width for _ in range(height)]

def read_number(text):
    """The number, or None if the text isn't a number. Other mistakes must be visible."""
    try:
        return int(text)
    except ValueError:
        return None

def word_lengths(words):
    """The number of words and of letters. \`words\` may be any iterable."""
    words = list(words)
    return len(words), sum(len(word) for word in words)

calls = 0

def count_calls():
    """1 on the first call, then 2, 3..."""
    global calls
    calls += 1
    return calls

# ---- Checks: don't change the code below ----${BUGS_CHECKS}`,
      expectedOutput: "['ai'] ['python']\n['old', 'new']\n['tokens', 'model']\n[90, 80, 50]\n[['x', '.', '.'], ['.', '.', '.']]\n42 0 None\nTypeError\n(3, 6)\n1 2 3\n",
    }),
    pyPractice({
      slug: "ask-documents",
      title: L("Practice: Final project — ask your documents", "Практика: Підсумковий проєкт — запитайте документи"),
      starter: py`import asyncio
import re
from collections.abc import Awaitable, Callable, Iterable, Iterator
from dataclasses import dataclass

from pydantic import BaseModel, ConfigDict, Field, ValidationError

type Model = Callable[[str], Awaitable[str]]

@dataclass(frozen=True)
class Chunk:
    source: str
    text: str

class Answer(BaseModel):
    # TODO: forbid unknown fields; the text isn't empty
    text: str
    sources: list[str]

UNKNOWN = Answer(text="I don't know.", sources=[])

def words(text: str) -> set[str]:
    return set(re.findall(r"\w+", text.lower()))

def split(documents: dict[str, str], size: int) -> Iterator[Chunk]:
    """Cut every document into chunks of \`size\` words, lazily."""
    # TODO
    yield from ()

class Index:
    def __init__(self, chunks: Iterable[Chunk]) -> None:
        self.chunks = list(chunks)

    def search(self, query: str, k: int = 3) -> list[Chunk]:
        """At most k chunks that share the most words with the query. Without common words, none."""
        # TODO
        return []

def build_prompt(question: str, chunks: list[Chunk]) -> str:
    context = "\n".join(f"[{chunk.source}] {chunk.text}" for chunk in chunks)
    return f"Answer in JSON with text and sources.\n{context}\nQuestion: {question}"

async def ask(question: str, index: Index, model: Model, *, timeout: float = 10, attempts: int = 2) -> Answer:
    # TODO: search, ask the model, check its answer, try again, give up with UNKNOWN
    return UNKNOWN

async def ask_many(questions: list[str], index: Index, model: Model, *, timeout: float = 10) -> list[Answer]:
    """Answer all the questions at the same time, in their order."""
    # TODO
    return [UNKNOWN for _ in questions]

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      solution: py`import asyncio
import re
from collections.abc import Awaitable, Callable, Iterable, Iterator
from dataclasses import dataclass

from pydantic import BaseModel, ConfigDict, Field, ValidationError

type Model = Callable[[str], Awaitable[str]]

@dataclass(frozen=True)
class Chunk:
    source: str
    text: str

class Answer(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str = Field(min_length=1)
    sources: list[str]

UNKNOWN = Answer(text="I don't know.", sources=[])

def words(text: str) -> set[str]:
    return set(re.findall(r"\w+", text.lower()))

def split(documents: dict[str, str], size: int) -> Iterator[Chunk]:
    """Cut every document into chunks of \`size\` words, lazily."""
    for source, text in documents.items():
        parts = text.split()
        for start in range(0, len(parts), size):
            yield Chunk(source, " ".join(parts[start : start + size]))

class Index:
    def __init__(self, chunks: Iterable[Chunk]) -> None:
        self.chunks = list(chunks)

    def search(self, query: str, k: int = 3) -> list[Chunk]:
        """At most k chunks that share the most words with the query. Without common words, none."""
        wanted = words(query)
        scored = [(len(wanted & words(chunk.text)), chunk) for chunk in self.chunks]
        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [chunk for score, chunk in scored[:k] if score > 0]

def build_prompt(question: str, chunks: list[Chunk]) -> str:
    context = "\n".join(f"[{chunk.source}] {chunk.text}" for chunk in chunks)
    return f"Answer in JSON with text and sources.\n{context}\nQuestion: {question}"

async def ask(question: str, index: Index, model: Model, *, timeout: float = 10, attempts: int = 2) -> Answer:
    chunks = index.search(question)
    if not chunks:
        return UNKNOWN
    known = {chunk.source for chunk in chunks}
    prompt = build_prompt(question, chunks)
    for _ in range(attempts):
        try:
            async with asyncio.timeout(timeout):
                raw = await model(prompt)
            answer = Answer.model_validate_json(raw)
        except (TimeoutError, ValidationError):
            continue
        if set(answer.sources) <= known:
            return answer
    return UNKNOWN

async def ask_many(questions: list[str], index: Index, model: Model, *, timeout: float = 10) -> list[Answer]:
    """Answer all the questions at the same time, in their order."""
    return await asyncio.gather(*(ask(question, index, model, timeout=timeout) for question in questions))

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      expectedOutput: "generator Chunk(source='tokens.md', text='A token is a piece of')\n9 [('tokens.md', 'A token is a piece of'), ('tokens.md', 'words. One word is often several')]\n[]\nWhat is a token? -> text='A piece of text.' sources=['tokens.md']\nWhat is RAG? -> text='Search plus a model.' sources=['rag.md']\nWhat is the GIL? -> text='A lock.' sources=['gil.md']\nWho reads tokens? -> text=\"I don't know.\" sources=[]\nQuantum physics! -> text=\"I don't know.\" sources=[]\nrequests: 7\nAnswer in JSON with text and sources.\n[tokens.md] A token is a piece of\n[tokens.md] words. One word is often several\n[gil.md] Python code at a time.\nQuestion: What is a token?\n",
    }),
    quiz("python-interview-quiz", L("Quiz: Python at an interview", "Квіз: Python на співбесіді"), [
      q(
        "is-equals",
        L("What's the difference between `==` and `is`?", "Чим `==` відрізняється від `is`?"),
        [
          L("`==` compares values, `is` compares identity", "`==` порівнює значення, а `is` — тотожність"),
          L("`is` is a faster `==`", "`is` — це швидший `==`"),
          L("`is` compares types", "`is` порівнює типи"),
          L("There's none", "Нічим"),
        ],
        "a",
        L("Use `is` for `None` and other single objects. For numbers and strings it may work by chance, because CPython reuses some of them", "`is` призначено для `None` та інших єдиних об'єктів. Для чисел і рядків він може спрацювати випадково, бо CPython перевикористовує деякі з них"),
      ),
      q(
        "argument-passing",
        L("`def f(items): items.append(1); items = []`. The caller passes `x = []`. What is `x` afterwards?", "`def f(items): items.append(1); items = []`. Передали `x = []`. Чому потім дорівнює `x`?"),
        [L("`[]`", "`[]`"), L("`[1]`", "`[1]`"), L("`None`", "`None`"), L("An error", "Помилка")],
        "b",
        L("The function gets a reference to the same list, so `append` is visible outside. The assignment only points the local name at another list", "Функція отримує посилання на той самий список, тож `append` видно зовні. А присвоєння лише переводить локальне ім'я на інший список"),
      ),
      q(
        "shallow-copy",
        L("`a = [[1], [2]]; b = a.copy(); b[0].append(9)`. What is `a`?", "`a = [[1], [2]]; b = a.copy(); b[0].append(9)`. Чому дорівнює `a`?"),
        [L("`[[1], [2]]`", "`[[1], [2]]`"), L("`[[1, 9], [2]]`", "`[[1, 9], [2]]`"), L("`[[9], [2]]`", "`[[9], [2]]`"), L("`[[1], [2], [9]]`", "`[[1], [2], [9]]`")],
        "b",
        L("A shallow copy makes a new outer list with the same inner ones. `copy.deepcopy` copies everything", "Поверхнева копія створює новий зовнішній список із тими самими внутрішніми. Усе копіює `copy.deepcopy`"),
      ),
      q(
        "membership",
        L("You check `x in items` a million times, with 100 000 items. What do you change?", "Ви мільйон разів перевіряєте `x in items`, де 100 000 елементів. Що змінити?"),
        [L("Sort the list", "Відсортувати список"), L("Turn it into a set", "Перетворити його на множину"), L("Turn it into a tuple", "Перетворити його на кортеж"), L("Use a generator", "Взяти генератор")],
        "b",
        L("A list is searched from the start, O(n); a set looks up the hash, O(1) on average", "Список переглядається від початку, O(n); множина шукає за хешем, у середньому O(1)"),
      ),
      q(
        "gil",
        L("Which statement about the GIL is true for the usual build of CPython?", "Яке твердження про GIL правильне для звичайної збірки CPython?"),
        [
          L("It makes all code thread-safe", "Він робить увесь код потокобезпечним"),
          L("It makes threads useless", "Він робить потоки непотрібними"),
          L("One thread at a time runs Python code", "Код Python водночас виконує один потік"),
          L("It works across processes", "Він діє між процесами"),
        ],
        "c",
        L("Threads still help with waiting. `x += 1` can still lose changes, and there's a separate free-threaded build without the GIL", "З очікуванням потоки все одно допомагають. `x += 1` усе ще може губити зміни, а ще є окрема збірка free-threaded без GIL"),
      ),
      q(
        "generator-benefit",
        L("When is a generator better than a list?", "Коли генератор кращий за список?"),
        [
          L("When you need the length", "Коли потрібна довжина"),
          L("When the data is read once and may be large", "Коли дані читають один раз і їх може бути багато"),
          L("When you need `items[5]`", "Коли потрібен `items[5]`"),
          L("When several loops go over the data", "Коли по даних проходять кілька циклів"),
        ],
        "b",
        L("It keeps one item at a time and starts giving results at once. It has no length or index, and can be read only once", "Він тримає по одному елементу й одразу починає давати результати. Але не має ні довжини, ні індексу, і прочитати його можна лише раз"),
      ),
      q(
        "memory",
        L("How does CPython free memory?", "Як CPython звільняє пам'ять?"),
        [
          L("Only at the end of the program", "Лише наприкінці програми"),
          L("By counting references, plus a collector for cycles", "Лічильником посилань і збирачем циклів"),
          L("You call `free`", "Ви викликаєте `free`"),
          L("Only when `del` is used", "Лише коли є `del`"),
        ],
        "b",
        L("An object is freed when its last reference disappears. Objects that refer to each other are found by the garbage collector. `del` removes only a name", "Об'єкт звільняється, коли зникає останнє посилання. Об'єкти, що вказують один на одного, знаходить збирач сміття. `del` прибирає лише ім'я"),
      ),
      q(
        "args-kwargs",
        L("What do `*args` and `**kwargs` hold in `def f(*args, **kwargs)`?", "Що містять `*args` і `**kwargs` у `def f(*args, **kwargs)`?"),
        [L("Two lists", "Два списки"), L("A tuple and a dictionary", "Кортеж і словник"), L("A list and a set", "Список і множину"), L("Two dictionaries", "Два словники")],
        "b",
        L("Positional arguments are collected in a tuple, named ones in a dictionary. In a call the stars do the reverse and unpack", "Позиційні аргументи збираються в кортеж, а іменовані — у словник. У виклику зірочки роблять навпаки: розпаковують"),
      ),
      q(
        "sort-key",
        L("`rows` is a list of `(name, score)`. How do you order it by score, highest first, and by name for equal scores?", "`rows` — список пар `(name, score)`. Як упорядкувати його за оцінкою від найвищої, а за рівних оцінок — за ім'ям?"),
        [
          L("`sorted(rows, reverse=True)`", "`sorted(rows, reverse=True)`"),
          L("`sorted(rows, key=lambda r: (-r[1], r[0]))`", "`sorted(rows, key=lambda r: (-r[1], r[0]))`"),
          L("`rows.sort().reverse()`", "`rows.sort().reverse()`"),
          L("`sorted(rows, key=lambda r: r[1], r[0])`", "`sorted(rows, key=lambda r: r[1], r[0])`"),
        ],
        "b",
        L("Tuples are compared item by item. `rows.sort()` returns None, so the third line fails", "Кортежі порівнюються поелементно. `rows.sort()` повертає None, тож третій рядок упаде"),
      ),
      q(
        "finally-return",
        L("What does `def f():` with `try: return 1` and `finally: print(\"bye\")` do?", "Що зробить `def f():` з `try: return 1` та `finally: print(\"bye\")`?"),
        [
          L("Returns 1 without printing", "Поверне 1 і нічого не надрукує"),
          L("Prints `bye` and returns 1", "Надрукує `bye` і поверне 1"),
          L("Prints `bye` and returns None", "Надрукує `bye` і поверне None"),
          L("Raises an error", "Кине помилку"),
        ],
        "b",
        L("`finally` runs before the function really leaves. A `return` inside `finally` would replace the result and hide exceptions; Python 3.14 warns about it", "`finally` виконується, перш ніж функція справді завершиться. `return` усередині `finally` замінив би результат і приховав винятки; Python 3.14 про це попереджає"),
      ),
    ]),
  ],
};
