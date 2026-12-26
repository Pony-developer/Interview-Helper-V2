import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PARADOX_CHECKS = py`
answers = pd.DataFrame(
    [("A", "easy", True)] * 81 + [("A", "easy", False)] * 9 + [("A", "hard", True)] * 3 + [("A", "hard", False)] * 7
    + [("B", "easy", True)] * 19 + [("B", "easy", False)] * 1 + [("B", "hard", True)] * 34 + [("B", "hard", False)] * 46,
    columns=["model", "level", "right"],
)
print("overall:", overall(answers))
print(by_level(answers).to_string())
print("mix of levels:")
print(mix(answers).to_string())
print("adjusted:", adjusted(answers))
print("better in every level:", better_everywhere(answers))
`;

const CHART_CHECKS = py`
totals = pd.Series({"Lviv": 40, "Kyiv": 120, "Odesa": 65, "Dnipro": 80})
ax = bar_chart(totals, "Kyiv orders the most", "orders")
print([label.get_text() for label in ax.get_yticklabels()], [int(bar.get_width()) for bar in ax.patches])
print("title:", ax.get_title(), "| x:", ax.get_xlabel())
print("starts from zero:", ax.get_xlim()[0] == 0)
print("numbers on the bars:", sorted((text.get_text() for text in ax.texts), key=int))

table = pd.DataFrame({"right": range(1, 7), "wrong": [2, 9, 4, 4, 1, 7]}, index=pd.date_range("2026-01-01", periods=6))
ax = line_chart(table, "Answers per day")
print([line.get_label() for line in ax.lines], [text.get_text() for text in ax.get_legend().get_texts()])

ax = histogram(pd.Series([1, 2, 2, 3, 9, 12, 14, 95, 230]), [0, 5, 10, 15], "Response time")
print("bars:", [int(bar.get_height()) for bar in ax.patches], "| note:", ax.texts[0].get_text())
print("charts are independent:", len(plt.get_fignums()))
`;

