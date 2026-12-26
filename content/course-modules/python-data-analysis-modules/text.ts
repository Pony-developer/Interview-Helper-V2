import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TEXT_CHECKS = py`
raw = pd.Series([
    "<p>Hello!&nbsp;My order   isn't here.</p>",
    "Call me: +380 67 123-45-67, or write to anna.k@mail.com",
    "hello! my order isn't here.",
    "Card 4111 1111 1111 1111 was charged twice",
    "ok",
    None,
    "Order 20260115 cost 1500 UAH",
])
clean = clean_text(raw)
for text in clean:
    print(repr(text))
table = prepare(raw, min_length=5)
print(table.to_string())
print("the source is untouched:", raw.iloc[0].startswith("<p>"), len(raw))
`;

const CHUNK_CHECKS = py`
doc = """# Refunds
Money is returned within five days.
The receipt is required.

# Delivery
We deliver on weekdays from nine to six. A courier calls an hour before the visit. Large goods are delivered on Saturday only.
"""
for section in split_sections(doc):
    print(section)

print(windows("a b c d e f g".split(), 4, 1))
print(windows("a b c".split(), 4, 1), windows([], 4, 1))
try:
    windows(["a"], 3, 3)
except ValueError as error:
    print("ValueError:", error)

chunks = chunk_documents({"faq.md": doc}, size=10, overlap=2)
print(chunks[["source", "title", "part", "words"]].to_string())
print(chunks["text"].iloc[1])
print(chunks["text"].iloc[2])
again = chunk_documents({"faq.md": doc}, size=10, overlap=2)
print("ids are unique and stable:", chunks["id"].is_unique, chunks["id"].tolist() == again["id"].tolist())
changed = chunk_documents({"faq.md": doc.replace("five", "ten")}, size=10, overlap=2)
print("only the changed chunk has a new id:", (chunks["id"] != changed["id"]).tolist())
`;

