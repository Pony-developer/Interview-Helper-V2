Користувачі магазину надсилають фото розбитих ламп. Підготуйте їх для моделі.

- `kind(data)`: тип за першими байтами. PNG починається з `\x89PNG\r\n\x1a\n`, JPEG — з `\xff\xd8\xff`, GIF — з `GIF87a` або `GIF89a`; у WebP перші чотири байти — `RIFF`, а байти 8–11 — `WEBP` (звукові файли теж починаються з `RIFF`!). Усе інше — `ValueError("this isn't a PNG, JPEG, GIF or WebP picture")`;
- `tokens(width, height)`: скільки квадратів зі стороною `PATCH` покривають зображення;
- `fit(width, height, edge, limit)`: найбільший розмір із тими самими пропорціями, довга сторона якого не перевищує `edge`, а ціна — `limit` токенів. Перебирайте цілі довжини довгої сторони; інша дорівнює `round(side * size / long)`, але не менше 1. Ніколи не збільшуйте зображення;
- `prepare(data, edge, limit)`: поверніть фото через `ImageOps.exif_transpose`, зменште до розміру з `fit` і збережіть **без метаданих**: JPEG лишається JPEG, інші стають PNG. Порожнє нове зображення, у яке вставлено старе, метаданих точно не має;
- `message(images, question)`: повідомлення користувача: підпис `Image 1:`, зображення в base64 з правильним типом і так далі, а наприкінці питання.

Для `(1920, 1080)`, `(1500, 2000)` і `(3840, 2160)` мають вийти ті самі розміри, що й у таблиці з документації Claude.

## Очікуваний результат

```text
['image/png', 'image/jpeg', 'image/gif', 'image/webp']
ValueError: this isn't a PNG, JPEG, GIF or WebP picture
ValueError: this isn't a PNG, JPEG, GIF or WebP picture
ValueError: this isn't a PNG, JPEG, GIF or WebP picture
tokens: 1 2 1296
(1000, 1000) -> (1000, 1000): 1296 -> 1296
(1920, 1080) -> (1456, 819): 2691 -> 1560
(1500, 2000) -> (952, 1270): 3888 -> 1564
(3840, 2160) -> (2576, 1449): 10764 -> 4784
(6000, 20) -> (1568, 5): 215 -> 56
(4000, 3000) -> (635, 476): 15444 -> 391
ready: JPEG (400, 800) | metadata: 0 | turned: (0, 0, 0) (255, 255, 255)
the phone's name is gone: True False
a small one keeps its size: PNG (300, 200)
['text', 'image', 'text', 'image', 'text']
['Image 1:', 'Image 2:', "What's the difference?"]
['image/png', 'image/jpeg'] | base64 is right: b'PNG'
```