export const explorationModule: ModuleDef = {
  slug: "exploration",
  title: L("Exploring data and charts", "Дослідження даних і графіки"),
  slides: [
    lecture("exploring-data", L("How to explore data", "Як досліджувати дані")),
    pyPractice({
      slug: "hidden-factor",
      title: L("Practice: Which model is better?", "Практика: Яка модель краща?"),
      starter: py`import pandas as pd

def overall(df):
    """{model: share of right answers}, rounded to 3 digits."""
    # TODO
    return {}

def by_level(df):
    """A table: rows are levels, columns are models, values are shares of right answers (3 digits)."""
    # TODO
    return pd.DataFrame()

def mix(df):
    """A table: rows are models, columns are levels, values are the share of questions of this level (3 digits)."""
    # TODO
    return pd.DataFrame()

def adjusted(df):
    """{model: share of right answers if both models had the same mix of levels as the whole table} (3 digits)."""
    # TODO
    return {}

def better_everywhere(df):
    """The model that is better in every level, or None."""
    # TODO
    return None

# ---- Checks: don't change the code below ----${PARADOX_CHECKS}`,
      solution: py`import pandas as pd

def overall(df):
    """{model: share of right answers}, rounded to 3 digits."""
    return df.groupby("model")["right"].mean().round(3).to_dict()

def by_level(df):
    """A table: rows are levels, columns are models, values are shares of right answers (3 digits)."""
    return df.pivot_table(index="level", columns="model", values="right", aggfunc="mean").round(3)

def mix(df):
    """A table: rows are models, columns are levels, values are the share of questions of this level (3 digits)."""
    return pd.crosstab(df["model"], df["level"], normalize="index").round(3)

def adjusted(df):
    """{model: share of right answers if both models had the same mix of levels as the whole table} (3 digits)."""
    weights = df["level"].value_counts(normalize=True)
    return by_level(df).mul(weights, axis=0).sum().round(3).to_dict()

def better_everywhere(df):
    """The model that is better in every level, or None."""
    winners = by_level(df).idxmax(axis=1).unique()
    return winners[0] if len(winners) == 1 else None

# ---- Checks: don't change the code below ----${PARADOX_CHECKS}`,
      expectedOutput: "overall: {'A': 0.84, 'B': 0.53}\nmodel    A      B\nlevel            \neasy   0.9  0.950\nhard   0.3  0.425\nmix of levels:\nlevel  easy  hard\nmodel            \nA       0.9   0.1\nB       0.2   0.8\nadjusted: {'A': 0.63, 'B': 0.714}\nbetter in every level: B\n",
    }),
    lecture("charts", L("Charts that answer a question", "Графіки, що відповідають на питання")),
    pyPractice({
      slug: "build-charts",
      title: L("Practice: Build three charts", "Практика: Побудуйте три графіки"),
      starter: py`import matplotlib
matplotlib.use("agg")            # draw in memory, without a window
import matplotlib.pyplot as plt
import pandas as pd

def bar_chart(totals, title, label):
    """Horizontal bars, the largest at the top, with the number at each bar. label is the name of the x axis."""
    fig, ax = plt.subplots()
    # TODO
    return ax

def line_chart(table, title):
    """A line for every column, the index on the x axis, a legend."""
    fig, ax = plt.subplots()
    # TODO
    return ax

def histogram(values, edges, title):
    """A histogram with these edges. If some values are above the last edge,
    a note in the chart: "2 more above 15"."""
    fig, ax = plt.subplots()
    # TODO
    return ax

# ---- Checks: don't change the code below ----${CHART_CHECKS}`,
      solution: py`import matplotlib
matplotlib.use("agg")            # draw in memory, without a window
import matplotlib.pyplot as plt
import pandas as pd

def bar_chart(totals, title, label):
    """Horizontal bars, the largest at the top, with the number at each bar. label is the name of the x axis."""
    fig, ax = plt.subplots()
    ordered = totals.sort_values()
    bars = ax.barh(ordered.index, ordered.to_numpy())
    ax.bar_label(bars)
    ax.set_title(title)
    ax.set_xlabel(label)
    ax.set_xlim(left=0)
    return ax

def line_chart(table, title):
    """A line for every column, the index on the x axis, a legend."""
    fig, ax = plt.subplots()
    for name in table.columns:
        ax.plot(table.index, table[name], label=name)
    ax.set_title(title)
    ax.legend()
    return ax

def histogram(values, edges, title):
    """A histogram with these edges. If some values are above the last edge,
    a note in the chart: "2 more above 15"."""
    fig, ax = plt.subplots()
    ax.hist(values, bins=edges)
    ax.set_title(title)
    above = int((values > edges[-1]).sum())
    if above:
        ax.text(0.95, 0.95, f"{above} more above {edges[-1]}", transform=ax.transAxes, ha="right", va="top")
    return ax

# ---- Checks: don't change the code below ----${CHART_CHECKS}`,
      expectedOutput: "['Lviv', 'Odesa', 'Dnipro', 'Kyiv'] [40, 65, 80, 120]\ntitle: Kyiv orders the most | x: orders\nstarts from zero: True\nnumbers on the bars: ['40', '65', '80', '120']\n['right', 'wrong'] ['right', 'wrong']\nbars: [4, 1, 2] | note: 2 more above 15\ncharts are independent: 3\n",
    }),
    quiz("exploration-quiz", L("Quiz: Exploring data and charts", "Квіз: Дослідження даних і графіки"), [
      q(
        "simpson",
        L("Model A is better overall, but B is better on easy questions and also on hard ones. How can it be?", "Модель A краща загалом, але B краща і на легких питаннях, і на складних. Як таке може бути?"),
        [
          L("It can't: there's an error in the calculation", "Не може: це помилка в обчисленнях"),
          L("A got mostly easy questions", "A отримала здебільшого легкі питання"),
          L("B answered more slowly", "B відповідала повільніше"),
          L("There were too few questions", "Питань було замало"),
        ],
        "b",
        L("It's Simpson's paradox: the groups have a different mix of levels. Compare inside the levels, or with equal weights", "Це парадокс Сімпсона: у груп різна суміш рівнів. Порівнюйте всередині рівнів або з однаковими вагами"),
      ),
      q(
        "skew",
        L("The mean response time is 3 s and the median 0.8 s. What does it tell?", "Середній час відповіді 3 с, а медіана 0,8 с. Про що це каже?"),
        [
          L("Most requests take about 3 s", "Більшість запитів триває близько 3 с"),
          L("The data is symmetric", "Дані симетричні"),
          L("The mean was computed wrongly", "Середнє обчислено неправильно"),
          L("There's a long tail of slow requests", "Є довгий хвіст повільних запитів"),
        ],
        "d",
        L("Half of the requests are faster than 0.8 s, and rare very slow ones pull the mean up. Show the median with p95", "Половина запитів швидша за 0,8 с, а рідкісні дуже повільні тягнуть середнє вгору. Показуйте медіану разом із p95"),
      ),
      q(
        "chart-choice",
        L("Which chart shows how the number of users changed over two years?", "Який графік покаже, як змінювалася кількість користувачів за два роки?"),
        [L("A line", "Лінія"), L("A pie", "Кругова діаграма"), L("A histogram", "Гістограма"), L("A scatter plot", "Діаграма розсіювання")],
        "a",
        L("A line for change over time, bars for comparing categories, a histogram for a distribution, a scatter plot for a relation", "Лінія — для змін у часі, стовпчики — щоб порівняти категорії, гістограма — для розподілу, розсіювання — для зв'язку"),
      ),
      q(
        "axis-zero",
        L("The bars show 96 and 98, and the axis starts at 95. What's wrong?", "Стовпчики показують 96 і 98, а вісь починається з 95. Що не так?"),
        [
          L("Nothing, the difference is easier to see", "Нічого, так різницю краще видно"),
          L("The numbers should be rounded", "Числа треба округлити"),
          L("One bar looks three times taller", "Один стовпчик здається втричі вищим"),
          L("Bars must always be horizontal", "Стовпчики завжди мають бути горизонтальними"),
        ],
        "c",
        L("People compare the lengths of bars, so bars start from zero. For small differences use points or a line, with a visible scale", "Люди порівнюють довжини стовпчиків, тож вони починаються з нуля. Для малих різниць беріть точки або лінію з помітною шкалою"),
      ),
      q(
        "correlation-cause",
        L("Users who turn on notifications stay longer. The manager wants to turn them on for everybody. What do you say?", "Користувачі, які вмикають сповіщення, лишаються довше. Менеджер хоче ввімкнути їх усім. Що скажете?"),
        [
          L("Do it, the data is clear", "Вмикайте, дані очевидні"),
          L("Let's check with an experiment", "Перевірмо експериментом"),
          L("Never, notifications are bad", "Нізащо, сповіщення — це погано"),
          L("It's enough to compute the correlation more precisely", "Досить точніше обчислити кореляцію"),
        ],
        "b",
        L("Perhaps the most interested people turn them on, and they'd stay anyway. Turn them on for a random half and compare", "Можливо, їх вмикають найзацікавленіші, які лишилися б і так. Увімкніть випадковій половині й порівняйте"),
      ),
      q(
        "forking",
        L("You've cut the data in 40 ways and found that left-handed users from Lviv buy more on Tuesdays. What now?", "Ви розрізали дані 40 способами й знайшли, що шульги зі Львова більше купують у вівторок. Що далі?"),
        [
          L("Start an advertising campaign for them", "Запустити для них рекламу"),
          L("Cut the data in 40 more ways", "Розрізати дані ще 40 способами"),
          L("Delete the finding, since it looks silly", "Видалити знахідку, бо вона безглузда"),
          L("Check the hypothesis on new data", "Перевірити гіпотезу на нових даних"),
        ],
        "d",
        L("Among 40 comparisons some will stand out by chance. Exploration gives hypotheses, and other data confirms them", "Серед 40 порівнянь якісь виділяться випадково. Дослідження дає гіпотези, а підтверджують їх інші дані"),
      ),
    ]),
  ],
};
