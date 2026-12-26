import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PAGES_HEAD = py`import re
from collections import Counter

EDGE = 2                                        # how many lines at the top and at the bottom may be a header or a footer
ITEM = re.compile(r"(?:[-•–]|\d+[.)])\s")       # a new item of a list begins like this

def mask(line):
    """The same for "Page 3 of 20" and "Page 4 of 20"."""
    return re.sub(r"\d+", "#", " ".join(line.split())).lower()
`;

const PAGES_CHECKS = py`
PAGES = ["""Lampa LLC   Rules for customers
Returns

A lamp can be returned within 14 days
of the day of deliv-
ery. The customer needs:
- the receipt;
- the box, if there
is one.

The money comes back to the card, and the bank may
Confidential
Page 1 of 4""", """Lampa LLC   Rules for customers
take up to 5 days.

Delivery

Page 2 of 4 of the old rules is no longer in force.
The courier calls beforehand.
Confidential
Page 2 of 4""", """

  """, """Lampa LLC   Rules for customers
Warranty: 24 months. A well-
Known brand gives more.

It covers:
1) the switch;
2) the wire.
Confidential
Page 4 of 4"""]

print(sorted(repeated(PAGES)))
for page, text in clean(PAGES):
    print(page, repr(text))
print("scans:", needs_ocr(PAGES), needs_ocr(["Page 1", "ї" * 20]))
print("two pages aren't enough to judge:", repeated(PAGES[:2]), clean(["One\nline.", ""]))
`;

const SPLIT_HEAD = py`import re
from dataclasses import dataclass

@dataclass(frozen=True)
class Chunk:
    id: str
    path: str   # the headings above the text: "Returns > Terms"
    text: str

    @property
    def for_search(self):
        """What the embedding is computed from."""
        return f"{self.path}\n{self.text}"

def size(text):
    return len(text.split())

def is_table(block):
    return block.startswith("|")

def is_code(block):
    return block.startswith("~~~")
`;

const SPLIT_CHECKS = py`
TEXT = """The rules of the shop Lampa.

# Returns

A lamp can be returned within 14 days. It must be clean. The box isn't necessary.

## Money

The money comes back to the card.

It takes up to 5 days. A bank may be slower.

# Lamps

| lamp | bulb | power |
| --- | --- | --- |
| Aurora | E27 | 60 W |
| Luna | E14 | 40 W |
| Sol | GU10 | 7 W |

~~~
# this isn't a heading

lamp.connect(address="192.168.0.7", password="write yours here")
~~~

## Returns

See above.
"""

print([path for path, _ in sections(TEXT)])
print([size(b) for b in blocks(dict(sections(TEXT))["Lamps"])])
chunks = split(TEXT, "rules.md", 20)
for c in chunks:
    print(f"[{c.id}] {c.path} ({size(c.text)})")
    print("   " + c.text.replace("\n", "\n   "))
print("---")
for limit in (12, 1000):
    chunks = split(TEXT, "rules.md", limit)
    print(limit, [size(c.text) for c in chunks])
print("the sentences stay whole:", [c.text for c in split("# A\n\nOne two three four. Five six seven. Eight nine.", "a", 5)])
print("for the search:", repr(split(TEXT, "rules.md", 1000)[2].for_search))
`;

