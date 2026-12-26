import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const DATASET_CHECKS = py`
tickets = pd.DataFrame({
    "ticket_id": [1, 2, 3, 4, 5, 6, 7, 8, 9],
    "customer": ["anna", "anna", "ivan", "olha", "petro", "iryna", "maks", "maks", "ivan"],
    "opened": ["2026-04-02", "2026-04-03", "2026-04-05", "2026-04-05", "2026-04-09", "2026-04-11", "2026-04-12", "2026-04-12", "2026-04-20"],
    "question": [
        "<p>Where is my   order?</p>", "How do I return the lamp?", "where is my order?", "My email is olha@mail.com, change it",
        "??", "Can I pay in parts?", "Do you deliver on Sunday?", "Do you have a shop in Lviv?", "The lamp doesn't work",
    ],
})
answers = pd.DataFrame({
    "ticket_id": [1, 2, 2, 3, 4, 5, 6, 7, 9, 99],
    "answered": ["2026-04-02", "2026-04-03", "2026-04-04", "2026-04-05", "2026-04-06", "2026-04-09", "2026-04-11", "2026-04-13", "2026-04-21", "2026-04-22"],
    "text": [
        "Follow the link in the letter", "You can't", "Within 14 days, with the receipt", "Follow the link in the letter", "Done",
        "Please explain", "Yes, in three parts", "No, only on weekdays", "We will replace it", "Lost answer",
    ],
    "rating": [5, 1, 5, 4, 5, 4, None, 5, 2, 5],
})

data, report = build_dataset(tickets, answers)
print(data.to_string())
print(report)
parts = data.groupby("split")["customer"].unique()
print("no customer in both parts:", not set(parts.get("train", [])) & set(parts.get("test", [])))
shuffled, _ = build_dataset(tickets.sample(frac=1, random_state=3), answers.sample(frac=1, random_state=3))
print("the order of the source doesn't matter:", shuffled.equals(data))

lines = to_jsonl(data[data["split"] == "test"])
print(lines, end="")
print("records:", [json.loads(line)["messages"][0]["role"] for line in lines.splitlines()][:1], tickets["question"].iloc[0][:3])
`;

