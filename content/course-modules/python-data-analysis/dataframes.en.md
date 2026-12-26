**pandas** adds to NumPy what real data needs: named columns, different types side by side, text, dates and missing values.

- a **Series** is one column: values and their labels, the **index**;
- a **DataFrame** is a table: several Series with a common index.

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

The numbers on the left are the index. If you don't set it, rows are numbered from 0.

This course uses **pandas 3**. Its main differences from the older version 2, which you'll still meet in projects: text columns have their own type `str` instead of `object`, and a selection never changes the original table.

## Loading a file

`pd.read_csv` guesses a lot, and not always right. Look at the parameters it takes instead of repairing the table later:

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

- `sep` is the delimiter, and `decimal` the decimal sign: European files often have `;` and `,`;
- `dtype` fixes types. Phones, postal codes and identifiers are **text**: as numbers they lose leading zeros;
- `parse_dates` turns text into dates;
- `n/a` was understood as a missing value; add your own marks with `na_values=["-", "unknown"]`;
- `usecols` loads only the columns you need, `nrows` only the beginning of a huge file, `encoding="cp1251"` helps with old files.

(`io.StringIO` pretends that a string is a file. Usually you give a path: `pd.read_csv("data/users.csv")`.) There are also `read_excel`, `read_json`, `read_parquet` and `read_sql`.

## The first look

Before any analysis get acquainted with the table. It takes a minute and saves hours:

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

What we've found:

- `age` is `float64`, not integer: because of the empty value, which NumPy's integers can't hold;
- the maximum age is 450: a typo;
- half of the users have a free plan, so the mean of `spent` describes nobody.

## A habit

Each time you load a new table, answer five questions:

1. How many rows and columns are there, and is that as many as I expected?
2. What is **one row**: a person, an order, a line of an order, a day?
3. Are the types right?
4. Where are values missing, and how many?
5. Do the minimum and the maximum look possible?

The second question is the most important. Most wrong numbers in reports come from a wrong idea of what a row means.
