Є три таблиці: клієнти, замовлення та позиції замовлень. Поєднайте їх так, щоб нічого не загубити й нічого не порахувати двічі.

- `with_names(orders, customers)`: усі замовлення з ім'ям клієнта; `"unknown"`, якщо такого клієнта немає. Якщо клієнт трапляється у другій таблиці двічі, `merge` має кинути `MergeError`: скористайтеся `validate`;
- `without_orders(customers, orders)`: список імен клієнтів, які нічого не замовляли;
- `total_by_customer(customers, orders)`: словник з імені в суму замовлень, звичайний `int`, із 0 для тих, хто їх не має. Порядок такий самий, як у `customers`;
- `with_item_count(orders, items)`: замовлення з цілим стовпцем `items`. Спершу порахуйте позиції, а потім поєднуйте: кількість рядків не має змінитися.

Перевірки також показують, що станеться з виручкою, якщо просто поєднати замовлення з позиціями.

## Очікуваний результат

```text
   order_id  customer_id  amount     name
0        10            1     100     Anna
1        11            1      50     Anna
2        12            3      70     Olha
3        13            9      30  unknown
no orders: ['Ivan', 'Petro']
totals: {'Anna': 150, 'Ivan': 0, 'Olha': 70, 'Petro': 0}
orders with items: 420 is a wrong revenue
   order_id  customer_id  amount  items
0        10            1     100      3
1        11            1      50      1
2        12            3      70      1
3        13            9      30      0
rows and revenue are safe: True 250
MergeError: Merge keys are not unique in right dataset
```
