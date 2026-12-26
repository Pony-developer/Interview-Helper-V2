Тисячу запусків на день очима не прочитаєш. Напишіть програму, яка знаходить підозрілі й каже, на що дивитися.

Траса — це список подій одного запуску, по порядку:

- `{"kind": "task", "text": …}`: завжди перша;
- `{"kind": "model", "tokens_in": …, "tokens_out": …, "seconds": …}`: запит до моделі;
- `{"kind": "tool", "name": …, "args": {…}, "result": …, "error": False, "seconds": …}`;
- `{"kind": "answer", "text": …}`: остання, якщо запуск дійшов до відповіді.

`totals(trace)` повертає словник: `model` і `tool` — скільки їх було, `errors` — скільки викликів не вдалося, `tokens` — усі токени (вхідні й вихідні разом), `seconds` з точністю до 0,1, а `slowest` — назва інструмента, на який пішло найбільше часу **загалом** (або `None`; за рівних — перша за абеткою).

`diagnose(trace)` повертає список знахідок `(step, text)`. Крок — це індекс події в трасі. Шукайте:

1. **немає відповіді**: остання подія — не `answer`. Крок — останній індекс, текст — `no answer`;
2. **коло**: ті самі назва, аргументи й результат утретє: `circle: read x3`. Повідомляйте раз на кожен такий виклик, на третьому разі;
3. **величезний результат**: результат, довший за `HUGE` символів: `huge result: read, 5000 characters`;
4. **проігнорована помилка**: останній виклик перед відповіддю не вдався: `answered right after an error: pay`;
5. **число без опори**: число у відповіді, якого немає ні в завданні, ні в жодному **вдалому** результаті: `unsupported number: 9500`. Про кожне число повідомляйте раз, у порядку відповіді. Числа шукає `numbers`.

Знахідки відсортовані за кроком, а в межах кроку — у порядку цього списку.

`first_seen(trace, text)` повертає індекс першої події, у якій трапляється текст (у завданні, результаті, відповіді або в аргументах як JSON з `ensure_ascii=False`), або `None`: так шукають, звідки взявся хибний факт.

## Очікуваний результат

```text
--- healthy
   {'model': 2, 'tool': 1, 'errors': 0, 'tokens': 2300, 'seconds': 3.2, 'slowest': 'free_halls'}
--- a circle
   {'model': 5, 'tool': 4, 'errors': 4, 'tokens': 5650, 'seconds': 8.3, 'slowest': 'read'}
   6: circle: read x3
   10: answered right after an error: read
--- invented
   {'model': 2, 'tool': 2, 'errors': 1, 'tokens': 2200, 'seconds': 12.7, 'slowest': 'price'}
   5: answered right after an error: price
   5: unsupported number: 9500
   5: unsupported number: 12.5
--- a huge file
   {'model': 2, 'tool': 3, 'errors': 0, 'tokens': 4100, 'seconds': 3.6, 'slowest': 'read'}
   2: huge result: read, 5000 characters
   5: no answer
--- where from
3 2 2 0 5 None
not reached: [(1, 'no answer')] None
```