export const chunksModule: ModuleDef = {
  slug: "documents-and-chunks",
  title: L("Documents and chunks", "Документи та фрагменти"),
  slides: [
    lecture("loading-documents", L("Loading and cleaning documents", "Завантаження та очищення документів")),
    pyPractice({
      slug: "clean-pages",
      title: L("Practice: Cleaning pages", "Практика: Очистити сторінки"),
      starter: py`${PAGES_HEAD}
def repeated(pages, share=0.6):
    """The masks of the lines that stand at the edges of most pages."""
    # TODO
    return set()

def clean(pages):
    """Pairs (the number of the page where the paragraph begins, the paragraph)."""
    # TODO
    return []

def needs_ocr(pages, minimum=20):
    """The numbers of the pages with fewer letters than minimum."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${PAGES_CHECKS}`,
      solution: py`${PAGES_HEAD}
def edges(lines):
    """The numbers of the first and last non-empty lines."""
    full = [i for i, line in enumerate(lines) if line.strip()]
    return set(full[:EDGE] + full[-EDGE:])

def repeated(pages, share=0.6):
    """The masks of the lines that stand at the edges of most pages."""
    if len(pages) < 3:
        return set()
    counts = Counter()
    for page in pages:
        lines = page.splitlines()
        counts.update({mask(lines[i]) for i in edges(lines)})
    return {line for line, n in counts.items() if n >= share * len(pages)}

def join(start, end):
    if start.endswith("-") and end[:1].islower():
        return start[:-1] + end
    return f"{start} {end}"

def clean(pages):
    """Pairs (the number of the page where the paragraph begins, the paragraph)."""
    furniture, result = repeated(pages), []
    for number, page in enumerate(pages, 1):
        lines = page.splitlines()
        borders = edges(lines)
        paragraphs, fresh = [], True
        for i, line in enumerate(lines):
            line = " ".join(line.split())
            if i in borders and mask(line) in furniture:
                continue
            if not line:
                fresh = True
            elif fresh or ITEM.match(line):
                paragraphs.append(line)
                fresh = False
            else:
                paragraphs[-1] = join(paragraphs[-1], line)
        if result and paragraphs and paragraphs[0][0].islower() and result[-1][1][-1] not in ".!?:;»”\"":
            start, text = result[-1]
            result[-1] = (start, join(text, paragraphs.pop(0)))
        result += [(number, text) for text in paragraphs]
    return result

def needs_ocr(pages, minimum=20):
    """The numbers of the pages with fewer letters than minimum."""
    return [number for number, page in enumerate(pages, 1) if sum(ch.isalpha() for ch in page) < minimum]

# ---- Checks: don't change the code below ----${PAGES_CHECKS}`,
      expectedOutput: "['confidential', 'lampa llc rules for customers', 'page # of #']\n1 'Returns'\n1 'A lamp can be returned within 14 days of the day of delivery. The customer needs:'\n1 '- the receipt;'\n1 '- the box, if there is one.'\n1 'The money comes back to the card, and the bank may take up to 5 days.'\n2 'Delivery'\n2 'Page 2 of 4 of the old rules is no longer in force. The courier calls beforehand.'\n4 'Warranty: 24 months. A well- Known brand gives more.'\n4 'It covers:'\n4 '1) the switch;'\n4 '2) the wire.'\nscans: [3] [1]\ntwo pages aren't enough to judge: set() [(1, 'One line.')]\n",
    }),
    lecture("splitting-documents", L("Splitting into chunks", "Поділ на фрагменти")),
    pyPractice({
      slug: "split-markdown",
      title: L("Practice: Splitting by structure", "Практика: Поділ за структурою"),
      starter: py`${SPLIT_HEAD}
def sections(text):
    """Pairs (the path of headings, the text under the last of them), without empty ones."""
    # TODO
    return [("Lamps", text)]

def blocks(text):
    """Paragraphs, whole tables and whole pieces of code."""
    # TODO
    return [text]

def split(text, source, limit):
    """Chunks of at most limit words, except for code."""
    # TODO
    return [Chunk(f"{source}#{i}", "", "") for i in range(3)]

# ---- Checks: don't change the code below ----${SPLIT_CHECKS}`,
      solution: py`${SPLIT_HEAD}
def sections(text):
    """Pairs (the path of headings, the text under the last of them), without empty ones."""
    result, path, lines, code = [], [], [], False
    def close():
        body = "\n".join(lines).strip()
        if body:
            result.append((" > ".join(title for _, title in path), body))
        lines.clear()
    for line in text.splitlines():
        if line.startswith("~~~"):
            code = not code
        heading = None if code else re.match(r"(#+) (.+)", line)
        if heading:
            close()
            level = len(heading[1])
            path = [(l, t) for l, t in path if l < level] + [(level, heading[2].strip())]
        else:
            lines.append(line)
    close()
    return result

def blocks(text):
    """Paragraphs, whole tables and whole pieces of code."""
    result, code = [], False
    for part in text.split("\n\n"):
        if code:
            result[-1] += "\n\n" + part
        elif part.strip():
            result.append(part.strip())
        if part.count("~~~") % 2:
            code = not code
    return result

def pack(parts, separator, limit):
    """Join neighbours while they fit."""
    result = []
    for part in parts:
        if result and size(result[-1]) + size(part) <= limit:
            result[-1] += separator + part
        else:
            result.append(part)
    return result

def pieces(block, limit):
    """A block that's too large -> parts."""
    if size(block) <= limit or is_code(block):
        return [block]
    if is_table(block):
        first, line, *rows = block.split("\n")
        head = f"{first}\n{line}"
        return [f"{head}\n{part}" for part in pack(rows, "\n", limit - size(head))]
    return pack(re.split(r"(?<=[.!?])\s+", block), " ", limit)

def split(text, source, limit):
    """Chunks of at most limit words, except for code."""
    result = []
    for path, body in sections(text):
        parts = [piece for block in blocks(body) for piece in pieces(block, limit)]
        for part in pack(parts, "\n\n", limit):
            result.append(Chunk(f"{source}#{len(result)}", path, part))
    return result

# ---- Checks: don't change the code below ----${SPLIT_CHECKS}`,
      expectedOutput: "['', 'Returns', 'Returns > Money', 'Lamps', 'Lamps > Returns']\n[38, 11]\n[rules.md#0]  (6)\n   The rules of the shop Lampa.\n[rules.md#1] Returns (16)\n   A lamp can be returned within 14 days. It must be clean. The box isn't necessary.\n[rules.md#2] Returns > Money (18)\n   The money comes back to the card.\n   \n   It takes up to 5 days. A bank may be slower.\n[rules.md#3] Lamps (22)\n   | lamp | bulb | power |\n   | --- | --- | --- |\n   | Aurora | E27 | 60 W |\n[rules.md#4] Lamps (22)\n   | lamp | bulb | power |\n   | --- | --- | --- |\n   | Luna | E14 | 40 W |\n[rules.md#5] Lamps (22)\n   | lamp | bulb | power |\n   | --- | --- | --- |\n   | Sol | GU10 | 7 W |\n[rules.md#6] Lamps (11)\n   ~~~\n   # this isn't a heading\n   \n   lamp.connect(address=\"192.168.0.7\", password=\"write yours here\")\n   ~~~\n[rules.md#7] Lamps > Returns (2)\n   See above.\n---\n12 [6, 12, 4, 7, 11, 22, 22, 22, 11, 2]\n1000 [6, 16, 18, 49, 2]\nthe sentences stay whole: ['One two three four.', 'Five six seven. Eight nine.']\nfor the search: 'Returns > Money\\nThe money comes back to the card.\\n\\nIt takes up to 5 days. A bank may be slower.'\n",
    }),
    quiz("chunks-quiz", L("Quiz: Documents and chunks", "Квіз: Документи та фрагменти"), [
      q(
        "chunk-too-large",
        L("What happens to the search if a chunk is ten pages long?", "Що станеться з пошуком, якщо фрагмент має десять сторінок?"),
        [
          L("Its vector averages many topics and isn't close to any question", "Його вектор усереднює багато тем і не близький до жодного питання"),
          L("The search becomes more exact, since the chunk has more context", "Пошук стане точнішим, адже у фрагменті більше контексту"),
          L("Nothing: the length of a text doesn't affect its embedding", "Нічого: довжина тексту не впливає на ембединг"),
          L("The vector will have ten times as many dimensions", "Вектор матиме вдесятеро більше вимірів"),
        ],
        "a",
        L("Besides, a model may cut off the end of a text that's too long, and in the prompt one such chunk takes the place of twenty.", "До того ж модель може обрізати кінець задовгого тексту, а в промпті один такий фрагмент займе місце двадцяти."),
      ),
      q(
        "chunk-lost-context",
        L("The chunk “It's 24 months for them, except for the bulbs” is never found by a question about the warranty. What's the simplest cure?", "Фрагмент «Для них це 24 місяці, крім лампочок» ніколи не знаходиться за питанням про гарантію. Які найпростіші ліки?"),
        [
          L("Raise the number of dimensions of the embedding", "Збільшити кількість вимірів ембединга"),
          L("Take the results with the lowest similarity", "Брати результати з найменшою схожістю"),
          L("Add the headings above it to the text", "Додати до тексту заголовки над ним"),
          L("Remove the short chunks from the index", "Прибрати з індексу короткі фрагменти"),
        ],
        "c",
        L("With “Lamps > Warranty” in front, the chunk speaks for itself: both the embedding and the search by words will find it.", "Із «Лампи > Гарантія» спереду фрагмент говорить сам за себе: його знайдуть і ембединг, і пошук за словами."),
      ),
      q(
        "chunk-table",
        L("A price list of 300 rows doesn't fit into a chunk. How should it be cut?", "Прайс на 300 рядків не вміщується у фрагмент. Як його розрізати?"),
        [
          L("Every 500 characters, like any other text", "Кожні 500 символів, як будь-який інший текст"),
          L("By rows, repeating the header in each part", "За рядками, повторюючи шапку в кожній частині"),
          L("By columns: the names apart from the prices", "За колонками: назви товарів окремо від їхніх цін"),
          L("Leave only the header with the first row", "Лишити саму шапку з першим рядком"),
        ],
        "b",
        L("Without the header, “Luna | E14 | 40” is a riddle. And for questions such as “which is the cheapest?” a table is better kept in a database.", "Без шапки «Luna | E14 | 40» — загадка. А для питань на кшталт «яка найдешевша?» таблицю краще тримати в базі даних."),
      ),
      q(
        "chunk-overlap",
        L("Why do neighbouring chunks sometimes overlap?", "Навіщо сусідні фрагменти іноді перекриваються?"),
        [
          L("To make the index larger and therefore more reliable", "Щоб індекс був більшим, а отже надійнішим"),
          L("Embedding models don't accept texts without repeats", "Моделі ембедингів не приймають текстів без повторів"),
          L("So that the model reads the important things twice", "Щоб модель прочитала важливе двічі"),
          L("So that a thought on the border is whole in at least one of them", "Щоб думка на межі була цілою хоча б в одному"),
        ],
        "d",
        L("It's needed with cutting by length. If the text is cut by paragraphs and sections, there's much less use in it, and duplicates get in the way.", "Воно потрібне, коли ріжуть за довжиною. Якщо текст ділять за абзацами й розділами, користі набагато менше, а дублікати заважають."),
      ),
      q(
        "chunk-metadata",
        L("Which metadata are worth saving with a chunk? Choose all that apply.", "Які метадані варто зберігати з фрагментом? Виберіть усі правильні варіанти."),
        [
          L("The address of the document and the page or section", "Адресу документа та сторінку або розділ"),
          L("The date of the update and who may see it", "Дату оновлення й те, хто може його бачити"),
          L("The average cosine to all the other chunks", "Середній косинус до всіх інших фрагментів"),
          L("The number of users online at the time", "Кількість користувачів онлайн на той час"),
        ],
        ["a", "b"],
        L("The first is needed for a link in the answer, the second for filters. Adding them later means processing all the documents anew.", "Перше потрібне для посилання у відповіді, друге — для фільтрів. Додавати їх згодом означає обробляти всі документи заново."),
      ),
      q(
        "chunk-parent",
        L("What's the idea of “small to search, large to read”?", "У чому ідея «маленьке для пошуку, велике для читання»?"),
        [
          L("Small documents are searched first and large ones at night", "Малі документи шукають першими, а великі — вночі"),
          L("A small model searches, and a large one writes the answer", "Мала модель шукає, а велика пише відповідь"),
          L("A small chunk is found, and the section around it goes to the model", "Знаходять малий фрагмент, а моделі дають розділ навколо нього"),
          L("Short questions get short answers, and long ones get long and detailed ones", "На короткі питання дають короткі відповіді, а на довгі — довгі й докладні"),
        ],
        "c",
        L("A small chunk has an exact vector, and a large one enough context. For this each chunk remembers its section.", "Малий фрагмент має точний вектор, а великий — достатньо контексту. Для цього кожен фрагмент пам'ятає свій розділ."),
      ),
    ]),
  ],
};
