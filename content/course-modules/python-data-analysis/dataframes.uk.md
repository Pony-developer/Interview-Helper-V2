**pandas** додає до NumPy те, чого потребують справжні дані: стовпці з назвами, різні типи поруч, текст, дати та пропущені значення.

- **Series** — це один стовпець: значення та їхні мітки, **індекс**;
- **DataFrame** — це таблиця: кілька Series зі спільним індексом.

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Anna", "Ivan", "Olha"],
    "age": [31, 45, 28],
    "city": ["Kyiv", "Lviv", None],
})
print(df)
print(df["age"].mean(), df["city"].tolist(), df.shape)
```

```text
   name  age  city
0  Anna   31  Kyiv
1  Ivan   45  Lviv
2  Olha   28   NaN
34.666666666666664 ['Kyiv', 'Lviv', nan] (3, 3)
```

Числа ліворуч — це індекс. Якщо його не задати, рядки нумеруються від 0.

У курсі використано **pandas 3**. Головні відмінності від старішої версії 2, яка ще трапляється в проєктах: текстові стовпці мають власний тип `str` замість `object`, а вибірка ніколи не змінює початкову таблицю.

## Завантаження файлу

`pd.read_csv` багато чого вгадує, і не завжди правильно. Краще задати параметри, ніж потім лагодити таблицю:

```python
import io
import pandas as pd

text = """id;joined;phone;score
7;2026-01-31;0501234567;4,5
8;2026-02-15;0679876543;n/a
"""
guessed = pd.read_csv(io.StringIO(text))
print(guessed.shape, guessed.columns.tolist())

df = pd.read_csv(io.StringIO(text), sep=";", decimal=",", parse_dates=["joined"], dtype={"phone": "str"})
print(df)
print(df.dtypes)
```

```text
(2, 1) ['id;joined;phone;score']
   id     joined       phone  score
0   7 2026-01-31  0501234567    4.5
1   8 2026-02-15  0679876543    NaN
id                 int64
joined    datetime64[us]
phone                str
score            float64
dtype: object
```

- `sep` — роздільник, `decimal` — десятковий знак: у європейських файлах часто `;` та `,`;
- `dtype` фіксує типи. Телефони, поштові індекси й ідентифікатори — це **текст**: як числа вони втрачають нулі на початку;
- `parse_dates` перетворює текст на дати;
- `n/a` розпізнано як пропуск; власні позначки додавайте через `na_values=["-", "unknown"]`;
- `usecols` завантажує лише потрібні стовпці, `nrows` — лише початок величезного файлу, `encoding="cp1251"` рятує зі старими файлами.

(`io.StringIO` удає, що рядок — це файл. Зазвичай ви передаєте шлях: `pd.read_csv("data/users.csv")`.) Є також `read_excel`, `read_json`, `read_parquet` і `read_sql`.

## Перший погляд

Перед будь-яким аналізом познайомтеся з таблицею. Це займає хвилину й заощаджує години:

```python
import io
import pandas as pd

df = pd.read_csv(io.StringIO("""user,age,plan,spent
Anna,31,pro,120.0
Ivan,450,free,0.0
Olha,28,pro,80.5
Petro,,free,0.0
"""))
print(df.head(2))
df.info(memory_usage=False)
print()
print(df.describe().round(1))
print(df["plan"].value_counts())
print(df.isna().sum().to_dict(), "duplicates:", df.duplicated().sum())
```

```text
   user    age  plan  spent
0  Anna   31.0   pro  120.0
1  Ivan  450.0  free    0.0
<class 'pandas.DataFrame'>
RangeIndex: 4 entries, 0 to 3
Data columns (total 4 columns):
 #   Column  Non-Null Count  Dtype  
---  ------  --------------  -----  
 0   user    4 non-null      str    
 1   age     3 non-null      float64
 2   plan    4 non-null      str    
 3   spent   4 non-null      float64
dtypes: float64(2), str(2)
         age  spent
count    3.0    4.0
mean   169.7   50.1
std    242.8   60.1
min     28.0    0.0
25%     29.5    0.0
50%     31.0   40.2
75%    240.5   90.4
max    450.0  120.0
plan
pro     2
free    2
Name: count, dtype: int64
{'user': 0, 'age': 1, 'plan': 0, 'spent': 0} duplicates: 0
```

Що ми знайшли:

- `age` має тип `float64`, а не цілий: через порожнє значення, якого цілі числа NumPy не вміщують;
- найбільший вік — 450: описка;
- половина користувачів на безплатному плані, тож середнє `spent` не описує нікого.

## Звичка

Щоразу, коли завантажуєте нову таблицю, дайте відповідь на п'ять питань:

1. Скільки тут рядків і стовпців, і чи стільки я очікував?
2. Що таке **один рядок**: людина, замовлення, позиція замовлення, день?
3. Чи правильні типи?
4. Де бракує значень і скількох?
5. Чи можливі такі мінімум і максимум?

Друге питання найважливіше. Більшість хибних чисел у звітах походить від хибного уявлення про те, що означає рядок.
