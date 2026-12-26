import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const REPORT_CHECKS = py`
sales = pd.DataFrame({
    "region": ["west", "west", "west", "east", "east", "east", "east", "north"],
    "manager": ["Anna", "Ivan", "Anna", "Olha", "Petro", "Olha", "Petro", "Iryna"],
    "amount": [100.0, 250.0, 50.0, 300.0, 120.0, 80.0, 500.0, 90.0],
    "returned": [False, True, False, False, False, True, False, False],
})
print(summary(sales).to_string())
print(with_share(sales)["share"].round(3).tolist())
print(top_sales(sales, 2)[["region", "manager", "amount"]].to_string())
print("regions with 3 sales or more:", big_regions(sales, 3))
print("columns of the original:", list(sales.columns))
`;

const TIDY_CHECKS = py`
wide = pd.DataFrame({
    "city": ["Kyiv", "Lviv", "Odesa"],
    "2024": [100, 40, 30],
    "2025": [120, 50, None],
    "2026": [150, 45, 60],
})
long = to_long(wide)
print(long.to_string())
print({name: str(kind) for name, kind in long.dtypes.items()})
print(to_wide(long).to_string())
print(growth(long).round(2).to_string())
print(crossing(["app", "web", "app", "app", "web"], ["paid", "free", "free", "paid", "paid"]).to_string())
`;

