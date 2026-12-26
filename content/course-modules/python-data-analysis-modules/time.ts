import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const HOURS_CHECKS = py`
tickets = pd.DataFrame({
    "id": [1, 2, 3, 4],
    "opened": ["2026-03-27T07:30:00Z", "2026-03-27T15:10:00Z", "2026-03-28T22:30:00Z", "2026-03-30T06:00:00Z"],
    "closed": ["2026-03-27T09:00:00Z", "2026-03-30T08:40:00Z", None, "2026-03-30T06:45:00Z"],
})
ready = prepare(tickets)
print({name: str(kind) for name, kind in ready.dtypes.items()})
print(ready[["opened", "hours"]].to_string())
print("by weekday:", by_weekday(ready))
print("outside working hours:", outside_hours(ready))
print("waiting:", waiting(ready, pd.Timestamp("2026-03-31 10:00", tz="Europe/Kyiv")))
`;

const DAILY_CHECKS = py`
events = pd.DataFrame({
    "time": pd.to_datetime(["2026-05-01 09:00", "2026-05-01 18:30", "2026-05-02 10:00", "2026-05-04 08:15",
                            "2026-05-04 12:00", "2026-05-04 23:59", "2026-05-05 11:00", "2026-05-06 16:00"]),
    "tokens": [100, 300, 250, 400, 50, 150, 700, 90],
})
days = daily(events)
print(days.to_string())
table = features(days)
print(table.to_string())
train, test = split_by_time(table, "2026-05-05")
print(len(train), len(test), "| no overlap:", bool(train.index.max() < test.index.min()))

changed = days.copy()
changed.loc["2026-05-06", "tokens"] = 10**6
print("the future doesn't change the past:", features(changed).loc[:"2026-05-05"].equals(table.loc[:"2026-05-05"]))
print("today isn't a feature of today:", bool(features(changed).loc["2026-05-06", "mean_3"] == table.loc["2026-05-06", "mean_3"]))
`;

