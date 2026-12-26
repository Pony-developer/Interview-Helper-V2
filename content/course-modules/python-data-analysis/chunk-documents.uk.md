Підготуйте документи до пошуку: поділіть їх за заголовками, поріжте довгі розділи на фрагменти з перекриттям і дайте кожному сталий ідентифікатор.

- `split_sections(text)`: список пар `(title, body)`. Розділ починається з рядка `# Title`. Непорожні рядки тіла з'єднайте пробілом. Текст до першого заголовка можна пропустити;
- `windows(words, size, overlap)`: списки щонайбільше по `size` слів, де кожен наступний починається з останніх `overlap` слів попереднього. Зупиніться, коли слова скінчилися: фрагмент, що лише повторює кінець попереднього, не потрібен. Порожній список дає порожній список. Якщо `overlap >= size`, киньте `ValueError("overlap must be smaller than size")`;
- `chunk_documents(documents, size, overlap)`: таблиця з рядком на кожен фрагмент і стовпцями `id`, `source`, `title`, `part` (від 0 у кожному розділі), `words` (скільки слів тіла), `text`. Текст має вигляд `"Title: слова фрагмента"`, а id — перші 12 символів SHA-256 від `"source|title|text"`.

Остання перевірка змінює в документі одне слово: новий вектор потрібен лише одному фрагменту.

## Очікуваний результат

```text
('Refunds', 'Money is returned within five days. The receipt is required.')
('Delivery', 'We deliver on weekdays from nine to six. A courier calls an hour before the visit. Large goods are delivered on Saturday only.')
[['a', 'b', 'c', 'd'], ['d', 'e', 'f', 'g']]
[['a', 'b', 'c']] []
ValueError: overlap must be smaller than size
   source     title  part  words
0  faq.md   Refunds     0     10
1  faq.md  Delivery     0     10
2  faq.md  Delivery     1     10
3  faq.md  Delivery     2      7
Delivery: We deliver on weekdays from nine to six. A courier
Delivery: A courier calls an hour before the visit. Large goods
ids are unique and stable: True True
only the changed chunk has a new id: [True, False, False, False]
```
