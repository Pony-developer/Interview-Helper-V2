import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const IMAGE_HEAD = py`import base64
import io
from math import ceil
from PIL import Image, ImageOps

PATCH = 28
`;

const IMAGE_CHECKS = py`
print([kind(data) for data in (b"\x89PNG\r\n\x1a\n...", b"\xff\xd8\xff\xe0...", b"GIF89a...", b"RIFF\x10\x00\x00\x00WEBPVP8 ")])
for data in (b"%PDF-1.7", b"RIFF\x10\x00\x00\x00WAVEfmt ", b""):
    try:
        print(kind(data))
    except ValueError as error:
        print("ValueError:", error)

print("tokens:", tokens(28, 28), tokens(29, 28), tokens(1000, 1000))
for size, edge, limit in [((1000, 1000), 1568, 1568), ((1920, 1080), 1568, 1568), ((1500, 2000), 1568, 1568), ((3840, 2160), 2576, 4784), ((6000, 20), 1568, 1568), ((4000, 3000), 1568, 400)]:
    small = fit(*size, edge, limit)
    print(f"{size} -> {small}: {tokens(*size)} -> {tokens(*small)}")

def photo(width, height, form, orientation=None):
    """A picture whose left half is black; a phone writes the orientation into the metadata."""
    image = Image.new("RGB", (width, height), "white")
    image.paste("black", (0, 0, width // 2, height))
    exif = Image.Exif()
    if orientation:
        exif[0x0112] = orientation
        exif[0x010F] = "Secret Phone Inc."
    buffer = io.BytesIO()
    image.save(buffer, form, exif=exif)
    return buffer.getvalue()

original = photo(2000, 1000, "JPEG", orientation=6)
ready = prepare(original, 800, 1568)
image = Image.open(io.BytesIO(ready))
print("ready:", image.format, image.size, "| metadata:", len(image.getexif()), "| turned:", image.getpixel((200, 50)), image.getpixel((200, 750)))
print("the phone's name is gone:", b"Secret" in original, b"Secret" in ready)
image = Image.open(io.BytesIO(prepare(photo(300, 200, "PNG"), 800, 1568)))
print("a small one keeps its size:", image.format, image.size)

content = message([photo(300, 200, "PNG"), original], "What's the difference?")["content"]
print([block["type"] for block in content])
print([block["text"] for block in content if block["type"] == "text"])
print([block["source"]["media_type"] for block in content if block["type"] == "image"], "| base64 is right:", base64.b64decode(content[1]["source"]["data"])[1:4])
`;

const AUDIO_HEAD = py`from collections import Counter
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Segment:
    start: float
    end: float
    speaker: str
    text: str
`;

const AUDIO_CHECKS = py`
print(cut(100, 60, 10), cut(60, 60, 10), cut(130, 60, 10))
print([clock(s) for s in (0, 59.9, 3725)])

S = Segment
first = [S(0, 6, "1", "Hello, this is Lampa."), S(7, 15, "2", "Hello. My lamp is broken."), S(16, 40, "1", "What's the number of the order?"),
         S(41, 51, "2", "One zero four two."), S(52, 57, "1", "One moment, please."), S(58, 60, "2", "Tha")]
# The second piece starts at 50. Its service has numbered the voices anew, and the first words are cut off.
second = [S(0, 1, "1", "two."), S(2, 7, "2", "One moment, please."), S(8, 10, "1", "Thank you."), S(11, 30, "2", "A new one will be sent today."), S(31, 45, "3", "Olha, dinner is ready!")]
merged = merge([(0, first), (50, second)], overlap=10)
for s in merged:
    print(f"{s.start:g}-{s.end:g} {s.speaker}: {s.text}")

print("---")
print(transcript(merged))
print("---")
print(transcript([S(0, 2, "A", "Yes."), S(2, 4, "A", "Of course."), S(4, 6, "B", "Fine."), S(3700, 3701, "A", "Bye.")]))
print("one piece:", len(merge([(0, first)], 10)), "| the pieces are untouched:", second[0].speaker, second[0].start)
`;