export const groupingModule: ModuleDef = {
  slug: "grouping",
  title: L("Grouping and reshaping", "Групування та зміна форми"),
  slides: [
    lecture("group-and-aggregate", L("Split, compute, combine", "Поділити, обчислити, поєднати")),
    pyPractice({
      slug: "sales-report",
      title: L("Practice: A sales report", "Практика: Звіт про продажі"),
      starter: py`import pandas as pd

def summary(df):
    """By region: sales (count), total, average (of amount) and returns (the share of returned).
    region is an ordinary column, the largest total first, rows numbered from 0."""
    # TODO
    return df

def with_share(df):
    """A new table with one more column: which share of its region's total this sale makes."""
    # TODO
    return df.assign(share=0.0)

def top_sales(df, n):
    """The n largest sales of every region: sorted by region, then by amount from the largest."""
    # TODO
    return df

def big_regions(df, count):
    """The names of regions with at least this many sales, in alphabetical order: a list."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      solution: py`import pandas as pd

def summary(df):
    """By region: sales (count), total, average (of amount) and returns (the share of returned).
    region is an ordinary column, the largest total first, rows numbered from 0."""
    return (
        df.groupby("region", as_index=False)
        .agg(sales=("amount", "size"), total=("amount", "sum"), average=("amount", "mean"), returns=("returned", "mean"))
        .sort_values("total", ascending=False, ignore_index=True)
    )

def with_share(df):
    """A new table with one more column: which share of its region's total this sale makes."""
    return df.assign(share=df["amount"] / df.groupby("region")["amount"].transform("sum"))

def top_sales(df, n):
    """The n largest sales of every region: sorted by region, then by amount from the largest."""
    return df.sort_values(["region", "amount"], ascending=[True, False]).groupby("region").head(n)

def big_regions(df, count):
    """The names of regions with at least this many sales, in alphabetical order: a list."""
    sizes = df.groupby("region").size()
    return sizes[sizes >= count].index.tolist()

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      expectedOutput: "  region  sales   total     average   returns\n0   east      4  1000.0  250.000000  0.250000\n1   west      3   400.0  133.333333  0.333333\n2  north      1    90.0   90.000000  0.000000\n[0.25, 0.625, 0.125, 0.3, 0.12, 0.08, 0.5, 1.0]\n  region manager  amount\n6   east   Petro   500.0\n3   east    Olha   300.0\n7  north   Iryna    90.0\n1   west    Ivan   250.0\n0   west    Anna   100.0\nregions with 3 sales or more: ['east', 'west']\ncolumns of the original: ['region', 'manager', 'amount', 'returned']\n",
    }),
    lecture("reshaping", L("Long and wide tables", "Довгі та широкі таблиці")),
    pyPractice({
      slug: "tidy-table",
      title: L("Practice: Make a table tidy", "Практика: Приведіть таблицю до ладу"),
      starter: py`import pandas as pd

def to_long(wide):
    """Columns city, year (an integer) and users. No missing rows; sorted by city and year, numbered from 0."""
    # TODO
    return wide

def to_wide(long):
    """A row for each city, a column for each year; 0 where there's no value; integers."""
    # TODO
    return long

def growth(long):
    """The long table with the column growth: users divided by the previous row of the same city."""
    # TODO
    return long.assign(growth=1.0)

def crossing(platforms, plans):
    """How many users have each pair of platform (rows) and plan (columns)."""
    # TODO
    return pd.DataFrame()

# ---- Checks: don't change the code below ----${TIDY_CHECKS}`,
      solution: py`import pandas as pd

def to_long(wide):
    """Columns city, year (an integer) and users. No missing rows; sorted by city and year, numbered from 0."""
    return (
        wide.melt(id_vars="city", var_name="year", value_name="users")
        .dropna(subset=["users"])
        .astype({"year": "int64", "users": "int64"})
        .sort_values(["city", "year"], ignore_index=True)
    )

def to_wide(long):
    """A row for each city, a column for each year; 0 where there's no value; integers."""
    return long.pivot_table(index="city", columns="year", values="users", aggfunc="sum", fill_value=0)

def growth(long):
    """The long table with the column growth: users divided by the previous row of the same city."""
    return long.assign(growth=long["users"] / long.groupby("city")["users"].shift())

def crossing(platforms, plans):
    """How many users have each pair of platform (rows) and plan (columns)."""
    return pd.crosstab(pd.Series(platforms, name="platform"), pd.Series(plans, name="plan"))

# ---- Checks: don't change the code below ----${TIDY_CHECKS}`,
      expectedOutput: "    city  year  users\n0   Kyiv  2024    100\n1   Kyiv  2025    120\n2   Kyiv  2026    150\n3   Lviv  2024     40\n4   Lviv  2025     50\n5   Lviv  2026     45\n6  Odesa  2024     30\n7  Odesa  2026     60\n{'city': 'str', 'year': 'int64', 'users': 'int64'}\nyear   2024  2025  2026\ncity                   \nKyiv    100   120   150\nLviv     40    50    45\nOdesa    30     0    60\n    city  year  users  growth\n0   Kyiv  2024    100     NaN\n1   Kyiv  2025    120    1.20\n2   Kyiv  2026    150    1.25\n3   Lviv  2024     40     NaN\n4   Lviv  2025     50    1.25\n5   Lviv  2026     45    0.90\n6  Odesa  2024     30     NaN\n7  Odesa  2026     60    2.00\nplan      free  paid\nplatform            \napp          1     2\nweb          1     1\n",
    }),
    quiz("grouping-quiz", L("Quiz: Grouping and reshaping", "Квіз: Групування та зміна форми"), [
      q(
        "transform",
        L("You need to divide every sale by the total of its region. Which method keeps the number of rows?", "Треба поділити кожен продаж на суму його регіону. Який метод збереже кількість рядків?"),
        [L("`agg(\"sum\")`", "`agg(\"sum\")`"), L("`transform(\"sum\")`", "`transform(\"sum\")`"), L("`sum()`", "`sum()`"), L("`size()`", "`size()`")],
        "b",
        L("`transform` repeats the group's result for each of its rows, the others give one row per group", "`transform` повторює результат групи для кожного її рядка, решта дає один рядок на групу"),
      ),
      q(
        "count-size",
        L("How do `size` and `count` differ in a group?", "Чим у групі відрізняються `size` та `count`?"),
        [
          L("`size` is faster, the results are equal", "`size` швидший, результати однакові"),
          L("`count` counts different values", "`count` рахує різні значення"),
          L("`count` skips missing values", "`count` пропускає відсутні значення"),
          L("`size` gives the memory in bytes", "`size` дає обсяг пам'яті в байтах"),
        ],
        "c",
        L("`size` is the number of rows. The number of different values is `nunique`", "`size` — це кількість рядків. Кількість різних значень — `nunique`"),
      ),
      q(
        "dropna",
        L("Some rows have no city. What does `groupby(\"city\")` do with them?", "У деяких рядках немає міста. Що зробить із ними `groupby(\"city\")`?"),
        [L("Leaves them out silently", "Мовчки пропустить"), L("Raises an error", "Кине помилку"), L("Puts them into the first group", "Додасть до першої групи"), L("Makes a group \"nan\"", "Створить групу \"nan\"")],
        "a",
        L("So the sum over groups may be less than the whole sum. `groupby(..., dropna=False)` keeps them as a group", "Тож сума за групами може бути меншою за загальну. `groupby(..., dropna=False)` лишає їх окремою групою"),
      ),
      q(
        "mean-of-means",
        L("One shop had 10 sales with the mean 100, another 1000 with the mean 20. What's the mean sale?", "В одному магазині 10 продажів із середнім 100, у другому 1000 із середнім 20. Яке середнє продажу?"),
        [L("60", "60"), L("About 21", "Близько 21"), L("120", "120"), L("About 100", "Близько 100")],
        "b",
        L("(10·100 + 1000·20) / 1010 ≈ 20.8. The mean of the means, 60, forgets how large the groups are", "(10·100 + 1000·20) / 1010 ≈ 20,8. Середнє середніх, 60, забуває про розміри груп"),
      ),
      q(
        "tidy",
        L("The columns of a table are `city, 2024, 2025, 2026`. What makes it inconvenient for analysis?", "Стовпці таблиці — `city, 2024, 2025, 2026`. Чому вона незручна для аналізу?"),
        [
          L("There are too few rows", "Замало рядків"),
          L("Numbers can't be the names of columns", "Числа не можуть бути назвами стовпців"),
          L("It takes more memory", "Вона займає більше пам'яті"),
          L("The year is hidden in column names", "Рік сховано в назвах стовпців"),
        ],
        "d",
        L("A year is data, so it needs a column of its own: `melt` makes rows (city, year, value). Then filters, groups and charts work", "Рік — це дані, тож йому потрібен власний стовпець: `melt` робить рядки (місто, рік, значення). Тоді працюють фільтри, групи та графіки"),
      ),
      q(
        "pivot-error",
        L("`pivot` says \"Index contains duplicate entries\". What does it mean?", "`pivot` каже \"Index contains duplicate entries\". Що це означає?"),
        [
          L("Several values claim one cell", "На одну клітинку претендує кілька значень"),
          L("The table is too wide", "Таблиця заширока"),
          L("The column has text", "У стовпці текст"),
          L("The rows aren't sorted", "Рядки не відсортовано"),
        ],
        "a",
        L("Find out whether these duplicates are a mistake. If not, `pivot_table` combines them with the function you choose", "З'ясуйте, чи ці дублікати не помилка. Якщо ні, `pivot_table` поєднає їх обраною вами функцією"),
      ),
    ]),
  ],
};