export const textModule: ModuleDef = {
  slug: "text",
  title: L("Preparing text and documents", "Підготовка текстів і документів"),
  slides: [
    lecture("cleaning-text", L("Cleaning text for a model", "Очищення тексту для моделі")),
    pyPractice({
      slug: "clean-texts",
      title: L("Practice: Clean messages and hide personal data", "Практика: Очистьте повідомлення й сховайте персональні дані"),
      starter: py`import html
import re
import pandas as pd

def clean_text(texts):
    """No HTML, single spaces, personal data replaced with [CARD], [PHONE] and [EMAIL]."""
    # TODO
    return texts

def prepare(raw, min_length):
    """A table with text and chars: clean, without gaps, short texts and repetitions. Numbered from 0."""
    # TODO
    return pd.DataFrame({"text": [], "chars": []})

# ---- Checks: don't change the code below ----${TEXT_CHECKS}`,
      solution: py`import html
import re
import pandas as pd

def clean_text(texts):
    """No HTML, single spaces, personal data replaced with [CARD], [PHONE] and [EMAIL]."""
    return (
        texts.str.replace(r"<[^>]+>", " ", regex=True)
        .map(html.unescape, na_action="ignore")
        .str.normalize("NFKC")
        .str.replace(r"\s+", " ", regex=True)
        .str.strip()
        .str.replace(r"\b\d{4}(?:[ -]?\d{4}){3}\b", "[CARD]", regex=True)
        .str.replace(r"\+\d[\d ()-]{8,}\d", "[PHONE]", regex=True)
        .str.replace(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "[EMAIL]", regex=True)
    )

def prepare(raw, min_length):
    """A table with text and chars: clean, without gaps, short texts and repetitions. Numbered from 0."""
    text = clean_text(raw).dropna()
    text = text[text.str.len() >= min_length]
    text = text[~text.str.lower().duplicated()]
    return pd.DataFrame({"text": text, "chars": text.str.len()}).reset_index(drop=True)

# ---- Checks: don't change the code below ----${TEXT_CHECKS}`,
      expectedOutput: "\"Hello! My order isn't here.\"\n'Call me: [PHONE], or write to [EMAIL]'\n\"hello! my order isn't here.\"\n'Card [CARD] was charged twice'\n'ok'\nnan\n'Order 20260115 cost 1500 UAH'\n                                    text  chars\n0            Hello! My order isn't here.     27\n1  Call me: [PHONE], or write to [EMAIL]     37\n2          Card [CARD] was charged twice     29\n3           Order 20260115 cost 1500 UAH     28\nthe source is untouched: True 7\n",
    }),
    lecture("chunking-documents", L("Documents, chunks and datasets", "Документи, фрагменти та набори даних")),
    pyPractice({
      slug: "chunk-documents",
      title: L("Practice: Split documents for search", "Практика: Поділіть документи для пошуку"),
      starter: py`import hashlib
import pandas as pd

def split_sections(text):
    """[(title, body)] for a text whose sections start with a line "# Title"."""
    # TODO
    return []

def windows(words, size, overlap):
    """Lists of at most \`size\` words; each next one repeats the last \`overlap\` words of the previous one."""
    # TODO
    return []

def chunk_documents(documents, size, overlap):
    """documents: {source: text}. A table with id, source, title, part (from 0 in each section), words, text.
    text = "title: words…"; id = the first 12 characters of sha256 of "source|title|text"."""
    # TODO
    return pd.DataFrame(columns=["id", "source", "title", "part", "words", "text"])

# ---- Checks: don't change the code below ----${CHUNK_CHECKS}`,
      solution: py`import hashlib
import pandas as pd

def split_sections(text):
    """[(title, body)] for a text whose sections start with a line "# Title"."""
    sections = []
    for line in text.splitlines():
        if line.startswith("# "):
            sections.append((line[2:].strip(), []))
        elif sections and line.strip():
            sections[-1][1].append(line.strip())
    return [(title, " ".join(lines)) for title, lines in sections]

def windows(words, size, overlap):
    """Lists of at most \`size\` words; each next one repeats the last \`overlap\` words of the previous one."""
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    result = []
    for start in range(0, len(words), size - overlap):
        result.append(words[start:start + size])
        if start + size >= len(words):
            break
    return result

def chunk_documents(documents, size, overlap):
    """documents: {source: text}. A table with id, source, title, part (from 0 in each section), words, text.
    text = "title: words…"; id = the first 12 characters of sha256 of "source|title|text"."""
    rows = []
    for source, document in documents.items():
        for title, body in split_sections(document):
            for part, words in enumerate(windows(body.split(), size, overlap)):
                text = f"{title}: {' '.join(words)}"
                key = hashlib.sha256(f"{source}|{title}|{text}".encode()).hexdigest()[:12]
                rows.append({"id": key, "source": source, "title": title, "part": part, "words": len(words), "text": text})
    return pd.DataFrame(rows)

# ---- Checks: don't change the code below ----${CHUNK_CHECKS}`,
      expectedOutput: "('Refunds', 'Money is returned within five days. The receipt is required.')\n('Delivery', 'We deliver on weekdays from nine to six. A courier calls an hour before the visit. Large goods are delivered on Saturday only.')\n[['a', 'b', 'c', 'd'], ['d', 'e', 'f', 'g']]\n[['a', 'b', 'c']] []\nValueError: overlap must be smaller than size\n   source     title  part  words\n0  faq.md   Refunds     0     10\n1  faq.md  Delivery     0     10\n2  faq.md  Delivery     1     10\n3  faq.md  Delivery     2      7\nDelivery: We deliver on weekdays from nine to six. A courier\nDelivery: A courier calls an hour before the visit. Large goods\nids are unique and stable: True True\nonly the changed chunk has a new id: [True, False, False, False]\n",
    }),
    quiz("text-quiz", L("Quiz: Text and documents", "Квіз: Тексти й документи"), [
      q(
        "over-clean",
        L("You prepare tickets for a language model. Which step does harm?", "Ви готуєте звернення для мовної моделі. Який крок зашкодить?"),
        [
          L("Removing HTML tags", "Прибрати теги HTML"),
          L("Removing duplicates", "Прибрати дублікати"),
          L("Removing punctuation and stop words", "Прибрати розділові знаки та стоп-слова"),
          L("Replacing card numbers with a mark", "Замінити номери карток позначкою"),
        ],
        "c",
        L("\"Not\" is a stop word, and without it a complaint becomes praise. Such cleaning was needed for word counts, while modern models understand ordinary text", "«Не» — це стоп-слово, і без нього скарга стає похвалою. Таке очищення було потрібне для підрахунку слів, а сучасні моделі розуміють звичайний текст"),
      ),
      q(
        "overlap",
        L("What's the overlap of neighbouring chunks for?", "Навіщо сусіднім фрагментам перекриття?"),
        [
          L("So that a thought cut at the border is whole in one of them", "Щоб думка, розрізана на межі, була цілою в одному з них"),
          L("To have more chunks, so that search is faster", "Щоб фрагментів було більше, а пошук був швидший"),
          L("To make the chunks equal in length", "Щоб фрагменти були однакової довжини"),
          L("The embedding model requires it", "Цього вимагає модель ембедингів"),
        ],
        "a",
        L("The price is more chunks and repeated text in results. Splitting by headings and paragraphs reduces the need for it", "Ціна — більше фрагментів і повторення тексту в результатах. Поділ за заголовками й абзацами зменшує цю потребу"),
      ),
      q(
        "metadata",
        L("Which information should be stored with every chunk?", "Яку інформацію варто зберігати з кожним фрагментом?"),
        [
          L("None, the text is enough", "Жодної, досить тексту"),
          L("The source, the title of the section and the date of the version", "Джерело, назву розділу й дату версії"),
          L("Only its number", "Лише його номер"),
          L("The name of the programmer who wrote the code", "Ім'я програміста, який писав код"),
        ],
        "b",
        L("With it you can show the user where the answer is from, filter old versions and delete the chunks of a removed document", "Із нею можна показати користувачу, звідки відповідь, відфільтрувати старі версії й видалити фрагменти вилученого документа"),
      ),
      q(
        "group-split",
        L("Tickets from one customer often repeat. How do you split them into training and test sets?", "Звернення одного клієнта часто повторюються. Як поділити їх на навчальний і тестовий набори?"),
        [
          L("At random by tickets", "Випадково за зверненнями"),
          L("Put long tickets into the test", "Довгі звернення — у тест"),
          L("Put the same tickets into both sets", "Ті самі звернення — в обидва набори"),
          L("By customers, each one in one set", "За клієнтами, кожен в одному наборі"),
        ],
        "d",
        L("Otherwise almost the same text will be in both, and the score will show memory and not understanding", "Інакше майже однаковий текст буде в обох, і оцінка покаже пам'ять, а не розуміння"),
      ),
      q(
        "nfkc",
        L("Two strings look the same, but `a == b` is False. What do you check first?", "Два рядки виглядають однаково, але `a == b` дає False. Що перевірити спершу?"),
        [
          L("The length of the file", "Довжину файлу"),
          L("The version of Python", "Версію Python"),
          L("Invisible and look-alike characters", "Невидимі та схожі символи"),
          L("The order of the rows", "Порядок рядків"),
        ],
        "c",
        L("A no-break space, a combined \"й\", a Latin \"i\" in a Ukrainian word. `unicodedata.normalize` fixes a part of them, `repr` and `unicodedata.name` show the rest", "Нерозривний пробіл, складена «й», латинська «i» в українському слові. Частину виправляє `unicodedata.normalize`, решту показують `repr` та `unicodedata.name`"),
      ),
      q(
        "jsonl",
        L("Why are datasets for language models usually stored in JSONL?", "Чому набори даних для мовних моделей зазвичай зберігають у JSONL?"),
        [
          L("One record per line can be read and appended piece by piece", "Записи по одному в рядку можна читати й дописувати частинами"),
          L("It takes less space than any other format", "Він займає менше місця за будь-який інший формат"),
          L("It checks the types of all the fields by itself", "Він сам перевіряє типи всіх полів"),
          L("It can't contain line breaks in the text", "Він не може містити переносів рядка в тексті"),
        ],
        "a",
        L("A line break inside a text is written as \\n, so a record always stays on one line. A broken line spoils only itself", "Перенос усередині тексту записується як \\n, тож запис завжди лишається в одному рядку. Зіпсований рядок псує лише себе"),
      ),
    ]),
  ],
};
