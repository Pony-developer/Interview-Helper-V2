Users of the shop send photos of broken lamps. Prepare them for a model.

- `kind(data)`: the media type by the first bytes. PNG begins with `\x89PNG\r\n\x1a\n`, JPEG with `\xff\xd8\xff`, GIF with `GIF87a` or `GIF89a`; in WebP the first four bytes are `RIFF`, and bytes 8–11 are `WEBP` (sound files begin with `RIFF` as well!). Anything else is `ValueError("this isn't a PNG, JPEG, GIF or WebP picture")`;
- `tokens(width, height)`: how many squares with a side of `PATCH` cover the picture;
- `fit(width, height, edge, limit)`: the largest size with the same proportions whose long side is at most `edge` and whose price is at most `limit` tokens. Go through the whole lengths of the long side; the other one is `round(side * size / long)`, but at least 1. Never enlarge a picture;
- `prepare(data, edge, limit)`: turn the photo with `ImageOps.exif_transpose`, shrink it to the size from `fit` and save it **without metadata**: JPEG stays JPEG, the others become PNG. An empty new picture with the old one pasted into it certainly has no metadata;
- `message(images, question)`: a message of the user: the label `Image 1:`, the picture in base64 with the right type, and so on, and the question at the end.

For `(1920, 1080)`, `(1500, 2000)` and `(3840, 2160)` you should get the same sizes as in the table of the documentation of Claude.

## Expected output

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
