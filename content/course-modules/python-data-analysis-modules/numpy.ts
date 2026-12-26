import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SENSOR_CHECKS = py`
raw = np.array([
    [12, 14, 19, 15],
    [11, -999, 21, 16],
    [-999, 13, 25, 18],
])
data = clean(raw)
print(data.dtype, int(np.isnan(data).sum()), "missing | the original is untouched:", bool((raw == -999).sum() == 2))
print("daily means:", daily_mean(data).round(2))
print("hottest (day, hour):", hottest(data))
print("hours above 15:", hours_above(data, 15))
print("evening columns:", evening(data).tolist())
print("days in order of heat:", days_by_heat(data))
`;

const VECTOR_CHECKS = py`
def totals_loop(prices, quantities):
    result = []
    for price, quantity in zip(prices, quantities):
        total = price * quantity
        if quantity >= 10:
            total *= 0.9
        result.append(total)
    return np.array(result)

def moving_loop(x, n):
    return np.array([sum(x[i:i + n]) / n for i in range(len(x) - n + 1)])

print(totals(np.array([10.0, 2.5, 4.0]), np.array([1, 10, 30])))
print(moving_average(np.array([1.0, 2.0, 3.0, 4.0, 10.0]), 2))
print(age_group(np.array([5, 17, 18, 40, 65, 90])).tolist())
print(one_hot(np.array([2, 0, 1, 2]), 3))

rng = np.random.default_rng(0)
prices, quantities = rng.uniform(1, 100, 5000), rng.integers(1, 30, 5000)
print("totals agree:", np.allclose(totals(prices, quantities), totals_loop(prices, quantities)))
print("averages agree:", np.allclose(moving_average(prices, 7), moving_loop(prices, 7)))
print("shapes:", moving_average(prices, 7).shape, one_hot(quantities, 30).shape, bool((one_hot(quantities, 30).sum(axis=1) == 1).all()))
`;

