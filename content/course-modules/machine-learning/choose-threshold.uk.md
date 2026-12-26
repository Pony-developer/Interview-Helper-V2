Модель дає ймовірність шахрайства. Вирішіть, від якої ймовірності платіж варто перевіряти, якщо пропущене шахрайство коштує 100, а зайва перевірка 5.

Усюди платіж вважають підозрілим, якщо `p >= threshold`. Пробуйте пороги 0,01, 0,02, …, 0,99.

- `cost(y, p, threshold, miss, alarm)`: загальна ціна помилок, `int`: `miss` за кожне пропущене шахрайство, `alarm` за кожну хибну тривогу;
- `best_threshold(y, p, miss, alarm)`: найдешевший поріг; найменший, якщо таких кілька;
- `recall_precision(y, p, threshold)`: пара `(recall, precision)`, округлена до 2 знаків;
- `threshold_for_recall(y, p, need)`: найбільший поріг, за якого recall ще не менший за `need`. Порівнюйте точний recall, а не округлений.

Поріг обирають на валідаційних даних і застосовують до тесту. Знайдений близький до теоретичного `alarm / (alarm + miss)`, бо ймовірності в цих даних майже чесні.

## Очікуваний результат

```text
105
threshold: 0.03 | cost on the test: 12450 instead of 33860
equal costs: 0.53
in theory: 0.048 0.5
recall of at least 0.6: threshold 0.28, on the validation (0.61, 0.51), on the test (0.59, 0.5)
recall of at least 0.9: threshold 0.05, on the validation (0.91, 0.23), on the test (0.93, 0.24)
```
