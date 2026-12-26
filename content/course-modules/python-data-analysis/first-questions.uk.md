Експорт із бухгалтерської програми: крапки з комою, десяткові коми, поштові індекси з нулями на початку. Завантажте його як слід і дайте відповіді на перші питання.

- `load(text)`: передайте `read_csv` потрібні параметри: `sep`, `decimal`, `parse_dates` для `date` і `dtype` для `zip`;
- `missing(df, column)`: скількох значень бракує;
- `revenue(df)`: сума `amount`;
- `best_customer(df)`: ім'я з найбільшою сумою замовлень. `df.groupby("customer")["amount"].sum()` дає суми за іменами, а `idxmax()` — мітку найбільшого значення;
- `orders_in_month(df, month)`: частини дати доступні через `.dt`, наприклад `.dt.month`;
- `city_counts(df)`: словник із кількістю замовлень за містами, за абеткою. Відсутнє місто рахуйте як `"unknown"`.

Повертайте звичайні `int` та `float`, а не числа NumPy.

## Очікуваний результат

```text
{'order_id': 'int64', 'date': 'datetime64[us]', 'customer': 'str', 'city': 'str', 'zip': 'str', 'amount': 'float64'}
codes keep their zeros: ['01001', '79000', '01001', '03150', '79000']
missing cities: 1
revenue: 606.5
best customer: Olha
orders in March: 3
cities: {'Kyiv': 2, 'Lviv': 2, 'unknown': 1}
```