export const numpyModule: ModuleDef = {
  slug: "numpy",
  title: L("NumPy: arrays instead of loops", "NumPy: масиви замість циклів"),
  slides: [
    lecture("numpy-arrays", L("Arrays, types and selection", "Масиви, типи та вибірка")),
    pyPractice({
      slug: "sensor-readings",
      title: L("Practice: Sensor readings", "Практика: Показники датчика"),
      starter: py`import numpy as np

# A row is a day, a column is one of four measurements: 6:00, 12:00, 15:00, 21:00.

def clean(readings):
    """A new float array where -999 is replaced with nan."""
    # TODO
    return readings.astype(float)

def daily_mean(data):
    """The mean of every row, without the missing values."""
    # TODO
    return np.zeros(len(data))

def hottest(data):
    """(day, hour) of the largest value, as ordinary integers."""
    # TODO
    return 0, 0

def hours_above(data, limit):
    """How many values in every row are above the limit: a list."""
    # TODO
    return []

def evening(data):
    """The last two columns."""
    # TODO
    return data

def days_by_heat(data):
    """The numbers of the days, the hottest daily mean first: a list."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${SENSOR_CHECKS}`,
      solution: py`import numpy as np

# A row is a day, a column is one of four measurements: 6:00, 12:00, 15:00, 21:00.

def clean(readings):
    """A new float array where -999 is replaced with nan."""
    data = readings.astype(float)
    data[data == -999] = np.nan
    return data

def daily_mean(data):
    """The mean of every row, without the missing values."""
    return np.nanmean(data, axis=1)

def hottest(data):
    """(day, hour) of the largest value, as ordinary integers."""
    day, hour = np.unravel_index(np.nanargmax(data), data.shape)
    return int(day), int(hour)

def hours_above(data, limit):
    """How many values in every row are above the limit: a list."""
    return (data > limit).sum(axis=1).tolist()

def evening(data):
    """The last two columns."""
    return data[:, -2:]

def days_by_heat(data):
    """The numbers of the days, the hottest daily mean first: a list."""
    return np.argsort(-daily_mean(data)).tolist()

# ---- Checks: don't change the code below ----${SENSOR_CHECKS}`,
      expectedOutput: "float64 2 missing | the original is untouched: True\ndaily means: [15.   16.   18.67]\nhottest (day, hour): (2, 2)\nhours above 15: [1, 2, 2]\nevening columns: [[19.0, 15.0], [21.0, 16.0], [25.0, 18.0]]\ndays in order of heat: [2, 1, 0]\n",
    }),
    lecture("vectorization", L("Vectorized code", "Векторизований код")),
    pyPractice({
      slug: "vectorize-loops",
      title: L("Practice: Get rid of the loops", "Практика: Позбудьтеся циклів"),
      starter: py`import numpy as np

# No loops and no list comprehensions.

def totals(prices, quantities):
    """price · quantity, with 10% off when there are 10 pieces or more."""
    # TODO
    return prices

def moving_average(x, n):
    """The mean of every n neighbours: len(x) − n + 1 numbers."""
    # TODO
    return x

def age_group(ages):
    """"child" below 18, "adult" from 18 to 64, "senior" from 65."""
    # TODO
    return np.full(len(ages), "adult")

def one_hot(classes, count):
    """A matrix of zeros with a single 1 in every row, in the column of the class. Integers."""
    # TODO
    return np.zeros((len(classes), count), dtype=int)

# ---- Checks: don't change the code below ----${VECTOR_CHECKS}`,
      solution: py`import numpy as np

# No loops and no list comprehensions.

def totals(prices, quantities):
    """price · quantity, with 10% off when there are 10 pieces or more."""
    return prices * quantities * np.where(quantities >= 10, 0.9, 1.0)

def moving_average(x, n):
    """The mean of every n neighbours: len(x) − n + 1 numbers."""
    return np.lib.stride_tricks.sliding_window_view(x, n).mean(axis=1)

def age_group(ages):
    """"child" below 18, "adult" from 18 to 64, "senior" from 65."""
    return np.array(["child", "adult", "senior"])[np.digitize(ages, [18, 65])]

def one_hot(classes, count):
    """A matrix of zeros with a single 1 in every row, in the column of the class. Integers."""
    return np.eye(count, dtype=int)[classes]

# ---- Checks: don't change the code below ----${VECTOR_CHECKS}`,
      expectedOutput: "[ 10.   22.5 108. ]\n[1.5 2.5 3.5 7. ]\n['child', 'child', 'adult', 'adult', 'senior', 'senior']\n[[0 0 1]\n [1 0 0]\n [0 1 0]\n [0 0 1]]\ntotals agree: True\naverages agree: True\nshapes: (4994,) (5000, 30) True\n",
    }),
    quiz("numpy-quiz", L("Quiz: NumPy", "Квіз: NumPy"), [
      q(
        "view",
        L("`a = np.arange(5); b = a[1:3]; b[0] = 99`. What is `a` now?", "`a = np.arange(5); b = a[1:3]; b[0] = 99`. Чому тепер дорівнює `a`?"),
        [L("[0 1 2 3 4]", "[0 1 2 3 4]"), L("[0 99 2 3 4]", "[0 99 2 3 4]"), L("[99 1 2 3 4]", "[99 1 2 3 4]"), L("An error is raised", "Виникне помилка")],
        "b",
        L("A slice is a view of the same memory. Write `a[1:3].copy()` when you need an independent array", "Зріз — це вигляд на ту саму пам'ять. Коли потрібен незалежний масив, пишіть `a[1:3].copy()`"),
      ),
      q(
        "mask",
        L("What does `x[x > 0]` return?", "Що повертає `x[x > 0]`?"),
        [L("An array of True and False", "Масив із True та False"), L("The positions of positive elements", "Позиції додатних елементів"), L("Only the positive elements", "Лише додатні елементи"), L("x with zeros instead of negatives", "x із нулями замість від'ємних")],
        "c",
        L("The comparison gives the mask, and the mask selects the elements. The positions would be `np.flatnonzero(x > 0)`", "Порівняння дає маску, а маска вибирає елементи. Позиції дав би `np.flatnonzero(x > 0)`"),
      ),
      q(
        "nan-equal",
        L("How do you find missing values in a float array `x`?", "Як знайти пропущені значення в дробовому масиві `x`?"),
        [L("`x == np.nan`", "`x == np.nan`"), L("`np.isnan(x)`", "`np.isnan(x)`"), L("`x is None`", "`x is None`"), L("`x == 0`", "`x == 0`")],
        "b",
        L("nan isn't equal even to itself, so the comparison gives only False", "nan не дорівнює навіть собі, тож порівняння дає лише False"),
      ),
      q(
        "and",
        L("`x[x > 0 and x < 10]` raises a ValueError. What's the right way?", "`x[x > 0 and x < 10]` кидає ValueError. Як правильно?"),
        [L("`x[(x > 0) & (x < 10)]`", "`x[(x > 0) & (x < 10)]`"), L("`x[x > 0 & x < 10]`", "`x[x > 0 & x < 10]`"), L("`x[0 < x < 10]`", "`x[0 < x < 10]`"), L("`x[x > 0][and][x < 10]`", "`x[x > 0][and][x < 10]`")],
        "a",
        L("`and` wants one True or False for the whole array. `&` works element by element, but binds tighter than `>`, so the brackets are required", "`and` хоче одне True або False на весь масив. `&` діє поелементно, але зв'язує сильніше за `>`, тож дужки обов'язкові"),
      ),
      q(
        "fast",
        L("Why is `x.sum()` much faster than a Python loop over a million numbers?", "Чому `x.sum()` значно швидший за цикл Python по мільйону чисел?"),
        [
          L("It adds only a sample", "Він додає лише вибірку"),
          L("It runs on the graphics card", "Він працює на відеокарті"),
          L("The loop runs in compiled code over plain numbers", "Цикл працює в скомпільованому коді над простими числами"),
          L("The result was computed beforehand and stored inside the array", "Результат обчислено заздалегідь і збережено в масиві"),
        ],
        "c",
        L("The numbers lie side by side in memory, with one type for all. Python has to unpack an object and check its type at every step", "Числа лежать у пам'яті поруч і мають один тип. Python натомість на кожному кроці розпаковує об'єкт і перевіряє його тип"),
      ),
      q(
        "int-overflow",
        L("`np.array([200], dtype=np.uint8) + np.array([100], dtype=np.uint8)` gives…", "`np.array([200], dtype=np.uint8) + np.array([100], dtype=np.uint8)` дає…"),
        [L("[300]", "[300]"), L("[255]", "[255]"), L("An error", "Помилку"), L("[44]", "[44]")],
        "d",
        L("uint8 holds values up to 255, and larger ones wrap around silently: 300 − 256. It often happens with pictures", "uint8 вміщує значення до 255, а більші мовчки «перекручуються»: 300 − 256. Таке часто трапляється із зображеннями"),
      ),
    ]),
  ],
};
