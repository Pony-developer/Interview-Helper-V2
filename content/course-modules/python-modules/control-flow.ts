import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CHUNK_CHECKS = py`
text = "one two three four five six seven eight nine ten eleven"
for chunk in chunk_text(text, size=5, overlap=2):
    print(chunk)

print(chunk_text("just three words"))
print(chunk_text(""))
print(len(chunk_text("word " * 100, size=10, overlap=0)))

try:
    chunk_text(text, size=3, overlap=3)
except ValueError as error:
    print("ValueError:", error)
`;

const COMMAND_CHECKS = py`
for line in [
    "/help",
    "/model tiny-7b",
    "/model",
    "/temperature 0.7",
    "/temperature 9",
    "/add 2 3 5",
    "/dance now",
    "",
    "What is a token?",
]:
    print(f"{line!r} -> {handle(line)}")
`;

export const controlFlowModule: ModuleDef = {
  slug: "control-flow",
  title: L("Conditions, loops and functions", "Умови, цикли та функції"),
  slides: [
    lecture("conditions-loops", L("Conditions and loops", "Умови та цикли")),
    pyPractice({
      slug: "chat-commands",
      title: L("Practice: Commands of a chat", "Практика: Команди чату"),
      starter: py`def handle(line):
    match line.split():
        case ["/help"]:
            return "Commands: /help, /model NAME, /temperature N, /add N..."
        # TODO: the other commands
        case _:
            return "TODO"

# ---- Checks: don't change the code below ----${COMMAND_CHECKS}`,
      solution: py`def handle(line):
    match line.split():
        case []:
            return "Say something"
        case ["/help"]:
            return "Commands: /help, /model NAME, /temperature N, /add N..."
        case ["/model", name]:
            return f"Model: {name}"
        case ["/temperature", value] if 0 <= float(value) <= 2:
            return f"Temperature: {float(value)}"
        case ["/temperature", _]:
            return "Temperature must be between 0 and 2"
        case ["/add", *numbers]:
            total = 0
            for number in numbers:
                total += int(number)
            return f"Sum: {total}"
        case [command, *_] if command.startswith("/"):
            return f"Unknown or incomplete command: {command}"
        case words:
            return f"Message of {len(words)} words"

# ---- Checks: don't change the code below ----${COMMAND_CHECKS}`,
      expectedOutput: "'/help' -> Commands: /help, /model NAME, /temperature N, /add N...\n'/model tiny-7b' -> Model: tiny-7b\n'/model' -> Unknown or incomplete command: /model\n'/temperature 0.7' -> Temperature: 0.7\n'/temperature 9' -> Temperature must be between 0 and 2\n'/add 2 3 5' -> Sum: 10\n'/dance now' -> Unknown or incomplete command: /dance\n'' -> Say something\n'What is a token?' -> Message of 4 words\n",
    }),
    lecture("functions", L("Functions and their arguments", "Функції та їхні аргументи")),
    pyPractice({
      slug: "chunk-text",
      title: L("Practice: Split a text into chunks", "Практика: Поділіть текст на фрагменти"),
      starter: py`def chunk_text(text):  # TODO: size and overlap, keyword-only, with defaults
    """Split a text into chunks of at most \`size\` words that share \`overlap\` words."""
    # TODO
    return [text]

# ---- Checks: don't change the code below ----${CHUNK_CHECKS}`,
      solution: py`def chunk_text(text, *, size=8, overlap=2):
    """Split a text into chunks of at most \`size\` words that share \`overlap\` words."""
    if overlap >= size:
        raise ValueError(f"overlap ({overlap}) must be smaller than size ({size})")
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        chunks.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
        start += size - overlap
    return chunks

# ---- Checks: don't change the code below ----${CHUNK_CHECKS}`,
      expectedOutput: "one two three four five\nfour five six seven eight\nseven eight nine ten eleven\n['just three words']\n[]\n10\nValueError: overlap (3) must be smaller than size (3)\n",
    }),
    quiz("control-flow-quiz", L("Quiz: Conditions, loops and functions", "Квіз: Умови, цикли та функції"), [
      q(
        "falsy",
        L("Which of these values are falsy?", "Які з цих значень хибні в умові?"),
        [L("`0`", "`0`"), L("`\"0\"`", "`\"0\"`"), L("`[]`", "`[]`"), L("`[0]`", "`[0]`"), L("`None`", "`None`")],
        ["a", "c", "e"],
        L("Zero, None and empty containers are falsy. `\"0\"` and `[0]` aren't empty, so they are truthy", "Хибні нуль, None і порожні контейнери. `\"0\"` та `[0]` не порожні, тож істинні"),
      ),
      q(
        "or-default",
        L("`limit = user_limit or 10`. What goes wrong when `user_limit` is `0`?", "`limit = user_limit or 10`. Що піде не так, коли `user_limit` дорівнює `0`?"),
        [L("`limit` becomes `True`", "`limit` стане `True`"), L("`limit` becomes 10", "`limit` стане 10"), L("A TypeError", "TypeError"), L("Nothing: `limit` is 0", "Нічого: `limit` дорівнює 0")],
        "b",
        L("`or` returns the first truthy operand, and 0 is falsy. Write `10 if user_limit is None else user_limit`", "`or` повертає перший істинний операнд, а 0 хибний. Пишіть `10 if user_limit is None else user_limit`"),
      ),
      q(
        "range",
        L("What does `list(range(2, 10, 3))` give?", "Що дає `list(range(2, 10, 3))`?"),
        [L("`[2, 5, 8]`", "`[2, 5, 8]`"), L("`[2, 5, 8, 11]`", "`[2, 5, 8, 11]`"), L("`[2, 3, 4]`", "`[2, 3, 4]`"), L("`[3, 6, 9]`", "`[3, 6, 9]`")],
        "a",
        L("From 2, in steps of 3, up to but not including 10", "Від 2 з кроком 3 до 10, не включаючи 10"),
      ),
      q(
        "for-else",
        L("When does the `else` block of a `for` loop run?", "Коли виконується блок `else` циклу `for`?"),
        [
          L("When the sequence is empty, and only then", "Коли послідовність порожня, і лише тоді"),
          L("When the loop ends without `break`", "Коли цикл завершився без `break`"),
          L("After every step", "Після кожного кроку"),
          L("When the body raises an exception", "Коли тіло кидає виняток"),
        ],
        "b",
        L("It means \"no break happened\", so it fits a search: the else branch is \"not found\"", "Він означає «break не було», тож пасує до пошуку: гілка else — це «не знайдено»"),
      ),
      q(
        "mutable-default",
        L("`def add(x, items=[]): items.append(x); return items`. What does the second call `add(2)` return after `add(1)`?", "`def add(x, items=[]): items.append(x); return items`. Що поверне другий виклик `add(2)` після `add(1)`?"),
        [L("`[2]`", "`[2]`"), L("`[1]`", "`[1]`"), L("`[1, 2]`", "`[1, 2]`"), L("A SyntaxError", "SyntaxError")],
        "c",
        L("Defaults are created once, when `def` runs, so every call shares the same list. Use `items=None` and create the list inside", "Значення за замовчуванням створюються один раз, коли виконується `def`, тож усі виклики ділять один список. Пишіть `items=None` і створюйте список усередині"),
      ),
      q(
        "kw-only",
        L("`def search(query, *, limit=5)`. Which calls work?", "`def search(query, *, limit=5)`. Які виклики спрацюють?"),
        [L("`search(\"rag\")`", "`search(\"rag\")`"), L("`search(\"rag\", 3)`", "`search(\"rag\", 3)`"), L("`search(\"rag\", limit=3)`", "`search(\"rag\", limit=3)`"), L("`search(query=\"rag\", limit=3)`", "`search(query=\"rag\", limit=3)`")],
        ["a", "c", "d"],
        L("Parameters after `*` can only be passed by name, so `search(\"rag\", 3)` is a TypeError", "Параметри після `*` можна передати лише за іменем, тож `search(\"rag\", 3)` — це TypeError"),
      ),
    ]),
  ],
};