export const finalModule: ModuleDef = {
  slug: "final",
  title: L("Final project and interview", "Фінальний проєкт і співбесіда"),
  slides: [
    lecture("large-tables", L("When a table is large", "Коли таблиця велика")),
    pyPractice({
      slug: "support-dataset",
      title: L("Final project: A dataset for an AI assistant", "Фінальний проєкт: Набір даних для ШІ-асистента"),
      starter: py`import hashlib
import json
import pandas as pd

def clean_question(texts):
    """No HTML tags, single spaces, e-mail addresses replaced with [EMAIL]."""
    # TODO
    return texts

def last_answers(answers):
    """One row for each ticket: the latest answer."""
    # TODO
    return answers

def choose_split(customers):
    """"test" if int(sha256(customer), 16) % 10 < 3, otherwise "train"."""
    # TODO
    return pd.Series("train", index=customers.index)

def build_dataset(tickets, answers):
    """(a table with ticket_id, customer, question, answer, split; a dictionary with the number of rows after each step)"""
    # TODO
    return pd.DataFrame(columns=["ticket_id", "customer", "question", "answer", "split"]), {}

def to_jsonl(data):
    """One line per row: {"messages": [{"role": "user", "content": …}, {"role": "assistant", "content": …}]}"""
    # TODO
    return ""

# ---- Checks: don't change the code below ----${DATASET_CHECKS}`,
      solution: py`import hashlib
import json
import pandas as pd

def clean_question(texts):
    """No HTML tags, single spaces, e-mail addresses replaced with [EMAIL]."""
    return (
        texts.str.replace(r"<[^>]+>", " ", regex=True)
        .str.replace(r"\s+", " ", regex=True)
        .str.strip()
        .str.replace(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "[EMAIL]", regex=True)
    )

def last_answers(answers):
    """One row for each ticket: the latest answer."""
    return answers.sort_values("answered").drop_duplicates("ticket_id", keep="last")

def choose_split(customers):
    """"test" if int(sha256(customer), 16) % 10 < 3, otherwise "train"."""
    return customers.map(lambda name: "test" if int(hashlib.sha256(name.encode()).hexdigest(), 16) % 10 < 3 else "train")

def build_dataset(tickets, answers):
    """(a table with ticket_id, customer, question, answer, split; a dictionary with the number of rows after each step)"""
    report = {"tickets": len(tickets)}
    data = tickets.assign(question=clean_question(tickets["question"])).merge(
        last_answers(answers), on="ticket_id", how="inner", validate="one_to_one"
    )
    report["answered"] = len(data)
    data = data[data["rating"] >= 4]
    report["rated 4 or 5"] = len(data)
    data = data[data["question"].str.len() >= 10]
    report["long enough"] = len(data)
    data = data.sort_values("ticket_id")
    data = data[~data["question"].str.lower().duplicated()]
    report["unique"] = len(data)
    data = data.rename(columns={"text": "answer"}).assign(split=choose_split(data["customer"]))
    return data[["ticket_id", "customer", "question", "answer", "split"]].reset_index(drop=True), report

def to_jsonl(data):
    """One line per row: {"messages": [{"role": "user", "content": …}, {"role": "assistant", "content": …}]}"""
    lines = []
    for question, answer in zip(data["question"], data["answer"]):
        messages = [{"role": "user", "content": question}, {"role": "assistant", "content": answer}]
        lines.append(json.dumps({"messages": messages}, ensure_ascii=False) + "\n")
    return "".join(lines)

# ---- Checks: don't change the code below ----${DATASET_CHECKS}`,
      expectedOutput: "   ticket_id customer                        question                            answer  split\n0          1     anna              Where is my order?     Follow the link in the letter  train\n1          2     anna       How do I return the lamp?  Within 14 days, with the receipt  train\n2          4     olha  My email is [EMAIL], change it                              Done   test\n3          7     maks       Do you deliver on Sunday?              No, only on weekdays   test\n{'tickets': 9, 'answered': 8, 'rated 4 or 5': 6, 'long enough': 5, 'unique': 4}\nno customer in both parts: True\nthe order of the source doesn't matter: True\n{\"messages\": [{\"role\": \"user\", \"content\": \"My email is [EMAIL], change it\"}, {\"role\": \"assistant\", \"content\": \"Done\"}]}\n{\"messages\": [{\"role\": \"user\", \"content\": \"Do you deliver on Sunday?\"}, {\"role\": \"assistant\", \"content\": \"No, only on weekdays\"}]}\nrecords: ['user'] <p>\n",
    }),
    lecture("analysis-interview", L("Data questions at interviews", "Питання про дані на співбесідах")),
    quiz("data-final-quiz", L("Quiz: Data analysis at an interview", "Квіз: Аналіз даних на співбесіді"), [
      q(
        "one-row",
        L("You're given a table and asked for the revenue. What do you find out first?", "Вам дали таблицю й питають про виручку. Що з'ясувати спершу?"),
        [
          L("Which version of pandas is installed", "Яка версія pandas установлена"),
          L("What one row means", "Що означає один рядок"),
          L("How to make a chart of it", "Як зробити з неї графік"),
          L("Whether the columns are in alphabetical order", "Чи стовпці йдуть за абеткою"),
        ],
        "b",
        L("If a row is an item and the column holds the sum of the whole order, `sum()` counts it several times", "Якщо рядок — це позиція, а в стовпці сума всього замовлення, `sum()` порахує її кілька разів"),
      ),
      q(
        "where-mask",
        L("Which expression raises the price by 10% only for books?", "Який вираз підніме ціну на 10% лише для книжок?"),
        [
          L("`df[df.kind == \"book\"].price *= 1.1`", "`df[df.kind == \"book\"].price *= 1.1`"),
          L("`df.price[df.kind == \"book\"] *= 1.1`", "`df.price[df.kind == \"book\"] *= 1.1`"),
          L("`df.query(\"kind == 'book'\")[\"price\"] *= 1.1`", "`df.query(\"kind == 'book'\")[\"price\"] *= 1.1`"),
          L("`df.loc[df.kind == \"book\", \"price\"] *= 1.1`", "`df.loc[df.kind == \"book\", \"price\"] *= 1.1`"),
        ],
        "d",
        L("The others change a temporary object. One `loc` with rows and a column changes the table itself", "Решта змінює тимчасовий об'єкт. Один `loc` із рядками та стовпцем змінює саму таблицю"),
      ),
      q(
        "category",
        L("A text column of 10 million rows has only 12 different values. How do you save memory?", "Текстовий стовпець на 10 мільйонів рядків має лише 12 різних значень. Як заощадити пам'ять?"),
        [L("`astype(\"category\")`", "`astype(\"category\")`"), L("`str.lower()`", "`str.lower()`"), L("`drop_duplicates()`", "`drop_duplicates()`"), L("`sort_values()`", "`sort_values()`")],
        "a",
        L("Each row then holds a small number, and the 12 strings are stored once", "Тоді кожен рядок містить мале число, а 12 рядків тексту збережено один раз"),
      ),
      q(
        "leak-scale",
        L("When do you compute the mean and the deviation for scaling features?", "Коли обчислювати середнє й відхилення для масштабування ознак?"),
        [
          L("Before the split, on all the data", "До поділу, на всіх даних"),
          L("Separately on each part", "Окремо на кожній частині"),
          L("After the split, on the training part", "Після поділу, на навчальній частині"),
          L("It makes no difference", "Байдуже"),
        ],
        "c",
        L("Then the same numbers are applied to the test and to new data. Anything else either leaks or uses different scales", "Потім ті самі числа застосовують до тесту й нових даних. Інакше буде або витік, або різні масштаби"),
      ),
      q(
        "groupby-top",
        L("How do you get the latest order of each customer?", "Як отримати останнє замовлення кожного клієнта?"),
        [
          L("`df.sort_values(\"date\").drop_duplicates(\"customer\", keep=\"last\")`", "`df.sort_values(\"date\").drop_duplicates(\"customer\", keep=\"last\")`"),
          L("`df.groupby(\"customer\")[\"date\"].max()`", "`df.groupby(\"customer\")[\"date\"].max()`"),
          L("`df.tail(1)`", "`df.tail(1)`"),
          L("`df.sort_values(\"customer\").tail(1)`", "`df.sort_values(\"customer\").tail(1)`"),
        ],
        "a",
        L("`max()` gives only the dates, without the rest of the row. In SQL the same is done with `ROW_NUMBER()`", "`max()` дає лише дати, без решти рядка. У SQL те саме роблять через `ROW_NUMBER()`"),
      ),
      q(
        "metric-jump",
        L("The conversion doubled overnight. What's the first thought?", "Конверсія за ніч подвоїлася. Яка перша думка?"),
        [
          L("The advertising has worked at last", "Нарешті спрацювала реклама"),
          L("Perhaps the counting has changed", "Можливо, змінився підрахунок"),
          L("Nothing special, it happens", "Нічого особливого, буває"),
          L("Tell the investors", "Розповісти інвесторам"),
        ],
        "b",
        L("Sudden wonders are usually a lost half of the visits or doubled events. Check the numerator and the denominator separately", "Раптові дива — це зазвичай загублена половина візитів або подвоєні події. Перевірте чисельник і знаменник окремо"),
      ),
      q(
        "missing-many",
        L("60% of the values of `income` are missing. What do you do?", "У стовпці `income` бракує 60% значень. Що робити?"),
        [
          L("Fill with the mean and go on", "Заповнити середнім і йти далі"),
          L("Delete those rows without asking", "Видалити ці рядки, не питаючи"),
          L("Fill with zeros", "Заповнити нулями"),
          L("Find out why, then decide", "З'ясувати чому, а тоді вирішувати"),
        ],
        "d",
        L("Maybe the field appeared only in March, or it's optional. Perhaps the fact of the answer is itself a useful feature", "Можливо, поле з'явилося лише в березні або воно необов'язкове. Можливо, корисна ознака — сам факт відповіді"),
      ),
      q(
        "bigger",
        L("A CSV of 80 GB doesn't fit into memory, and you need sums by month. What's the simplest way?", "CSV на 80 ГБ не вміщується в пам'ять, а потрібні суми за місяцями. Як найпростіше?"),
        [
          L("Buy a server with 256 GB of memory", "Купити сервер із 256 ГБ пам'яті"),
          L("Open it in a spreadsheet", "Відкрити в електронній таблиці"),
          L("One query in DuckDB over the file", "Один запит DuckDB по файлу"),
          L("Take the first million rows and multiply the result", "Узяти перший мільйон рядків і помножити результат"),
        ],
        "c",
        L("It reads the file in parts and keeps only the sums. Polars in lazy mode and `chunksize` in pandas do the same", "Він читає файл частинами й тримає лише суми. Те саме роблять Polars у лінивому режимі та `chunksize` у pandas"),
      ),
      q(
        "same-customer",
        L("The model has 97% in the test and 70% in production. What do you suspect first?", "Модель має 97% на тесті й 70% у роботі. Що підозрювати насамперед?"),
        [
          L("A data leak between the training and the test", "Витік даних між навчанням і тестом"),
          L("Too small a graphics card in production", "Заслабку відеокарту в роботі"),
          L("The model is too simple", "Модель занадто проста"),
          L("The users ask wrong questions", "Користувачі ставлять неправильні питання"),
        ],
        "a",
        L("Copies in both parts, features from the future, statistics computed on everything. Then compare the test data with what really comes", "Копії в обох частинах, ознаки з майбутнього, статистика за всіма даними. Потім порівняйте тест із тим, що насправді надходить"),
      ),
      q(
        "explain",
        L("How do you begin a report for a manager?", "Як почати звіт для менеджера?"),
        [
          L("With the list of libraries used", "Зі списку використаних бібліотек"),
          L("With the history of your work, step by step, from the first query", "З історії вашої роботи, крок за кроком, від першого запиту"),
          L("With the conclusion and what to do", "З висновку й того, що робити"),
          L("With a table of all the numbers", "З таблиці всіх чисел"),
        ],
        "c",
        L("Then come how sure you are and what it rests on. The details go at the end, for those who want to check", "Далі — наскільки ви певні й на чому це тримається. Подробиці — у кінці, для тих, хто хоче перевірити"),
      ),
    ]),
  ],
};
