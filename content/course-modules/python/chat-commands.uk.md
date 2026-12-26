Чат розуміє команди, що починаються з `/`. Напишіть `handle(line)`, яка повертає відповідь на один рядок. Рядок уже розбито на слова, тож зіставляйте зі зразками список слів:

- порожній рядок → `Say something`;
- `/model NAME` → `Model: NAME`;
- `/temperature N` → `Temperature: N` (як float), якщо N від 0 до 2, інакше `Temperature must be between 0 and 2`;
- `/add N...` → `Sum:` і сума будь-якої кількості цілих чисел;
- усе інше, що починається з `/` → `Unknown or incomplete command:` і команда;
- будь-який інший текст → `Message of N words`.

Гілки перевіряються згори вниз, тож конкретніші ставте першими.

## Очікуваний результат

```text
'/help' -> Commands: /help, /model NAME, /temperature N, /add N...
'/model tiny-7b' -> Model: tiny-7b
'/model' -> Unknown or incomplete command: /model
'/temperature 0.7' -> Temperature: 0.7
'/temperature 9' -> Temperature must be between 0 and 2
'/add 2 3 5' -> Sum: 10
'/dance now' -> Unknown or incomplete command: /dance
'' -> Say something
'What is a token?' -> Message of 4 words
```
