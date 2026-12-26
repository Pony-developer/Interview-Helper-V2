Порожня клітинка — це теж інформація. Перш ніж заповнювати, спитайте, **чому** вона порожня.

| Чому немає значення | Приклад | Що робити |
| --- | --- | --- |
| випадково | датчик втратив зв'язок | відкинути або заповнити |
| залежить від інших стовпців | в одному магазині не питають вік | заповнити за групами |
| залежить від самого значення | люди з високим доходом його не називають | заповнення не прибере зсуву; скажіть про це у звіті |
| його й не може бути | «дата повернення» неповернутого товару | це не пропуск, а відповідь «ні» |

## Знайти їх

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "", "Olha", None], "age": [31, 0, np.nan, 28], "phone": ["050", "n/a", "067", "-"]})
print(df.isna().sum().to_dict())

df = df.replace({"name": {"": None}, "phone": {"n/a": None, "-": None}, "age": {0: np.nan}})
print(df.isna().sum().to_dict())
print(df.isna().mean().round(2).to_dict())
```

```text
{'name': 1, 'age': 1, 'phone': 0}
{'name': 2, 'age': 2, 'phone': 2}
{'name': 0.5, 'age': 0.5, 'phone': 0.5}
```

Спершу pandas побачив два пропуски, а насправді їх шість. Порожні рядки, риски, нулі та 1900-01-01 — це приховані пропуски: шукайте їх через `value_counts()`.

## Відкинути

```python
import pandas as pd

df = pd.DataFrame({"text": ["good", None, "bad", "ok"], "label": [1, 0, None, 1], "age": [None, None, None, 30]})
print(len(df.dropna()), "row remains if we require everything")
print(len(df.dropna(subset=["text", "label"])), "rows remain if we require only what's needed")
print(df.drop(columns=df.columns[df.isna().mean() > 0.5]).columns.tolist())
```

```text
1 row remains if we require everything
2 rows remain if we require only what's needed
['text', 'label']
```

`dropna()` без параметрів майже завжди надто жорстокий. Вимагайте лише ті стовпці, без яких рядок не має сенсу. Рядок із невідомою **цільовою змінною** для навчання не годиться: її не заповнюють.

## Заповнити

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "a", "b", "b"], "score": [10, None, 30, 100, None], "city": ["Kyiv", None, "Lviv", None, "Kyiv"]})
print(df["score"].fillna(df["score"].median()).tolist())
print(df["score"].fillna(df.groupby("team")["score"].transform("median")).tolist())
print(df["city"].fillna("unknown").tolist())

temperature = pd.Series([10.0, None, None, 16.0, None])
print(temperature.ffill().tolist(), temperature.interpolate().tolist())
```

```text
[10.0, 30.0, 30.0, 100.0, 30.0]
[10.0, 20.0, 30.0, 100.0, 100.0]
['Kyiv', 'unknown', 'Lviv', 'unknown', 'Kyiv']
[10.0, 10.0, 10.0, 16.0, 16.0] [10.0, 12.0, 14.0, 16.0, 16.0]
```

- числа: **медіана**, бо викиди її не зсувають, або медіана групи;
- категорії: окреме значення, `"unknown"`;
- часові ряди: попереднє значення (`ffill`) або пряма між сусідами (`interpolate`). Обережно: інтерполяція зазирає в майбутнє, а в прогнозуванні це заборонено.

Після заповнення дані здаються певнішими, ніж є: розкид зменшується. Допомагають дві звички. Додавайте стовпець, що позначає, де значення бракувало, і записуйте, скільки їх заповнено.

## Вчитися лише на навчальних даних

Медіана — це те, чого ви **навчилися з даних**. Якщо порахувати її на всій таблиці, а потім поділити, інформація з тестової частини потрапить у навчання: це **витік даних**.

```python
import pandas as pd

train = pd.DataFrame({"age": [20, 30, None, 40]})
test = pd.DataFrame({"age": [None, 80]})

median = train["age"].median()                    # learned on train
print(train["age"].fillna(median).tolist(), test["age"].fillna(median).tolist())
```

```text
[20.0, 30.0, 30.0, 40.0] [30.0, 80.0]
```

Те саме стосується середніх, масштабів, списків категорій і всього, що обчислюється з даних. У наступному курсі scikit-learn робитиме це через `fit` і `transform`; такий клас ви напишете самі в практиці.

## Цілі числа з пропусками

У pandas тип `Int64`, з великої літери, вміщує цілі числа разом із пропусками: `df["age"].astype("Int64")`. Пропуск показано як `<NA>`. Це корисно для ідентифікаторів і лічильників, які інакше перетворилися б на 31.0.
