import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LOAD_CHECKS = py`
orders = load(CSV)
print({name: str(kind) for name, kind in orders.dtypes.items()})
print("codes keep their zeros:", orders["zip"].tolist())
print("missing cities:", missing(orders, "city"))
print("revenue:", revenue(orders))
print("best customer:", best_customer(orders))
print("orders in March:", orders_in_month(orders, 3))
print("cities:", city_counts(orders))
`;

const SELECT_CHECKS = py`
products = pd.DataFrame({
    "name": ["Desk", "Lamp", "Chair", "Shelf", "Mug", "Rug"],
    "category": ["furniture", "light", "furniture", "furniture", "kitchen", "decor"],
    "price": [240.0, 35.0, 120.0, 80.0, 9.0, 60.0],
    "stock": [3, 0, 12, 5, 40, 0],
}, index=[101, 102, 103, 104, 105, 106])

print("cheap and available:", available(products, 100)["name"].tolist())
print("second row:", second_row_name(products), "| row 104:", price_of(products, 104))

raised = raise_prices(products, "furniture", 10)
print(raised["price"].tolist())
print("the original is untouched:", products["price"].tolist())

report = with_value(products)
print(report.to_string())
print("columns of the original:", list(products.columns))
`;

export const pandasBasicsModule: ModuleDef = {
  slug: "pandas-basics",
  title: L("pandas: tables in Python", "pandas: таблиці в Python"),
  slides: [
    lecture("dataframes", L("Tables: load and look", "Таблиці: завантажити й роздивитися")),
    pyPractice({
      slug: "first-questions",
      title: L("Practice: First questions to a file", "Практика: Перші питання до файлу"),
      starter: py`import io
import pandas as pd

CSV = """order_id;date;customer;city;zip;amount
1;2026-01-15;Anna;Kyiv;01001;120,50
2;2026-02-03;Ivan;Lviv;79000;80,00
3;2026-03-08;Anna;Kyiv;01001;45,25
4;2026-03-09;Olha;;03150;300,00
5;2026-03-21;Ivan;Lviv;79000;60,75
"""

def load(text):
    """Semicolons, decimal commas; date is a date, zip is text."""
    # TODO: add parameters
    return pd.read_csv(io.StringIO(text))

def missing(df, column):
    """How many values are missing in the column: an int."""
    # TODO
    return 0

def revenue(df):
    # TODO
    return 0

def best_customer(df):
    """The name with the largest sum of orders."""
    # TODO
    return ""

def orders_in_month(df, month):
    # TODO
    return 0

def city_counts(df):
    """A dictionary: city -> number of orders. The missing city is counted under the key "unknown"."""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${LOAD_CHECKS}`,
      solution: py`import io
import pandas as pd

CSV = """order_id;date;customer;city;zip;amount
1;2026-01-15;Anna;Kyiv;01001;120,50
2;2026-02-03;Ivan;Lviv;79000;80,00
3;2026-03-08;Anna;Kyiv;01001;45,25
4;2026-03-09;Olha;;03150;300,00
5;2026-03-21;Ivan;Lviv;79000;60,75
"""

def load(text):
    """Semicolons, decimal commas; date is a date, zip is text."""
    return pd.read_csv(io.StringIO(text), sep=";", decimal=",", parse_dates=["date"], dtype={"zip": "str"})

def missing(df, column):
    """How many values are missing in the column: an int."""
    return int(df[column].isna().sum())

def revenue(df):
    return float(df["amount"].sum())

def best_customer(df):
    """The name with the largest sum of orders."""
    return df.groupby("customer")["amount"].sum().idxmax()

def orders_in_month(df, month):
    return int((df["date"].dt.month == month).sum())

def city_counts(df):
    """A dictionary: city -> number of orders. The missing city is counted under the key "unknown"."""
    return df["city"].fillna("unknown").value_counts().sort_index().to_dict()

# ---- Checks: don't change the code below ----${LOAD_CHECKS}`,
      expectedOutput: "{'order_id': 'int64', 'date': 'datetime64[us]', 'customer': 'str', 'city': 'str', 'zip': 'str', 'amount': 'float64'}\ncodes keep their zeros: ['01001', '79000', '01001', '03150', '79000']\nmissing cities: 1\nrevenue: 606.5\nbest customer: Olha\norders in March: 3\ncities: {'Kyiv': 2, 'Lviv': 2, 'unknown': 1}\n",
    }),
    lecture("selecting", L("Select, sort and change", "Вибрати, відсортувати, змінити")),
    pyPractice({
      slug: "shop-stock",
      title: L("Practice: Products in stock", "Практика: Товари на складі"),
      starter: py`import pandas as pd

def available(df, limit):
    """Rows with the price up to the limit (inclusive) that are in stock, the cheapest first."""
    # TODO
    return df

def second_row_name(df):
    """The name in the second row, whatever its label is."""
    # TODO
    return ""

def price_of(df, label):
    """The price in the row with this label, as a float."""
    # TODO
    return 0.0

def raise_prices(df, category, percent):
    """A new table where the prices of the category are higher. The given one doesn't change."""
    # TODO
    return df

def with_value(df):
    """Only name and value = price · stock, for value above 0, the largest value first, rows numbered from 0."""
    # TODO
    return df

# ---- Checks: don't change the code below ----${SELECT_CHECKS}`,
      solution: py`import pandas as pd

def available(df, limit):
    """Rows with the price up to the limit (inclusive) that are in stock, the cheapest first."""
    return df[(df["price"] <= limit) & (df["stock"] > 0)].sort_values("price")

def second_row_name(df):
    """The name in the second row, whatever its label is."""
    return df["name"].iloc[1]

def price_of(df, label):
    """The price in the row with this label, as a float."""
    return float(df.loc[label, "price"])

def raise_prices(df, category, percent):
    """A new table where the prices of the category are higher. The given one doesn't change."""
    result = df.copy()
    result.loc[result["category"] == category, "price"] *= 1 + percent / 100
    result["price"] = result["price"].round(2)
    return result

def with_value(df):
    """Only name and value = price · stock, for value above 0, the largest value first, rows numbered from 0."""
    return (
        df.assign(value=df["price"] * df["stock"])
        .query("value > 0")
        .sort_values("value", ascending=False)
        .reset_index(drop=True)[["name", "value"]]
    )

# ---- Checks: don't change the code below ----${SELECT_CHECKS}`,
      expectedOutput: "cheap and available: ['Mug', 'Shelf']\nsecond row: Lamp | row 104: 80.0\n[264.0, 35.0, 132.0, 88.0, 9.0, 60.0]\nthe original is untouched: [240.0, 35.0, 120.0, 80.0, 9.0, 60.0]\n    name   value\n0  Chair  1440.0\n1   Desk   720.0\n2  Shelf   400.0\n3    Mug   360.0\ncolumns of the original: ['name', 'category', 'price', 'stock']\n",
    }),
    quiz("pandas-quiz", L("Quiz: pandas basics", "Квіз: Основи pandas"), [
      q(
        "loc-iloc",
        L("The index of a table is [10, 20, 30]. What does `df.iloc[1]` return?", "Індекс таблиці — [10, 20, 30]. Що поверне `df.iloc[1]`?"),
        [L("The row labelled 10", "Рядок із міткою 10"), L("The row labelled 20", "Рядок із міткою 20"), L("A KeyError", "KeyError"), L("The column number 1", "Стовпець номер 1")],
        "b",
        L("`iloc` counts positions from 0, `loc` looks for labels. `df.loc[1]` would raise a KeyError here", "`iloc` рахує позиції від 0, а `loc` шукає мітки. `df.loc[1]` тут кинув би KeyError"),
      ),
      q(
        "chained",
        L("What happens after `df[df.age > 60][\"group\"] = \"senior\"` in pandas 3?", "Що станеться після `df[df.age > 60][\"group\"] = \"senior\"` у pandas 3?"),
        [L("df changes", "df зміниться"), L("df loses the other rows", "df втратить решту рядків"), L("df stays as it was", "df лишиться як був"), L("Every group becomes \"senior\"", "Кожна група стане \"senior\"")],
        "c",
        L("`df[…]` gives a new table, and only that temporary one is changed. Write `df.loc[df.age > 60, \"group\"] = \"senior\"`", "`df[…]` дає нову таблицю, і змінюється лише ця тимчасова. Пишіть `df.loc[df.age > 60, \"group\"] = \"senior\"`"),
      ),
      q(
        "zip-codes",
        L("Postal codes such as 01001 became 1001 after `read_csv`. How do you load them correctly?", "Поштові індекси на кшталт 01001 після `read_csv` стали 1001. Як завантажити правильно?"),
        [
          L("Add a zero to every code afterwards", "Потім додати нуль до кожного індексу"),
          L("`dtype={\"zip\": \"str\"}`", "`dtype={\"zip\": \"str\"}`"),
          L("`.astype(str)` after loading", "`.astype(str)` після завантаження"),
          L("`parse_dates=[\"zip\"]`", "`parse_dates=[\"zip\"]`"),
        ],
        "b",
        L("After loading it's too late: the zeros are already lost. Codes, phones and identifiers aren't numbers, nobody adds them up", "Після завантаження вже пізно: нулі втрачено. Індекси, телефони й ідентифікатори — не числа, їх ніхто не додає"),
      ),
      q(
        "brackets",
        L("What's the difference between `df[\"price\"]` and `df[[\"price\"]]`?", "Чим відрізняються `df[\"price\"]` і `df[[\"price\"]]`?"),
        [
          L("A Series and a DataFrame with one column", "Series і DataFrame з одним стовпцем"),
          L("There's no difference", "Нічим"),
          L("The second one is a copy of the whole table", "Другий — копія всієї таблиці"),
          L("The second one sorts the values", "Другий сортує значення"),
        ],
        "a",
        L("A list of names always gives a table, even with one name. Machine learning libraries expect a table for features", "Список назв завжди дає таблицю, навіть з однією назвою. Бібліотеки машинного навчання чекають для ознак саме таблицю"),
      ),
      q(
        "first-look",
        L("Which call shows the types and the number of filled values of all columns at once?", "Який виклик показує типи й кількість заповнених значень усіх стовпців одразу?"),
        [L("`df.head()`", "`df.head()`"), L("`df.shape`", "`df.shape`"), L("`df.columns`", "`df.columns`"), L("`df.info()`", "`df.info()`")],
        "d",
        L("A column of numbers that turned out to be text is visible there at once. `describe()` then shows the values", "Там одразу видно стовпець чисел, який виявився текстом. А значення потім покаже `describe()`"),
      ),
      q(
        "alignment",
        L("Two Series with the indexes [0, 1] and [1, 2] are added. What's the result?", "Додаємо два Series з індексами [0, 1] та [1, 2]. Який результат?"),
        [
          L("Values are added in order", "Значення додано по порядку"),
          L("An error because of different indexes", "Помилка через різні індекси"),
          L("Three rows, two of them missing", "Три рядки, у двох значення відсутнє"),
          L("One row", "Один рядок"),
        ],
        "c",
        L("pandas matches rows by labels, not by position. Only the label 1 is in both; the others give nan", "pandas зіставляє рядки за мітками, а не за позицією. В обох є лише мітка 1; решта дає nan"),
      ),
    ]),
  ],
};
