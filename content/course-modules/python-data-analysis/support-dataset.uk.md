Компанія хоче ШІ-асистента, який відповідатиме клієнтам. З архіву підтримки зробіть набір даних для навчання й тестування: лише добрі відповіді, без персональних даних і копій, із чесним поділом.

- `clean_question(texts)`: замініть теги HTML пробілом, перетворіть послідовності пробільних символів на один пробіл, приберіть пробіли по краях, замініть адреси пошти на `[EMAIL]`;
- `last_answers(answers)`: один рядок на звернення, відповідь із найпізнішим `answered`;
- `choose_split(customers)`: для кожного клієнта `"test"`, якщо `int(sha256(name).hexdigest(), 16) % 10 < 3`, інакше `"train"`. Так усі звернення одного клієнта потрапляють в одну частину, а нові дані не переміщують старих клієнтів;
- `build_dataset(tickets, answers)`: таблиця та звіт. Ідіть у такому порядку й після кожного кроку записуйте у звіт кількість рядків під указаним ключем:
  1. `"tickets"`: усі звернення;
  2. `"answered"`: лише ті, що мають відповідь; з'єднання перевірте через `validate`;
  3. `"rated 4 or 5"`: лише з оцінкою 4 або вище;
  4. `"long enough"`: лише якщо очищене питання має щонайменше 10 символів;
  5. `"unique"`: без повторених питань, незалежно від регістру; лишається найменший `ticket_id`.

  Таблиця має стовпці `ticket_id`, `customer`, `question`, `answer`, `split`, відсортована за `ticket_id`, рядки пронумеровано від 0;
- `to_jsonl(data)`: по одному рядку на запис, у форматі, у якому чимало сервісів приймають розмови. Літери лишаються читабельними (`ensure_ascii=False`), і кожен рядок закінчується `\n`.

Не змінюйте передані таблиці. Результат не має залежати від порядку рядків у джерелі.

## Очікуваний результат

```text
   ticket_id customer                        question                            answer  split
0          1     anna              Where is my order?     Follow the link in the letter  train
1          2     anna       How do I return the lamp?  Within 14 days, with the receipt  train
2          4     olha  My email is [EMAIL], change it                              Done   test
3          7     maks       Do you deliver on Sunday?              No, only on weekdays   test
{'tickets': 9, 'answered': 8, 'rated 4 or 5': 6, 'long enough': 5, 'unique': 4}
no customer in both parts: True
the order of the source doesn't matter: True
{"messages": [{"role": "user", "content": "My email is [EMAIL], change it"}, {"role": "assistant", "content": "Done"}]}
{"messages": [{"role": "user", "content": "Do you deliver on Sunday?"}, {"role": "assistant", "content": "No, only on weekdays"}]}
records: ['user'] <p>
```
