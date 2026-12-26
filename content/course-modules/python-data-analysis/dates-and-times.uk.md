Дата здається простою, доки не треба дізнатися, «скільки робочих годин минуло» або «скільки користувачів прийшло 29 березня». Текст на це не відповість, тож перший крок завжди — перетворити його на тип `datetime`.

```python
import pandas as pd

df = pd.DataFrame({"when": ["2026-03-05 08:15", "2026-03-07 21:40", "2026-04-01 13:00"]})
df["when"] = pd.to_datetime(df["when"])
print(df.dtypes.astype(str).to_dict())
print(df.assign(date=df["when"].dt.date, month=df["when"].dt.month, hour=df["when"].dt.hour, day=df["when"].dt.day_name()))
print(df[df["when"] >= "2026-03-07"].shape, (df["when"].dt.dayofweek >= 5).tolist())
```

```text
{'when': 'datetime64[us]'}
                 when        date  month  hour        day
0 2026-03-05 08:15:00  2026-03-05      3     8   Thursday
1 2026-03-07 21:40:00  2026-03-07      3    21   Saturday
2 2026-04-01 13:00:00  2026-04-01      4    13  Wednesday
(2, 1) [False, True, False]
```

- `.dt` дає частини: `year`, `month`, `day`, `hour`, `dayofweek` (понеділок — 0), `day_name()`, `quarter`;
- дати можна порівнювати зі звичайними рядками у формі `2026-03-07`;
- якщо в джерелі інша форма, укажіть її: `format="%d/%m/%Y %H:%M"`. Час Unix читають із `unit="s"`.

## Різниця — це тривалість

```python
import pandas as pd

start = pd.to_datetime(pd.Series(["2026-02-27 10:00", "2026-03-01 09:30"]))
end = pd.to_datetime(pd.Series(["2026-03-02 16:00", "2026-03-01 09:45"]))
took = end - start
print(took.tolist())
print((took / pd.Timedelta(hours=1)).tolist(), took.dt.total_seconds().tolist())
print(start.iloc[0] + pd.Timedelta(days=30), "|", start.iloc[0] + pd.DateOffset(months=1))
```

```text
[Timedelta('3 days 06:00:00'), Timedelta('0 days 00:15:00')]
[78.0, 0.25] [280800.0, 900.0]
2026-03-29 10:00:00 | 2026-03-27 10:00:00
```

Поділіть тривалість на `pd.Timedelta(hours=1)` і отримаєте години числом. Не беріть для цього `.dt.seconds`: він відкидає цілі дні.

Місяць — це не 30 днів: `DateOffset(months=1)` зберігає число місяця.

## Часові пояси

«22:30» нічого не означає, доки не відомо де. Час без поясу називають **наївним** (naive), із поясом — **обізнаним** (aware).

```python
import pandas as pd

utc = pd.to_datetime(pd.Series(["2026-03-28T22:30:00Z", "2026-03-29T22:30:00Z"]))
kyiv = utc.dt.tz_convert("Europe/Kyiv")
print(utc.dt.date.tolist())
print(kyiv.tolist())
print("days of the week in Kyiv:", kyiv.dt.day_name().tolist())

naive = pd.Series(pd.to_datetime(["2026-07-01 12:00"]))
print(naive.dt.tz_localize("Europe/Kyiv").dt.tz_convert("UTC").tolist())
```

```text
[datetime.date(2026, 3, 28), datetime.date(2026, 3, 29)]
[Timestamp('2026-03-29 00:30:00+0200', tz='Europe/Kyiv'), Timestamp('2026-03-30 01:30:00+0300', tz='Europe/Kyiv')]
days of the week in Kyiv: ['Sunday', 'Monday']
[Timestamp('2026-07-01 09:00:00+0000', tz='UTC')]
```

Погляньте: 22:30 за UTC у суботу — це вже неділя в Києві. А між цими двома моментами годинники перевели на літній час, тож зсув змінився з 2 годин на 3. Якщо рахувати «користувачів за день» за UTC, частина вечірніх потрапить не в той день.

- `tz_localize` **каже**, якому поясу належать цифри на годиннику;
- `tz_convert` **показує** той самий момент в іншому поясі.

Правило: зберігайте й рахуйте в **UTC**; у місцевий час переводьте лише наприкінці, для людей і для питань про години та дні тижня.

## Пастки

```python
import pandas as pd

print(pd.to_datetime("03/04/2026"), "|", pd.to_datetime("03/04/2026", dayfirst=True))
mixed = pd.Series(["2026-01-05", "05.01.2026"])
try:
    pd.to_datetime(mixed)
except ValueError as error:
    print("ValueError:", str(error).split(". You")[0])
print(pd.Series(pd.to_datetime(["2026-01-05", None])).isna().tolist())
```

```text
2026-03-04 00:00:00 | 2026-04-03 00:00:00
ValueError: time data "05.01.2026" doesn't match format "%Y-%m-%d"
[False, True]
```

- `03/04` — це 4 березня для американців і 3 квітня для європейців. pandas не питає, а бере американський варіант;
- відсутня дата — це `NaT`, «not a time»; її знаходить `isna()`;
- дати на кшталт 1970-01-01 чи 2099-12-31 — зазвичай позначки «невідомо» або «ніколи».
