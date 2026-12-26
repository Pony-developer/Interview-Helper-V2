import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const JOIN_CHECKS = py`
customers = pd.DataFrame({"customer_id": [1, 2, 3, 4], "name": ["Anna", "Ivan", "Olha", "Petro"]})
orders = pd.DataFrame({"order_id": [10, 11, 12, 13], "customer_id": [1, 1, 3, 9], "amount": [100, 50, 70, 30]})
items = pd.DataFrame({"order_id": [10, 10, 10, 11, 12], "product": ["pen", "ink", "pad", "pen", "pad"]})

full = with_names(orders, customers)
print(full.to_string())
print("no orders:", without_orders(customers, orders))
print("totals:", total_by_customer(customers, orders))

print("orders with items:", int(orders.merge(items, on="order_id")["amount"].sum()), "is a wrong revenue")
counted = with_item_count(orders, items)
print(counted.to_string())
print("rows and revenue are safe:", len(counted) == len(orders), int(counted["amount"].sum()))

try:
    with_names(orders, pd.concat([customers, customers.head(1)]))
except pd.errors.MergeError as error:
    print("MergeError:", str(error).split(";")[0])
`;

const MATCH_CHECKS = py`
bank = pd.DataFrame({"payment": [" A-1", "a-2", "A-3", "A-5", "A-6"], "amount": [100.0, 250.0, 75.5, 20.0, 60.0]})
shop = pd.DataFrame({"payment": ["A-1", "A-2", "A-3", "A-4", "A-6"], "amount": [100.0, 205.0, 75.5, 40.0, 60.004]})

result = reconcile(bank, shop)
print(result.to_string())
print(report(result))
print("the tables are untouched:", bank["payment"].tolist())
print("nothing to do:", report(reconcile(shop, shop)))
`;

