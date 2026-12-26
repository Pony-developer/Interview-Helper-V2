import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const JSONL_CHECKS = py`
path = Path("questions.jsonl")
save(path, [{"question": "Що таке RAG?", "id": 1}, {"question": "What is a token?", "id": 2}])
print(path.read_text(encoding="utf-8"), end="")

with path.open("a", encoding="utf-8") as file:
    file.write('\n{"question": broken}\n{"id": 5}\n{"question": "Last one", "id": 6}\n')

records, problems = load(path)
print([record["id"] for record in records])
for problem in problems:
    print("-", problem)

for name in ["questions.jsonl", "missing.jsonl"]:
    try:
        load(Path(name), strict=True)
    except DatasetError as error:
        print(f"DatasetError: {error} (cause: {type(error.__cause__).__name__})")
`;

const CSV_CHECKS = py`
Path("runs.csv").write_text(
    "model,question,score\n"
    'small,"What is a token, exactly?",0.5\n'
    "large,What is RAG?,0.9\n"
    "small,What is RAG?,0.8\n"
    "large,What is an agent?,\n",
    encoding="utf-8",
)
summarize(Path("runs.csv"), Path("summary.csv"))
print(Path("summary.csv").read_text(encoding="utf-8"), end="")
`;

export const errorsFilesModule: ModuleDef = {
  slug: "errors-files",
  title: L("Errors and files", "Помилки та файли"),
  slides: [
    lecture("exceptions", L("Exceptions", "Винятки")),
    lecture("files-json", L("Files, JSON and CSV", "Файли, JSON і CSV")),
    pyPractice({
      slug: "load-jsonl",
      title: L("Practice: Load a dataset with broken lines", "Практика: Завантажте набір даних із битими рядками"),
      starter: py`import json
from pathlib import Path

class DatasetError(Exception):
    """The dataset can't be used."""

def save(path, records):
    """Write one JSON object per line, with Cyrillic letters readable."""
    # TODO
    path.write_text("", encoding="utf-8")

def load(path, *, strict=False):
    """Return (records, problems). In strict mode raise DatasetError on the first problem."""
    records, problems = [], []
    # TODO
    return records, problems

# ---- Checks: don't change the code below ----${JSONL_CHECKS}`,
      solution: py`import json
from pathlib import Path

class DatasetError(Exception):
    """The dataset can't be used."""

def save(path, records):
    """Write one JSON object per line, with Cyrillic letters readable."""
    with path.open("w", encoding="utf-8") as file:
        for record in records:
            file.write(json.dumps(record, ensure_ascii=False) + "\n")

def load(path, *, strict=False):
    """Return (records, problems). In strict mode raise DatasetError on the first problem."""
    records, problems = [], []
    try:
        file = path.open(encoding="utf-8")
    except FileNotFoundError as error:
        raise DatasetError(f"no such file: {path.name}") from error
    with file:
        for number, line in enumerate(file, start=1):
            if not line.strip():
                continue
            try:
                record = json.loads(line)
                record["question"]
            except json.JSONDecodeError as error:
                problem, cause = f"line {number}: not JSON", error
            except KeyError as error:
                problem, cause = f"line {number}: no question", error
            else:
                records.append(record)
                continue
            if strict:
                raise DatasetError(problem) from cause
            problems.append(problem)
    return records, problems

# ---- Checks: don't change the code below ----${JSONL_CHECKS}`,
      expectedOutput: "{\"question\": \"Що таке RAG?\", \"id\": 1}\n{\"question\": \"What is a token?\", \"id\": 2}\n[1, 2, 6]\n- line 4: not JSON\n- line 5: no question\nDatasetError: line 4: not JSON (cause: JSONDecodeError)\nDatasetError: no such file: missing.jsonl (cause: FileNotFoundError)\n",
    }),
    pyPractice({
      slug: "csv-summary",
      title: L("Practice: Summarize a CSV file", "Практика: Підсумуйте CSV-файл"),
      starter: py`import csv
from pathlib import Path

def summarize(source, target):
    """Write model,runs,average for every model, sorted by name. Rows without a score don't count."""
    # TODO: read the rows with csv.DictReader and collect the scores of each model
    # TODO: write the result with csv.writer
    target.write_text("", encoding="utf-8")

# ---- Checks: don't change the code below ----${CSV_CHECKS}`,
      solution: py`import csv
from pathlib import Path

def summarize(source, target):
    """Write model,runs,average for every model, sorted by name. Rows without a score don't count."""
    scores = {}
    with source.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            if row["score"]:
                scores.setdefault(row["model"], []).append(float(row["score"]))
    with target.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["model", "runs", "average"])
        for model, values in sorted(scores.items()):
            writer.writerow([model, len(values), f"{sum(values) / len(values):.2f}"])

# ---- Checks: don't change the code below ----${CSV_CHECKS}`,
      expectedOutput: "model,runs,average\nlarge,1,0.90\nsmall,2,0.65\n",
    }),
    quiz("errors-files-quiz", L("Quiz: Errors and files", "Квіз: Помилки та файли"), [
      q(
        "bare-except",
        L("What's wrong with `try: ... except: pass`?", "Що не так із `try: ... except: pass`?"),
        [
          L("It's a syntax error", "Це синтаксична помилка"),
          L("It hides every error, even Ctrl+C", "Воно ховає всі помилки, навіть Ctrl+C"),
          L("It catches only `Exception`", "Воно ловить лише `Exception`"),
          L("It runs the block twice", "Воно виконує блок двічі"),
        ],
        "b",
        L("A bare `except` also catches KeyboardInterrupt, SystemExit and your own typos. Name the exceptions you expect", "Голий `except` ловить і KeyboardInterrupt, і SystemExit, і ваші власні одруки. Називайте винятки, яких ви очікуєте"),
      ),
      q(
        "else-finally",
        L("Which statements about `try` are true?", "Які твердження про `try` правильні?"),
        [
          L("`else` runs only if there was no exception", "`else` виконується, лише якщо винятку не було"),
          L("`finally` runs in any case", "`finally` виконується в будь-якому разі"),
          L("`finally` runs only after an error", "`finally` виконується лише після помилки"),
          L("`except` branches are checked from top to bottom", "Гілки `except` перевіряються згори вниз"),
        ],
        ["a", "b", "d"],
        L("`finally` is for cleanup and runs even after `return`. The first matching `except` wins, so put specific classes before general ones", "`finally` призначено для прибирання, і він виконується навіть після `return`. Перемагає перший відповідний `except`, тож конкретні класи ставте перед загальними"),
      ),
      q(
        "raise-from",
        L("Why write `raise DatasetError(\"bad line\") from error`?", "Навіщо писати `raise DatasetError(\"bad line\") from error`?"),
        [
          L("To retry the failed operation", "Щоб повторити невдалу операцію"),
          L("To keep the original error as the cause", "Щоб зберегти початкову помилку як причину"),
          L("To hide the traceback", "Щоб сховати traceback"),
          L("To turn the error into a warning", "Щоб перетворити помилку на попередження"),
        ],
        "b",
        L("Callers get an exception in your terms, and the traceback still shows what really happened", "Той, хто викликає, отримує виняток вашою мовою, а traceback усе одно показує, що сталося насправді"),
      ),
      q(
        "with-file",
        L("What does `with open(path) as file:` guarantee?", "Що гарантує `with open(path) as file:`?"),
        [
          L("The file is closed when the block ends", "Файл закриється, коли блок завершиться"),
          L("The file exists", "Файл існує"),
          L("Nobody else can open the file", "Ніхто інший не відкриє цей файл"),
          L("The whole file is in memory", "Увесь файл уже в пам'яті"),
        ],
        "a",
        L("The file is closed however the block ends, also by an exception or a `return`", "Файл закриється, хоч би як завершився блок, зокрема через виняток або `return`"),
      ),
      q(
        "encoding",
        L("Why pass `encoding=\"utf-8\"` to `open`?", "Навіщо передавати `encoding=\"utf-8\"` в `open`?"),
        [
          L("It makes reading faster", "Так читання швидше"),
          L("Without it the default depends on the system", "Без нього типове кодування залежить від системи"),
          L("Without it the file opens in binary mode", "Без нього файл відкриється у двійковому режимі"),
          L("It's needed only for writing", "Це потрібно лише для запису"),
        ],
        "b",
        L("Before Python 3.15, Windows may use a legacy code page, so a file with Cyrillic text that works on one computer breaks on another", "До Python 3.15 у Windows може використовуватися застаріла кодова сторінка, тож файл із кирилицею, що працює на одному комп'ютері, ламається на іншому"),
      ),
      q(
        "json-types",
        L("What does `json.loads('{\"ok\": true, \"n\": null}')` return?", "Що поверне `json.loads('{\"ok\": true, \"n\": null}')`?"),
        [L("`{'ok': True, 'n': None}`", "`{'ok': True, 'n': None}`"), L("`{'ok': 'true', 'n': 'null'}`", "`{'ok': 'true', 'n': 'null'}`"), L("`{'ok': 1, 'n': 0}`", "`{'ok': 1, 'n': 0}`"), L("A string", "Рядок")],
        "a",
        L("JSON's true, false and null become True, False and None. `loads` reads a string, `load` reads a file", "true, false і null із JSON стають True, False і None. `loads` читає рядок, а `load` — файл"),
      ),
    ]),
  ],
};