export const timeModule: ModuleDef = {
  slug: "time",
  title: L("Dates and time series", "Дати та часові ряди"),
  slides: [
    lecture("dates-and-times", L("Dates, times and time zones", "Дати, час і часові пояси")),
    pyPractice({
      slug: "support-hours",
      title: L("Practice: When do people ask for help?", "Практика: Коли люди просять про допомогу?"),
      starter: py`import pandas as pd

def prepare(tickets):
    """opened and closed as Kyiv time, and hours: how long the ticket was open (rounded to 2 digits)."""
    # TODO
    return tickets.assign(hours=0.0)

def by_weekday(df):
    """{"Monday": 1, …}: tickets by the weekday of opening, from Monday, only the days that occur."""
    # TODO
    return {}

def outside_hours(df):
    """The ids of tickets opened on a weekend, before 9:00 or at 18:00 and later, by Kyiv time."""
    # TODO
    return []

def waiting(df, now):
    """{id: whole hours since opening} for tickets that aren't closed."""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${HOURS_CHECKS}`,
      solution: py`import pandas as pd

def prepare(tickets):
    """opened and closed as Kyiv time, and hours: how long the ticket was open (rounded to 2 digits)."""
    result = tickets.copy()
    for name in ("opened", "closed"):
        result[name] = pd.to_datetime(result[name], utc=True).dt.tz_convert("Europe/Kyiv")
    result["hours"] = ((result["closed"] - result["opened"]) / pd.Timedelta(hours=1)).round(2)
    return result

def by_weekday(df):
    """{"Monday": 1, …}: tickets by the weekday of opening, from Monday, only the days that occur."""
    counts = df.groupby([df["opened"].dt.dayofweek.rename("number"), df["opened"].dt.day_name().rename("name")]).size()
    return counts.droplevel("number").to_dict()

def outside_hours(df):
    """The ids of tickets opened on a weekend, before 9:00 or at 18:00 and later, by Kyiv time."""
    weekend = df["opened"].dt.dayofweek >= 5
    hour = df["opened"].dt.hour
    return df.loc[weekend | (hour < 9) | (hour >= 18), "id"].tolist()

def waiting(df, now):
    """{id: whole hours since opening} for tickets that aren't closed."""
    still_open = df[df["closed"].isna()]
    hours = (now - still_open["opened"]) // pd.Timedelta(hours=1)
    return dict(zip(still_open["id"].tolist(), hours.tolist()))

# ---- Checks: don't change the code below ----${HOURS_CHECKS}`,
      expectedOutput: "{'id': 'int64', 'opened': 'datetime64[us, Europe/Kyiv]', 'closed': 'datetime64[us, Europe/Kyiv]', 'hours': 'float64'}\n                     opened  hours\n0 2026-03-27 09:30:00+02:00   1.50\n1 2026-03-27 17:10:00+02:00  65.50\n2 2026-03-29 00:30:00+02:00    NaN\n3 2026-03-30 09:00:00+03:00   0.75\nby weekday: {'Monday': 1, 'Friday': 2, 'Sunday': 1}\noutside working hours: [3]\nwaiting: {3: 56}\n",
    }),
    lecture("time-series", L("Time series: resample, roll, shift", "Часові ряди: групувати, усереднювати, зсувати")),
    pyPractice({
      slug: "daily-metrics",
      title: L("Practice: Daily metrics without a look into the future", "Практика: Щоденні показники без погляду в майбутнє"),
      starter: py`import pandas as pd

def daily(events):
    """By days (the index is a date): requests and tokens, both integers. A day without events has zeros."""
    # TODO
    return pd.DataFrame()

def features(days):
    """days with three columns, each computed only from the PREVIOUS days:
    yesterday (tokens), mean_3 (mean tokens of the 3 days before, or fewer at the start), weekend (bool of the day)."""
    # TODO
    return days

def split_by_time(df, date):
    """(rows before the date, rows from the date on)"""
    # TODO
    return df, df

# ---- Checks: don't change the code below ----${DAILY_CHECKS}`,
      solution: py`import pandas as pd

def daily(events):
    """By days (the index is a date): requests and tokens, both integers. A day without events has zeros."""
    return events.resample("D", on="time").agg(requests=("tokens", "size"), tokens=("tokens", "sum")).rename_axis("day")

def features(days):
    """days with three columns, each computed only from the PREVIOUS days:
    yesterday (tokens), mean_3 (mean tokens of the 3 days before, or fewer at the start), weekend (bool of the day)."""
    previous = days["tokens"].shift(1)
    return days.assign(
        yesterday=previous,
        mean_3=previous.rolling(3, min_periods=1).mean().round(1),
        weekend=days.index.dayofweek >= 5,
    )

def split_by_time(df, date):
    """(rows before the date, rows from the date on)"""
    border = pd.Timestamp(date)
    return df[df.index < border], df[df.index >= border]

# ---- Checks: don't change the code below ----${DAILY_CHECKS}`,
      expectedOutput: "            requests  tokens\nday                         \n2026-05-01         2     400\n2026-05-02         1     250\n2026-05-03         0       0\n2026-05-04         3     600\n2026-05-05         1     700\n2026-05-06         1      90\n            requests  tokens  yesterday  mean_3  weekend\nday                                                     \n2026-05-01         2     400        NaN     NaN    False\n2026-05-02         1     250      400.0   400.0     True\n2026-05-03         0       0      250.0   325.0     True\n2026-05-04         3     600        0.0   216.7    False\n2026-05-05         1     700      600.0   283.3    False\n2026-05-06         1      90      700.0   433.3    False\n4 2 | no overlap: True\nthe future doesn't change the past: True\ntoday isn't a feature of today: True\n",
    }),
    quiz("time-quiz", L("Quiz: Dates and time series", "Квіз: Дати та часові ряди"), [
      q(
        "utc",
        L("How should a server store the time of an event?", "Як серверу зберігати час події?"),
        [L("In the local time of the server", "За місцевим часом сервера"), L("In the local time of the user, without a mark", "За місцевим часом користувача, без позначки"), L("In UTC", "В UTC"), L("As text like \"5 May\"", "Текстом на кшталт «5 травня»")],
        "c",
        L("UTC has no summer time and is the same everywhere. Convert to a local zone only for people and for questions like \"at what hour\"", "UTC не має літнього часу й усюди однаковий. Переводьте в місцевий пояс лише для людей і для питань на кшталт «о котрій годині»"),
      ),
      q(
        "resample-gap",
        L("Daily sums were computed with `groupby(df.time.dt.date)`. What's wrong with days without sales?", "Денні суми порахували через `groupby(df.time.dt.date)`. Що не так із днями без продажів?"),
        [
          L("They have nan", "Вони мають nan"),
          L("They aren't in the result at all", "Їх немає в результаті взагалі"),
          L("They raise an error", "Вони спричиняють помилку"),
          L("They repeat the day before", "Вони повторюють попередній день"),
        ],
        "b",
        L("So the mean per day is too high. `resample(\"D\")` creates a row for each day, with a zero sum", "Тож середнє за день завищене. `resample(\"D\")` створює рядок для кожного дня, з нульовою сумою"),
      ),
      q(
        "split",
        L("You forecast tomorrow's sales. How do you divide the data into training and test?", "Ви прогнозуєте завтрашні продажі. Як поділити дані на навчальні й тестові?"),
        [
          L("At random, 80 to 20", "Випадково, 80 на 20"),
          L("Even days to training, odd ones to test", "Парні дні в навчання, непарні в тест"),
          L("The test is the beginning of the history", "Тест — це початок історії"),
          L("Earlier days to training, later ones to test", "Раніші дні в навчання, пізніші в тест"),
        ],
        "d",
        L("With a random split the model knows the neighbouring days from the future, and in real life it won't", "За випадкового поділу модель знає сусідні дні з майбутнього, а в житті не знатиме"),
      ),
      q(
        "rolling-leak",
        L("The target is today's sales, and the feature is `sales.rolling(7).mean()`. What's the problem?", "Цільова змінна — сьогоднішні продажі, а ознака — `sales.rolling(7).mean()`. У чому проблема?"),
        [
          L("The window includes today's value", "Вікно містить сьогоднішнє значення"),
          L("Seven days are too few", "Сім днів — замало"),
          L("The mean must be a median", "Замість середнього потрібна медіана"),
          L("There's no problem", "Проблеми немає"),
        ],
        "a",
        L("Part of the answer is hidden in the feature. Shift first: `sales.shift(1).rolling(7).mean()`", "У ознаці сховано частину відповіді. Спершу зсуньте: `sales.shift(1).rolling(7).mean()`"),
      ),
      q(
        "naive",
        L("What does `tz_localize(\"Europe/Kyiv\")` do with a time that has no zone?", "Що `tz_localize(\"Europe/Kyiv\")` робить із часом без поясу?"),
        [
          L("Moves the clock by two or three hours", "Переводить годинник на дві-три години"),
          L("Says which zone these numbers belong to", "Каже, якому поясу належать ці цифри"),
          L("Turns it into UTC", "Перетворює на UTC"),
          L("Removes the time and leaves the date", "Прибирає час і лишає дату"),
        ],
        "b",
        L("The digits on the clock don't change. `tz_convert` is the one that shows the same moment in another zone", "Цифри на годиннику не змінюються. Той самий момент в іншому поясі показує `tz_convert`"),
      ),
      q(
        "weekly",
        L("Sales on Monday are 40% lower than on Sunday. Is something broken?", "Продажі в понеділок на 40% нижчі, ніж у неділю. Щось зламалося?"),
        [
          L("Yes, 40% is always a failure", "Так, 40% — це завжди збій"),
          L("No, one day never means anything", "Ні, один день ніколи нічого не означає"),
          L("Yes, if the monthly mean is higher than Monday's sales", "Так, якщо середнє за місяць вище за продажі понеділка"),
          L("Compare with last Monday first", "Спершу порівняйте з минулим понеділком"),
        ],
        "d",
        L("Most human activity has a weekly rhythm. `shift(7)` compares the same days of the week", "Більшість людської активності має тижневий ритм. `shift(7)` порівнює однакові дні тижня"),
      ),
    ]),
  ],
};