export const joiningModule: ModuleDef = {
  slug: "joining",
  title: L("Joining tables and sources", "Поєднання таблиць і джерел"),
  slides: [
    lecture("merge-tables", L("Merge tables without losing or multiplying rows", "Поєднати таблиці, не втративши й не помноживши рядків")),
    pyPractice({
      slug: "join-orders",
      title: L("Practice: Orders and customers", "Практика: Замовлення та клієнти"),
      starter: py`import pandas as pd

def with_names(orders, customers):
    """All the orders with the customer's name, "unknown" if there's no such customer.
    A customer that occurs twice must raise a MergeError."""
    # TODO
    return orders.assign(name="unknown")

def without_orders(customers, orders):
    """The names of customers who haven't ordered anything: a list."""
    # TODO
    return []

def total_by_customer(customers, orders):
    """A dictionary: name -> sum of orders, 0 for those without orders. All the customers, in their order."""
    # TODO
    return {}

def with_item_count(orders, items):
    """The orders with the column items: how many items each has (an integer, may be 0)."""
    # TODO
    return orders.assign(items=0)

# ---- Checks: don't change the code below ----${JOIN_CHECKS}`,
      solution: py`import pandas as pd

def with_names(orders, customers):
    """All the orders with the customer's name, "unknown" if there's no such customer.
    A customer that occurs twice must raise a MergeError."""
    result = orders.merge(customers, on="customer_id", how="left", validate="many_to_one")
    return result.fillna({"name": "unknown"})

def without_orders(customers, orders):
    """The names of customers who haven't ordered anything: a list."""
    return customers.loc[~customers["customer_id"].isin(orders["customer_id"]), "name"].tolist()

def total_by_customer(customers, orders):
    """A dictionary: name -> sum of orders, 0 for those without orders. All the customers, in their order."""
    totals = orders.groupby("customer_id")["amount"].sum()
    amounts = customers["customer_id"].map(totals).fillna(0).astype("int64")
    return dict(zip(customers["name"], amounts.tolist()))

def with_item_count(orders, items):
    """The orders with the column items: how many items each has (an integer, may be 0)."""
    counts = items.groupby("order_id").size()
    return orders.assign(items=orders["order_id"].map(counts).fillna(0).astype("int64"))

# ---- Checks: don't change the code below ----${JOIN_CHECKS}`,
      expectedOutput: "   order_id  customer_id  amount     name\n0        10            1     100     Anna\n1        11            1      50     Anna\n2        12            3      70     Olha\n3        13            9      30  unknown\nno orders: ['Ivan', 'Petro']\ntotals: {'Anna': 150, 'Ivan': 0, 'Olha': 70, 'Petro': 0}\norders with items: 420 is a wrong revenue\n   order_id  customer_id  amount  items\n0        10            1     100      3\n1        11            1      50      1\n2        12            3      70      1\n3        13            9      30      0\nrows and revenue are safe: True 250\nMergeError: Merge keys are not unique in right dataset\n",
    }),
    lecture("data-sources", L("Where data comes from: SQL, files and APIs", "Звідки беруться дані: SQL, файли та API")),
    pyPractice({
      slug: "reconcile-payments",
      title: L("Practice: Compare two systems", "Практика: Звірте дві системи"),
      starter: py`import pandas as pd

def reconcile(bank, shop):
    """One row per payment from either table: payment, bank, shop (the amounts), status; sorted by payment.
    status: "only bank", "only shop", "different" (by a cent or more) or "ok"."""
    # TODO: first bring the codes to one form
    return pd.DataFrame({"payment": [], "bank": [], "shop": [], "status": []})

def report(result):
    """{status: number of rows}, only for the statuses that need attention, in alphabetical order."""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${MATCH_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd

def prepare(table, name):
    return pd.DataFrame({"payment": table["payment"].str.strip().str.upper(), name: table["amount"]})

def reconcile(bank, shop):
    """One row per payment from either table: payment, bank, shop (the amounts), status; sorted by payment.
    status: "only bank", "only shop", "different" (by a cent or more) or "ok"."""
    result = prepare(bank, "bank").merge(
        prepare(shop, "shop"), on="payment", how="outer", validate="one_to_one", indicator=True
    )
    different = (result["bank"] - result["shop"]).abs() >= 0.01
    result["status"] = np.select(
        [result["_merge"] == "left_only", result["_merge"] == "right_only", different],
        ["only bank", "only shop", "different"],
        default="ok",
    )
    return result.drop(columns="_merge").sort_values("payment", ignore_index=True)

def report(result):
    """{status: number of rows}, only for the statuses that need attention, in alphabetical order."""
    return result.loc[result["status"] != "ok", "status"].value_counts().sort_index().to_dict()

# ---- Checks: don't change the code below ----${MATCH_CHECKS}`,
      expectedOutput: "  payment   bank     shop     status\n0     A-1  100.0  100.000         ok\n1     A-2  250.0  205.000  different\n2     A-3   75.5   75.500         ok\n3     A-4    NaN   40.000  only shop\n4     A-5   20.0      NaN  only bank\n5     A-6   60.0   60.004         ok\n{'different': 1, 'only bank': 1, 'only shop': 1}\nthe tables are untouched: [' A-1', 'a-2', 'A-3', 'A-5', 'A-6']\nnothing to do: {}\n",
    }),
    quiz("joining-quiz", L("Quiz: Joining tables", "Квіз: Поєднання таблиць"), [
      q(
        "left",
        L("`orders.merge(customers, on=\"customer_id\", how=\"left\")`. Which rows are in the result?", "`orders.merge(customers, on=\"customer_id\", how=\"left\")`. Які рядки в результаті?"),
        [
          L("Only orders with a known customer", "Лише замовлення з відомим клієнтом"),
          L("All the orders", "Усі замовлення"),
          L("All the customers", "Усі клієнти"),
          L("All the orders and all the customers", "Усі замовлення й усі клієнти"),
        ],
        "b",
        L("Those without a match get missing values in the customer's columns. `inner` would drop them without a word", "Ті, кому не знайшлося пари, отримують пропуски у стовпцях клієнта. `inner` мовчки відкинув би їх"),
      ),
      q(
        "fanout",
        L("After a left join a table of 1000 orders has 1300 rows. Why?", "Після лівого з'єднання таблиця з 1000 замовлень має 1300 рядків. Чому?"),
        [
          L("Some keys occur several times on the right", "Деякі ключі праворуч трапляються кілька разів"),
          L("Some orders have no customer", "Деякі замовлення не мають клієнта"),
          L("A left join always adds rows from the second table", "Ліве з'єднання завжди додає рядки другої таблиці"),
          L("The index wasn't reset before the merge", "Перед merge не скинуто індекс"),
        ],
        "a",
        L("Each match makes a row, so an order with three matches appears three times, and its amount is counted three times. `validate=\"many_to_one\"` stops this", "Кожен збіг створює рядок, тож замовлення з трьома збігами з'явиться тричі, і його суму порахують тричі. Це зупиняє `validate=\"many_to_one\"`"),
      ),
      q(
        "anti",
        L("How do you find customers without orders?", "Як знайти клієнтів без замовлень?"),
        [
          L("An inner join", "Внутрішнє з'єднання"),
          L("`concat` of both tables", "`concat` обох таблиць"),
          L("A right join with customers on the left", "Праве з'єднання з клієнтами ліворуч"),
          L("`customers[~customers.id.isin(orders.customer_id)]`", "`customers[~customers.id.isin(orders.customer_id)]`"),
        ],
        "d",
        L("It's called an anti-join. The same result gives a left join with `indicator=True` and the filter \"left_only\"", "Це називають антиз'єднанням. Те саме дасть ліве з'єднання з `indicator=True` і фільтром \"left_only\""),
      ),
      q(
        "injection",
        L("Which way of putting a value from a user into a query is safe?", "Який спосіб підставити в запит значення від користувача безпечний?"),
        [
          L("An f-string with quotes around the value", "f-рядок із лапками довкола значення"),
          L("`replace(\"'\", \"\")` and then an f-string", "`replace(\"'\", \"\")`, а потім f-рядок"),
          L("A placeholder and `params`", "Заповнювач і `params`"),
          L("Any, if it's only analysis", "Будь-який, якщо це лише аналіз"),
        ],
        "c",
        L("The database receives the query and the values separately, so the value can't become a command", "База отримує запит і значення окремо, тож значення не може стати командою"),
      ),
      q(
        "parquet",
        L("What does Parquet give compared with CSV?", "Що дає Parquet порівняно з CSV?"),
        [
          L("You can read it in a text editor", "Його можна читати в текстовому редакторі"),
          L("It keeps the types and reads single columns", "Він зберігає типи й читає окремі стовпці"),
          L("You can add rows to the middle", "Можна додавати рядки всередину"),
          L("Every program opens it", "Його відкриває будь-яка програма"),
        ],
        "b",
        L("It's a compressed columnar format. CSV remains good for exchange with people and old programs", "Це стиснений колонковий формат. CSV лишається добрим для обміну з людьми та старими програмами"),
      ),
      q(
        "push-down",
        L("A database has 200 million rows, and you need monthly totals. Where do you compute them?", "У базі 200 мільйонів рядків, а потрібні місячні суми. Де їх рахувати?"),
        [
          L("In pandas: load everything, then group", "У pandas: завантажити все, потім групувати"),
          L("In a Python loop over the cursor", "У циклі Python по курсору"),
          L("In a spreadsheet", "В електронній таблиці"),
          L("In the query, with GROUP BY", "У запиті, через GROUP BY"),
        ],
        "d",
        L("Let the database do what it's good at, and load a few dozen ready rows. On a server in use, ask about a copy for analytics", "Нехай база робить те, що вміє, а ви завантажите кілька десятків готових рядків. Для робочого сервера спитайте про копію для аналітики"),
      ),
    ]),
  ],
};
