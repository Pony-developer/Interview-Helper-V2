import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const GAPS_CHECKS = py`
train = pd.DataFrame({
    "age": [25, None, 40, 31, None, 60],
    "city": ["Kyiv", "Lviv", None, "Kyiv", "Lviv", "Kyiv"],
    "income": [30.0, 28.0, 55.0, None, 35.0, 70.0],
    "target": [0, 1, None, 0, 1, 1],
})
test = pd.DataFrame({"age": [None, 90], "city": [None, "Odesa"], "income": [None, 500.0], "target": [1, 0]})

print(gaps(train).to_string())
filler = GapFiller()
ready = filler.fit(drop_unlabelled(train, "target")).transform(drop_unlabelled(train, "target"))
print(ready.to_string())
print(filler.transform(test).to_string())
print("originals keep their gaps:", int(train.isna().sum().sum()), int(test.isna().sum().sum()))
`;

const CLEAN_CHECKS = py`
raw = pd.DataFrame({
    "email": [" Anna@Mail.com", "ivan@mail.com", "anna@mail.com ", "olha@mail", "petro@mail.com", "IVAN@mail.com"],
    "city": ["Kyiv", "lviv ", "KYIV", "Odesa", "kiev", "Lviv"],
    "age": ["31", "45", "31", "-", "450", "46"],
    "spent": ["1 200,50", "80", "1 200,50", "15,00", "abc", "95"],
    "updated": ["2026-01-10", "2026-01-05", "2026-02-01", "2026-01-07", "2026-01-08", "2026-03-15"],
})
clean = clean_customers(raw)
print(clean.to_string())
print({name: str(kind) for name, kind in clean.dtypes.items()})
print(problems(raw))
print("raw data is untouched:", raw["email"].iloc[0] == " Anna@Mail.com", len(raw))
`;