export const mediaModule: ModuleDef = {
  slug: "images-audio-documents",
  title: L("Images, documents and audio", "Зображення, документи й аудіо"),
  slides: [
    lecture("images", L("Images as input", "Зображення на вході")),
    pyPractice({
      slug: "prepare-images",
      title: L("Practice: Preparing images", "Практика: Підготувати зображення"),
      starter: py`${IMAGE_HEAD}
def kind(data):
    """The media type by the first bytes: image/png, image/jpeg, image/gif or image/webp."""
    # TODO
    return "image/png"

def tokens(width, height):
    # TODO
    return 0

def fit(width, height, edge, limit):
    """The largest size of the same proportions whose long side is at most edge and whose price is at most limit tokens."""
    # TODO
    return width, height

def prepare(data, edge, limit):
    """Turn, shrink and save again without metadata. Returns bytes."""
    # TODO
    return data

def message(images, question):
    """A message with the pictures (bytes), each after its label, and the question at the end."""
    # TODO
    image = {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": ""}}
    return {"role": "user", "content": [image, image]}

# ---- Checks: don't change the code below ----${IMAGE_CHECKS}`,
      solution: py`${IMAGE_HEAD}
def kind(data):
    """The media type by the first bytes: image/png, image/jpeg, image/gif or image/webp."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    raise ValueError("this isn't a PNG, JPEG, GIF or WebP picture")

def tokens(width, height):
    return ceil(width / PATCH) * ceil(height / PATCH)

def fit(width, height, edge, limit):
    """The largest size of the same proportions whose long side is at most edge and whose price is at most limit tokens."""
    long = max(width, height)
    size = min(long, edge)
    while True:
        small = tuple(max(1, round(side * size / long)) for side in (width, height))
        if tokens(*small) <= limit:
            return small
        size -= 1

def prepare(data, edge, limit):
    """Turn, shrink and save again without metadata. Returns bytes."""
    form = "JPEG" if kind(data) == "image/jpeg" else "PNG"
    image = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
    size = fit(*image.size, edge, limit)
    if size != image.size:
        image = image.resize(size)
    clean = Image.new(image.mode, image.size)
    clean.paste(image)
    buffer = io.BytesIO()
    clean.save(buffer, form)
    return buffer.getvalue()

def message(images, question):
    """A message with the pictures (bytes), each after its label, and the question at the end."""
    content = []
    for number, data in enumerate(images, 1):
        content.append({"type": "text", "text": f"Image {number}:"})
        content.append({"type": "image", "source": {"type": "base64", "media_type": kind(data), "data": base64.b64encode(data).decode()}})
    return {"role": "user", "content": [*content, {"type": "text", "text": question}]}

# ---- Checks: don't change the code below ----${IMAGE_CHECKS}`,
      expectedOutput: "['image/png', 'image/jpeg', 'image/gif', 'image/webp']\nValueError: this isn't a PNG, JPEG, GIF or WebP picture\nValueError: this isn't a PNG, JPEG, GIF or WebP picture\nValueError: this isn't a PNG, JPEG, GIF or WebP picture\ntokens: 1 2 1296\n(1000, 1000) -> (1000, 1000): 1296 -> 1296\n(1920, 1080) -> (1456, 819): 2691 -> 1560\n(1500, 2000) -> (952, 1270): 3888 -> 1564\n(3840, 2160) -> (2576, 1449): 10764 -> 4784\n(6000, 20) -> (1568, 5): 215 -> 56\n(4000, 3000) -> (635, 476): 15444 -> 391\nready: JPEG (400, 800) | metadata: 0 | turned: (0, 0, 0) (255, 255, 255)\nthe phone's name is gone: True False\na small one keeps its size: PNG (300, 200)\n['text', 'image', 'text', 'image', 'text']\n['Image 1:', 'Image 2:', \"What's the difference?\"]\n['image/png', 'image/jpeg'] | base64 is right: b'PNG'\n",
    }),
    lecture("documents-and-audio", L("Documents and audio", "Документи й аудіо")),
    pyPractice({
      slug: "merge-transcripts",
      title: L("Practice: A transcript from pieces", "Практика: Розшифровка з частин"),
      starter: py`${AUDIO_HEAD}
def cut(duration, size, overlap):
    """The pieces (start, end) of a recording: each at most size seconds, neighbours share overlap seconds."""
    # TODO
    return [(0, duration)]

def merge(pieces, overlap):
    """[(the start of a piece, its segments), ...] -> the segments of the whole recording with common names of speakers."""
    # TODO
    return pieces[0][1]

def clock(seconds):
    """3725 -> 01:02:05"""
    # TODO
    return ""

def transcript(segments):
    """Lines such as [00:00:05] A: text; what one speaker says in a row is one line."""
    # TODO
    return ""

# ---- Checks: don't change the code below ----${AUDIO_CHECKS}`,
      solution: py`${AUDIO_HEAD}
def cut(duration, size, overlap):
    """The pieces (start, end) of a recording: each at most size seconds, neighbours share overlap seconds."""
    pieces, start = [], 0
    while True:
        end = min(start + size, duration)
        pieces.append((start, end))
        if end == duration:
            return pieces
        start = end - overlap

def merge(pieces, overlap):
    """[(the start of a piece, its segments), ...] -> the segments of the whole recording with common names of speakers."""
    result, used = [], 0
    for start, segments in pieces:
        moved = [replace(s, start=s.start + start, end=s.end + start) for s in segments]
        votes = {}
        for new in moved:
            for old in result:
                common = min(new.end, old.end) - max(new.start, old.start)
                if common > 0:
                    votes.setdefault(new.speaker, Counter())[old.speaker] += common
        names = {speaker: counter.most_common(1)[0][0] for speaker, counter in votes.items()}
        for s in moved:
            if s.speaker not in names:
                names[s.speaker] = chr(ord("A") + used)
                used += 1
        moved = [replace(s, speaker=names[s.speaker]) for s in moved]
        if result:
            border = start + overlap / 2
            result = [s for s in result if (s.start + s.end) / 2 < border]
            moved = [s for s in moved if (s.start + s.end) / 2 >= border]
        result += moved
    return result

def clock(seconds):
    """3725 -> 01:02:05"""
    seconds = int(seconds)
    return f"{seconds // 3600:02}:{seconds // 60 % 60:02}:{seconds % 60:02}"

def transcript(segments):
    """Lines such as [00:00:05] A: text; what one speaker says in a row is one line."""
    lines, last = [], None
    for s in segments:
        if s.speaker == last:
            lines[-1] += " " + s.text
        else:
            lines.append(f"[{clock(s.start)}] {s.speaker}: {s.text}")
        last = s.speaker
    return "\n".join(lines)

# ---- Checks: don't change the code below ----${AUDIO_CHECKS}`,
      expectedOutput: "[(0, 60), (50, 100)] [(0, 60)] [(0, 60), (50, 110), (100, 130)]\n['00:00:00', '00:00:59', '01:02:05']\n0-6 A: Hello, this is Lampa.\n7-15 B: Hello. My lamp is broken.\n16-40 A: What's the number of the order?\n41-51 B: One zero four two.\n52-57 A: One moment, please.\n58-60 B: Thank you.\n61-80 A: A new one will be sent today.\n81-95 C: Olha, dinner is ready!\n---\n[00:00:00] A: Hello, this is Lampa.\n[00:00:07] B: Hello. My lamp is broken.\n[00:00:16] A: What's the number of the order?\n[00:00:41] B: One zero four two.\n[00:00:52] A: One moment, please.\n[00:00:58] B: Thank you.\n[00:01:01] A: A new one will be sent today.\n[00:01:21] C: Olha, dinner is ready!\n---\n[00:00:00] A: Yes. Of course.\n[00:00:04] B: Fine.\n[01:01:40] A: Bye.\none piece: 6 | the pieces are untouched: 1 0\n",
    }),
    quiz("media-quiz", L("Quiz: Images, documents and audio", "Квіз: Зображення, документи й аудіо"), [
      q(
        "media-image-price",
        L("What does the price of an image in a request depend on?", "Від чого залежить ціна зображення в запиті?"),
        [
          L("On the size of the file in megabytes", "Від розміру файлу в мегабайтах"),
          L("On its width and height in pixels", "Від ширини й висоти в пікселях"),
          L("On the number of objects shown in it", "Від кількості зображених предметів"),
          L("On the format: PNG is dearer than JPEG", "Від формату: PNG дорожчий за JPEG"),
        ],
        "b",
        L("A picture is cut into squares, and each square becomes a token. Compression makes the file smaller, but the number of squares stays the same.", "Зображення ділять на квадрати, і кожен стає токеном. Стиснення зменшує файл, але квадратів лишається стільки ж."),
      ),
      q(
        "media-small-text",
        L("On a photo of a receipt 4000 pixels high the model misreads the small print. What should be tried first?", "На фото чека заввишки 4000 пікселів модель неправильно читає дрібний текст. Що спробувати найперше?"),
        [
          L("Add “read very carefully” to the prompt", "Додати до промпта «читай дуже уважно»"),
          L("Save the photo in a format without compression", "Зберегти фото у форматі без стиснення"),
          L("Enlarge the whole photo to 8000 pixels", "Збільшити все фото до 8000 пікселів"),
          L("Cut it into parts and send them at full size", "Розрізати його на частини й надіслати в повному розмірі"),
        ],
        "d",
        L("A large picture is shrunk before the model sees it, and small letters become a blur. Parts of the picture keep their details.", "Велике зображення зменшують, перш ніж його побачить модель, і дрібні літери розпливаються. Частини зображення зберігають деталі."),
      ),
      q(
        "media-exif",
        L("Why is it worth saving a user's photo again before sending it? Choose all that apply.", "Навіщо зберігати фото користувача заново, перш ніж надсилати? Виберіть усі правильні варіанти."),
        [
          L("To remove the place where it was taken from the metadata", "Щоб прибрати з метаданих місце зйомки"),
          L("To turn it as the phone would show it", "Щоб повернути його так, як показав би телефон"),
          L("To make the model consider it more reliable", "Щоб модель вважала його надійнішим"),
          L("To hide from the provider what is in the picture", "Щоб приховати від провайдера, що на зображенні"),
        ],
        ["a", "b"],
        L("Phones often store a picture lying on its side with the note “turn it”, and the model doesn't see this note. And coordinates in the metadata are personal data.", "Телефони часто зберігають зображення на боці з приміткою «повернути», а модель цієї примітки не бачить. А координати в метаданих — це персональні дані."),
      ),
      q(
        "media-pdf-kinds",
        L("From a PDF the program extracted 0 characters, although a person sees a page of text. What is it?", "Із PDF програма витягла 0 символів, хоча людина бачить сторінку тексту. Що це?"),
        [
          L("A scan: the pages are pictures, so they need recognition", "Скан: сторінки — це зображення, тож їх треба розпізнавати"),
          L("A protected file: its text can't be obtained by any means", "Захищений файл: його текст не отримати жодним способом"),
          L("A damaged file, which has to be downloaded once again", "Пошкоджений файл, який треба завантажити ще раз"),
          L("A file in a language that the library doesn't know", "Файл мовою, якої не знає бібліотека"),
        ],
        "a",
        L("Give the pages to a vision model as images or run OCR. It's worth checking the number of characters per page automatically.", "Передайте сторінки моделі із зором як зображення або запустіть OCR. Кількість символів на сторінку варто перевіряти автоматично."),
      ),
      q(
        "media-audio-numbers",
        L("In the transcript of a call the order number is 1024, but the customer said 1042. What's the best protection?", "У розшифровці дзвінка номер замовлення 1024, а клієнт казав 1042. Який захист найкращий?"),
        [
          L("Ask the model to rate its own confidence in each number", "Попросити модель оцінити власну впевненість у кожному числі"),
          L("Record the calls in stereo and at a higher volume", "Записувати дзвінки в стерео й гучніше"),
          L("Check that such an order exists and belongs to this customer", "Перевірити, що таке замовлення існує й належить цьому клієнту"),
          L("Replace all the numbers in the transcript with words", "Замінити всі числа в розшифровці словами"),
        ],
        "c",
        L("Speech recognition writes a plausible number with the same confidence. Names, numbers and sums are checked against the data that you already have.", "Розпізнавання мовлення пише правдоподібне число з тією самою впевненістю. Імена, номери й суми звіряють із даними, які вже є."),
      ),
      q(
        "media-overlap",
        L("Why is a long recording cut into pieces that overlap?", "Навіщо довгий запис ріжуть на частини з перекриттям?"),
        [
          L("So that the model hears each phrase twice and learns it better", "Щоб модель чула кожну фразу двічі й краще її засвоїла"),
          L("To pay for fewer minutes of the recording in total", "Щоб загалом платити за меншу кількість хвилин запису"),
          L("Because services accept only pieces of equal length", "Бо сервіси приймають лише частини однакової довжини"),
          L("So that a word on the border isn't cut in half", "Щоб слово на межі не розрізало навпіл"),
        ],
        "d",
        L("In the common part both transcripts are known, so one can choose the unbroken phrase and match the voices. A few seconds are paid for twice.", "У спільній частині відомі обидві розшифровки, тож можна обрати цілу фразу й зіставити голоси. За кілька секунд платять двічі."),
      ),
    ]),
  ],
};
