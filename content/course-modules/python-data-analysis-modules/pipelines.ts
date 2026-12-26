import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PIPELINE_CHECKS = py`
def write(day, text):
    RAW.mkdir(exist_ok=True)
    (RAW / f"{day}.csv").write_text(text, encoding="utf-8")

write("2026-05-01", "id,user,amount\n1,anna,100\n2,ivan,50\n2,ivan,50\n")
write("2026-05-02", "id,user,amount\n3,anna,abc\n4,olha,70\n")

print("first run:", run())
print("second run:", run())
write("2026-05-03", "id,user,amount\n5,ivan,30\n")
print("a new day:", run())
print(sorted(path.name for path in CLEAN.iterdir()))

table = load_all()
print(table.to_string())
print({name: str(kind) for name, kind in table.dtypes.items()})

print("forced:", run(force=["2026-05-01"]))
print("still no repetitions:", len(load_all()) == len(table))

write("2026-05-04", "id;user;amount\n6;anna;10\n")
try:
    run()
except ValueError as error:
    print("ValueError:", error)
print("nothing half-made is left:", sorted(path.name for path in CLEAN.iterdir()))
`;

const QUALITY_CHECKS = py`
RULES = [
    Rule("id is unique", "error", lambda df: df["id"].duplicated()),
    Rule("amount is positive", "error", lambda df: ~(df["amount"] > 0)),
    Rule("known status", "warning", lambda df: ~df["status"].isin(["new", "paid"])),
    Rule("email is given", "warning", lambda df: df["email"].isna()),
]
good = pd.DataFrame({"id": [1, 2, 3], "amount": [10.0, 5.5, 8.0], "status": ["new", "paid", "paid"], "email": ["a@x.com", "b@x.com", "c@x.com"]})
bad = pd.DataFrame({"id": [1, 2, 2, 4], "amount": [10.0, -5.0, 8.0, None], "status": ["new", "paid", "lost", "paid"], "email": ["a@x.com", None, None, "d@x.com"]})

print(check(good, RULES).to_string())
report = check(bad, RULES)
print(report.to_string())
print("passed:", passed(check(good, RULES)), passed(report))

accepted, rejected = split_rows(bad, RULES)
print("accepted ids:", accepted["id"].tolist())
print(rejected[["id", "reasons"]].to_string())

old = pd.Series([1.0, 2, 2, 3, 3, 3, 4, 4, 5, 9])
print("same data:", drift(old, old, [2.5, 3.5]))
print("small change:", drift(old, pd.Series([1.0, 2, 2, 3, 3, 4, 4, 4, 5, 9]), [2.5, 3.5]))
print("another world:", drift(old, pd.Series([1.0] * 8 + [3, 5]), [2.5, 3.5]))
`;