export const cleaningModule: ModuleDef = {
  slug: "cleaning",
  title: L("Cleaning data", "Очищення даних"),
  slides: [
    lecture("missing-values", L("Missing values", "Пропущені значення")),
    pyPractice({
      slug: "fill-gaps",
      title: L("Practice: Fill the gaps honestly", "Практика: Заповніть пропуски чесно"),
      starter: py`import pandas as pd

def gaps(df):
    """For columns that have gaps: a table with missing (how many) and share, the most missing first."""
    # TODO
    return pd.DataFrame({"missing": [], "share": []})

def drop_unlabelled(df, target):
    """Rows whose target is known."""
    # TODO
    return df

class GapFiller:
    """Learns the fillers on the training data and applies the same ones to any data."""

    def fit(self, df):
        # TODO: remember the median of age and of income
        return self

    def transform(self, df):
        """A new table: age_missing and income_missing (0 or 1) are added, numbers are filled
        with the medians from fit, city with "unknown"."""
        # TODO
        return df

# ---- Checks: don't change the code below ----${GAPS_CHECKS}`,
      solution: py`import pandas as pd

def gaps(df):
    """For columns that have gaps: a table with missing (how many) and share, the most missing first."""
    table = pd.DataFrame({"missing": df.isna().sum(), "share": df.isna().mean().round(3)})
    return table[table["missing"] > 0].sort_values("missing", ascending=False, kind="stable")

def drop_unlabelled(df, target):
    """Rows whose target is known."""
    return df.dropna(subset=[target])

class GapFiller:
    """Learns the fillers on the training data and applies the same ones to any data."""

    NUMBERS = ["age", "income"]

    def fit(self, df):
        self.medians = df[self.NUMBERS].median()
        return self

    def transform(self, df):
        """A new table: age_missing and income_missing (0 or 1) are added, numbers are filled
        with the medians from fit, city with "unknown"."""
        result = df.copy()
        for name in self.NUMBERS:
            result[f"{name}_missing"] = df[name].isna().astype("int64")
        result[self.NUMBERS] = result[self.NUMBERS].fillna(self.medians)
        result["city"] = result["city"].fillna("unknown")
        return result

# ---- Checks: don't change the code below ----${GAPS_CHECKS}`,
      expectedOutput: "        missing  share\nage           2  0.333\ncity          1  0.167\nincome        1  0.167\ntarget        1  0.167\n    age  city  income  target  age_missing  income_missing\n0  25.0  Kyiv    30.0     0.0            0               0\n1  31.0  Lviv    28.0     1.0            1               0\n3  31.0  Kyiv    32.5     0.0            0               1\n4  31.0  Lviv    35.0     1.0            1               0\n5  60.0  Kyiv    70.0     1.0            0               0\n    age     city  income  target  age_missing  income_missing\n0  31.0  unknown    32.5       1            1               1\n1  90.0    Odesa   500.0       0            0               0\noriginals keep their gaps: 5 3\n",
    }),
    lecture("dirty-values", L("Wrong types, text, duplicates and outliers", "Хибні типи, текст, дублікати та викиди")),
    pyPractice({
      slug: "clean-customers",
      title: L("Practice: Clean a list of customers", "Практика: Очистьте список клієнтів"),
      starter: py`import pandas as pd

CITIES = {"kiev": "kyiv"}          # other spellings

def clean_customers(raw):
    """A new clean table; the rules are in the task."""
    # TODO
    return raw

def problems(raw):
    """{"bad_email": …, "bad_age": …, "bad_spent": …}: how many values couldn't be used."""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${CLEAN_CHECKS}`,
      solution: py`import pandas as pd

CITIES = {"kiev": "kyiv"}          # other spellings

def parse(raw):
    """All the columns in their right types; what can't be used is missing."""
    email = raw["email"].str.strip().str.lower()
    city = raw["city"].str.strip().str.lower().replace(CITIES).str.title()
    age = pd.to_numeric(raw["age"], errors="coerce")
    spent = raw["spent"].str.replace(" ", "").str.replace(",", ".")
    return pd.DataFrame({
        "email": email.where(email.str.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+")),
        "city": city,
        "age": age.where(age.between(0, 120)).astype("Int64"),
        "spent": pd.to_numeric(spent, errors="coerce"),
        "updated": pd.to_datetime(raw["updated"]),
    })

def clean_customers(raw):
    """A new clean table; the rules are in the task."""
    return (
        parse(raw)
        .dropna(subset=["email"])
        .sort_values("updated")
        .drop_duplicates("email", keep="last")
        .sort_values("email", ignore_index=True)
    )

def problems(raw):
    """{"bad_email": …, "bad_age": …, "bad_spent": …}: how many values couldn't be used."""
    parsed = parse(raw)
    return {f"bad_{name}": int(parsed[name].isna().sum()) for name in ("email", "age", "spent")}

# ---- Checks: don't change the code below ----${CLEAN_CHECKS}`,
      expectedOutput: "            email  city   age   spent    updated\n0   anna@mail.com  Kyiv    31  1200.5 2026-02-01\n1   ivan@mail.com  Lviv    46    95.0 2026-03-15\n2  petro@mail.com  Kyiv  <NA>     NaN 2026-01-08\n{'email': 'str', 'city': 'str', 'age': 'Int64', 'spent': 'float64', 'updated': 'datetime64[us]'}\n{'bad_email': 1, 'bad_age': 2, 'bad_spent': 1}\nraw data is untouched: True 6\n",
    }),
    quiz("cleaning-quiz", L("Quiz: Cleaning data", "Квіз: Очищення даних"), [
      q(
        "leak",
        L("Which median should fill the gaps in the test set?", "Якою медіаною заповнювати пропуски в тестовому наборі?"),
        [L("The median of the test set", "Медіаною тестового набору"), L("The median of all the data together", "Медіаною всіх даних разом"), L("The median of the training set", "Медіаною навчального набору"), L("Zero", "Нулем")],
        "c",
        L("Everything that's learned from data is learned on the training part. Otherwise information about the test leaks into the model, and the estimate is too good", "Усе, чого вчаться з даних, вчаться на навчальній частині. Інакше інформація про тест протікає в модель, і оцінка виходить зависокою"),
      ),
      q(
        "not-random",
        L("People with a high income more often skip the question about it. What will the mean of the answers be?", "Люди з високим доходом частіше пропускають питання про нього. Яким буде середнє відповідей?"),
        [L("Too low", "Заниженим"), L("Too high", "Завищеним"), L("Exact, if there are many answers", "Точним, якщо відповідей багато"), L("Equal to the median", "Рівним медіані")],
        "a",
        L("The gaps depend on the value itself. More answers won't help: it's a bias, not noise", "Пропуски залежать від самого значення. Більше відповідей не допоможе: це зсув, а не шум"),
      ),
      q(
        "coerce",
        L("What does `pd.to_numeric(s, errors=\"coerce\")` do with \"abc\"?", "Що `pd.to_numeric(s, errors=\"coerce\")` робить із \"abc\"?"),
        [L("Raises an error", "Кидає помилку"), L("Leaves it as text", "Лишає текстом"), L("Turns it into 0", "Перетворює на 0"), L("Turns it into a missing value", "Перетворює на пропуск")],
        "d",
        L("That's convenient and dangerous: count how many values were lost, or a new format will erase a whole column", "Це зручно й небезпечно: рахуйте, скільки значень втрачено, бо новий формат зітре цілий стовпець"),
      ),
      q(
        "outlier",
        L("One order is 50 times larger than the usual ones. What do you do first?", "Одне замовлення у 50 разів більше за звичайні. Що зробити спершу?"),
        [L("Delete it", "Видалити його"), L("Replace it with the mean", "Замінити середнім"), L("Find out whether it's real", "З'ясувати, чи воно справжнє"), L("Take the logarithm", "Узяти логарифм")],
        "c",
        L("A typo should be fixed, and a large customer is maybe the most valuable row in the table", "Описку треба виправити, а великий клієнт — це, можливо, найцінніший рядок таблиці"),
      ),
      q(
        "duplicates",
        L("The same customer is there twice, with different phones. Which row should stay?", "Той самий клієнт є двічі, з різними телефонами. Який рядок лишити?"),
        [
          L("Whichever comes first in the file", "Той, що у файлі раніше"),
          L("It depends on a rule, for example the latest update", "Залежить від правила, наприклад найновіше оновлення"),
          L("Both, just in case", "Обидва, про всяк випадок"),
          L("Neither, the data can't be trusted", "Жоден, даним не можна вірити"),
        ],
        "b",
        L("`drop_duplicates` keeps the first row by default, so sort by the date and choose `keep=\"last\"` on purpose", "`drop_duplicates` типово лишає перший рядок, тож відсортуйте за датою й свідомо оберіть `keep=\"last\"`"),
      ),
      q(
        "flag",
        L("Why add a column `age_missing` when filling the gaps in `age`?", "Навіщо, заповнюючи пропуски в `age`, додавати стовпець `age_missing`?"),
        [
          L("A model may find the fact of the gap useful", "Сам факт пропуску може бути корисним для моделі"),
          L("Otherwise pandas fills nothing", "Інакше pandas нічого не заповнить"),
          L("To restore the exact values later from this column", "Щоб потім відновити з нього точні значення"),
          L("Columns must come in pairs", "Стовпці мають бути парними"),
        ],
        "a",
        L("After filling, an invented 35 looks the same as a real one. The flag keeps the difference", "Після заповнення вигадані 35 виглядають так само, як справжні. Позначка зберігає різницю"),
      ),
    ]),
  ],
};
