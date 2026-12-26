У магазину тисячі фрагментів, і щоночі кілька з них змінюються. Напишіть ембедер, який не платить двічі за те саме.

`embed(texts, input_type)` повертає матрицю: рядок `i` — вектор тексту `i`, завдовжки 1, типу `float32`.

- Спершу перевірте всі тексти. Якщо якийсь порожній або має лише пробіли — `ValueError("text 1 is empty")`; якщо довший за `max_tokens` — `ValueError("text 0 is too long: 11 tokens")`.
- Те, що є в `cache`, не запитується. Повторені в одному виклику тексти надсилаються раз.
- Ключ кешу має розрізняти модель, `input_type` і текст: це хеш усіх трьох.
- Решта надсилається пакетами в порядку появи текстів: пакет наповнюється, доки в ньому щонайбільше `max_items` текстів і разом щонайбільше `max_tokens` токенів.
- `api(texts, model=…, input_type=…)` повертає список словників з `index` та `embedding`, і **не обов'язково по порядку**.
- Зберігайте кожен пакет у кеші одразу. Якщо наступний зазнає невдачі, готова робота не пропаде, а повторний виклик продовжить звідти. Помилку випустіть назовні.

## Очікуваний результат

```text
(8, 3) float32 | requests: [2, 3, 2] | saved: 7
every vector has the length 1: True | the same text, the same vector: True
only the new one was sent: [2, 3, 2, 1] | the order is kept: True
a query is another vector: [2, 3, 2, 1, 1] [0.6, 0.8, 0.03] [0.6, 0.8, 0.0]
another model doesn't take old vectors: [2, 3, 2, 1, 1, 1]
ConnectionError: try later | not lost: 3
(5, 3) [3, 2]
ValueError: text 1 is empty
ValueError: text 0 is too long: 11 tokens
nothing to do: 0 [3, 2]
```