export const pipelinesModule: ModuleDef = {
  slug: "pipelines",
  title: L("Data pipelines and quality", "Конвеєри даних і якість"),
  slides: [
    lecture("reproducible-pipelines", L("From a notebook to a pipeline", "Від ноутбука до конвеєра")),
    pyPractice({
      slug: "daily-pipeline",
      title: L("Practice: A pipeline that can be run twice", "Практика: Конвеєр, який можна запустити двічі"),
      starter: py`from pathlib import Path
import pandas as pd

RAW, CLEAN = Path("raw"), Path("clean")
COLUMNS = ["id", "user", "amount"]

def transform(raw):
    """No repeated rows; amount is a number, rows where it can't be read are dropped."""
    # TODO: if the columns aren't COLUMNS, raise ValueError(f"unexpected columns: {list(raw.columns)}")
    return raw

def run(force=()):
    """Process the days from RAW that aren't in CLEAN yet, and the ones in force. Return the list of processed days."""
    # TODO
    return []

def load_all():
    """All the clean days in one table with the column day (a date), numbered from 0."""
    # TODO
    return pd.DataFrame({"id": []})

# ---- Checks: don't change the code below ----${PIPELINE_CHECKS}`,
      solution: py`from pathlib import Path
import pandas as pd

RAW, CLEAN = Path("raw"), Path("clean")
COLUMNS = ["id", "user", "amount"]

def transform(raw):
    """No repeated rows; amount is a number, rows where it can't be read are dropped."""
    if list(raw.columns) != COLUMNS:
        raise ValueError(f"unexpected columns: {list(raw.columns)}")
    amount = pd.to_numeric(raw["amount"], errors="coerce").astype("float64")
    return raw.assign(amount=amount).dropna(subset=["amount"]).drop_duplicates()

def run(force=()):
    """Process the days from RAW that aren't in CLEAN yet, and the ones in force. Return the list of processed days."""
    CLEAN.mkdir(exist_ok=True)
    processed = []
    for source in sorted(RAW.glob("*.csv")):
        target = CLEAN / source.name
        if target.exists() and source.stem not in force:
            continue
        clean = transform(pd.read_csv(source))
        temporary = target.with_suffix(".tmp")
        clean.to_csv(temporary, index=False)
        temporary.replace(target)
        processed.append(source.stem)
    return processed

def load_all():
    """All the clean days in one table with the column day (a date), numbered from 0."""
    days = [pd.read_csv(path).assign(day=pd.Timestamp(path.stem)) for path in sorted(CLEAN.glob("*.csv"))]
    return pd.concat(days, ignore_index=True).astype({"amount": "float64"})

# ---- Checks: don't change the code below ----${PIPELINE_CHECKS}`,
      expectedOutput: "first run: ['2026-05-01', '2026-05-02']\nsecond run: []\na new day: ['2026-05-03']\n['2026-05-01.csv', '2026-05-02.csv', '2026-05-03.csv']\n   id  user  amount        day\n0   1  anna   100.0 2026-05-01\n1   2  ivan    50.0 2026-05-01\n2   4  olha    70.0 2026-05-02\n3   5  ivan    30.0 2026-05-03\n{'id': 'int64', 'user': 'str', 'amount': 'float64', 'day': 'datetime64[us]'}\nforced: ['2026-05-01']\nstill no repetitions: True\nValueError: unexpected columns: ['id;user;amount']\nnothing half-made is left: ['2026-05-01.csv', '2026-05-02.csv', '2026-05-03.csv']\n",
    }),
    lecture("data-quality", L("Data quality checks", "Перевірка якості даних")),
    pyPractice({
      slug: "quality-gate",
      title: L("Practice: A gate for bad data", "Практика: Застава для поганих даних"),
      starter: py`from dataclasses import dataclass
from typing import Callable
import numpy as np
import pandas as pd

@dataclass
class Rule:
    name: str
    level: str                                          # "error" or "warning"
    broken: Callable[[pd.DataFrame], pd.Series]         # True for the rows that break the rule

def check(df, rules):
    """A table with rule, level, failed (rows) and share (of all rows, 2 digits), in the order of the rules."""
    # TODO
    return pd.DataFrame({"rule": [], "level": [], "failed": [], "share": []})

def passed(report):
    """True if no "error" rule is broken."""
    # TODO
    return True

def split_rows(df, rules):
    """(rows without errors, rows with errors and the column reasons: names of the broken "error" rules joined by "; ")"""
    # TODO
    return df, df.assign(reasons="")

def drift(old, new, borders):
    """The population stability index: Σ (new − old)·ln(new / old) over the shares in the intervals, 3 digits."""
    # TODO: the edges are −∞, borders, +∞; a share below 0.001 counts as 0.001
    return 0.0

# ---- Checks: don't change the code below ----${QUALITY_CHECKS}`,
      solution: py`from dataclasses import dataclass
from typing import Callable
import numpy as np
import pandas as pd

@dataclass
class Rule:
    name: str
    level: str                                          # "error" or "warning"
    broken: Callable[[pd.DataFrame], pd.Series]         # True for the rows that break the rule

def check(df, rules):
    """A table with rule, level, failed (rows) and share (of all rows, 2 digits), in the order of the rules."""
    rows = []
    for rule in rules:
        broken = rule.broken(df)
        rows.append({"rule": rule.name, "level": rule.level, "failed": int(broken.sum()), "share": round(float(broken.mean()), 2)})
    return pd.DataFrame(rows)

def passed(report):
    """True if no "error" rule is broken."""
    return not bool(((report["level"] == "error") & (report["failed"] > 0)).any())

def split_rows(df, rules):
    """(rows without errors, rows with errors and the column reasons: names of the broken "error" rules joined by "; ")"""
    reasons = pd.Series([[] for _ in range(len(df))], index=df.index)
    for rule in rules:
        if rule.level == "error":
            for label in df.index[rule.broken(df)]:
                reasons[label].append(rule.name)
    bad = reasons.map(len) > 0
    return df[~bad], df[bad].assign(reasons=reasons[bad].map("; ".join))

def drift(old, new, borders):
    """The population stability index: Σ (new − old)·ln(new / old) over the shares in the intervals, 3 digits."""
    edges = [-np.inf, *borders, np.inf]
    a, b = (np.maximum(np.histogram(s, bins=edges)[0] / len(s), 0.001) for s in (old, new))
    return round(float(np.sum((b - a) * np.log(b / a))), 3)

# ---- Checks: don't change the code below ----${QUALITY_CHECKS}`,
      expectedOutput: "                 rule    level  failed  share\n0        id is unique    error       0    0.0\n1  amount is positive    error       0    0.0\n2        known status  warning       0    0.0\n3      email is given  warning       0    0.0\n                 rule    level  failed  share\n0        id is unique    error       1   0.25\n1  amount is positive    error       2   0.50\n2        known status  warning       1   0.25\n3      email is given  warning       2   0.50\npassed: True False\naccepted ids: [1]\n   id             reasons\n1   2  amount is positive\n2   2        id is unique\n3   4  amount is positive\nsame data: 0.0\nsmall change: 0.063\nanother world: 1.126\n",
    }),
    quiz("pipelines-quiz", L("Quiz: Pipelines and quality", "Квіз: Конвеєри та якість"), [
      q(
        "idempotent",
        L("A pipeline is **idempotent**. What does it mean?", "Конвеєр **ідемпотентний**. Що це означає?"),
        [
          L("It never fails", "Він ніколи не падає"),
          L("It works only once", "Він працює лише раз"),
          L("Running it twice gives the same result as once", "Двічі запустити — те саме, що раз"),
          L("It processes all the days in parallel", "Він обробляє всі дні паралельно"),
        ],
        "c",
        L("After a failure you can simply run it again. Appending to a file breaks this: the second run doubles the rows", "Після збою його можна просто запустити знову. Дописування у файл це ламає: другий запуск подвоює рядки"),
      ),
      q(
        "raw",
        L("What do you do with the raw files after cleaning?", "Що робити із сирими файлами після очищення?"),
        [
          L("Keep them unchanged", "Зберігати без змін"),
          L("Delete them to save space", "Видалити заради місця"),
          L("Overwrite them with the clean version", "Перезаписати чистою версією"),
          L("Correct the mistakes in them by hand", "Виправити в них помилки вручну"),
        ],
        "a",
        L("If a mistake is found in the cleaning, everything can be computed again. The exception is personal data, which has a deadline for deletion", "Якщо в очищенні знайдеться помилка, усе можна перерахувати. Виняток — персональні дані, які мають строк видалення"),
      ),
      q(
        "temporary",
        L("Why write into a temporary file and then rename it?", "Навіщо писати в тимчасовий файл, а потім перейменовувати?"),
        [
          L("It's faster", "Так швидше"),
          L("The file takes less space", "Файл займає менше місця"),
          L("Windows can't write directly", "Windows не вміє писати напряму"),
          L("So that nobody sees a half-written file", "Щоб ніхто не побачив недописаного файлу"),
        ],
        "d",
        L("Renaming within one disk happens at once. If the program dies halfway, the old version stays whole", "Перейменування в межах диска відбувається одразу. Якщо програма загине на пів дорозі, стара версія лишиться цілою"),
      ),
      q(
        "silent",
        L("Which failure is the most dangerous?", "Який збій найнебезпечніший?"),
        [
          L("The program stops with an error at night", "Програма зупиняється вночі з помилкою"),
          L("The file arrives half empty, and nobody notices", "Файл приходить напівпорожнім, і ніхто не помічає"),
          L("The disk is full", "Диск заповнено"),
          L("The server is restarted", "Сервер перезапущено"),
        ],
        "b",
        L("The others are visible at once. Bad data goes quietly into reports and models, so check the number of rows, gaps and ranges", "Решту видно одразу. А погані дані тихо йдуть у звіти й моделі, тож перевіряйте кількість рядків, пропуски та діапазони"),
      ),
      q(
        "drift",
        L("The model hasn't changed, but its answers have become worse. What do you check?", "Модель не змінилася, але відповідає гірше. Що перевірити?"),
        [
          L("Whether today's data is like the training data", "Чи сьогоднішні дані схожі на навчальні"),
          L("Whether the weights have worn out", "Чи не зносилися ваги"),
          L("The version of the operating system", "Версію операційної системи"),
          L("Whether the number of layers in the model is right", "Чи правильна в моделі кількість шарів"),
        ],
        "a",
        L("It's called data drift: new products, new users, another format of the source. Compare the distributions of the inputs", "Це дрейф даних: нові товари, нові користувачі, інший формат джерела. Порівняйте розподіли входів"),
      ),
      q(
        "strict",
        L("One row in a million has a negative price. What should the pipeline do?", "В одному рядку з мільйона ціна від'ємна. Що має зробити конвеєр?"),
        [
          L("Stop and throw away the whole day", "Зупинитися й викинути весь день"),
          L("Replace the price with zero", "Замінити ціну нулем"),
          L("Put this row aside, report it, and go on", "Відкласти цей рядок, повідомити й іти далі"),
          L("Say nothing", "Нічого не казати"),
        ],
        "c",
        L("And if there are suddenly 20% of them, then stop: something has broken in the source. The limit is part of the rule", "А якщо таких раптом 20%, тоді зупинитися: щось зламалося в джерелі. Межа — частина правила"),
      ),
    ]),
  ],
};
