Напишіть векторний індекс із точним пошуком. Для десятків тисяч фрагментів його досить навіть справжньому застосунку.

`shorten(vectors, dims)`: перші `dims` чисел кожного вектора, знову завдовжки 1.

`VectorIndex(dims)`:

- `add(ids, vectors, metas)`: зберігайте одиничні вектори (функція `unit` готова). Запис із відомим `id` повністю замінює старий. Вектори іншого розміру — це `ValueError("expected 2 numbers, got 3")`;
- `delete(id)`: `True`, якщо було що видаляти;
- `len(index)`: кількість записів;
- `search(query, k, where, minimum)`: щонайбільше `k` пар `(id, косинус)`, спершу найкращі, а рівні — за `id`. `where` отримує метадані й відповідає, чи можна показувати запис. Фільтруйте **до** вибору найкращих: інакше лишиться менше ніж `k`. Записи з косинусом, меншим за `minimum`, не повертаються.

Обчислюйте оцінки одним множенням, `matrix @ query`: цикл по тисячах векторів був би в сотні разів повільнішим.

Наприкінці перевірки обрізають вектори, у яких найважливіше стоїть на початку. Подивіться, як змінюється частка однакових результатів.

## Очікуваний результат

```text
[('returns', 1.0), ('old-returns', 0.995), ('salaries', 0.707)]
a filter: [('returns', 1.0), ('old-returns', 0.995), ('delivery', 0.0)] []
only similar enough: [('returns', 1.0), ('old-returns', 0.995)]
replaced, and equal scores go by id: [('delivery', 1.0), ('returns', 1.0)] 4
deleted: True False [('delivery', 1.0), ('old-returns', 0.995)] 3
ValueError: expected 2 numbers, got 3
an empty one: []
the same as a full sort: True
128 of 256 numbers: 100% of the same results
 64 of 256 numbers: 99% of the same results
 16 of 256 numbers: 63% of the same results
```
