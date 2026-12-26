Функція з `yield` — це **генераторна функція**. Її виклик нічого не виконує, а повертає генератор. Кожен `next()` виконує тіло до наступного `yield`, віддає значення й заморожує функцію разом з усіма її змінними.

```python
def countdown(n):
    print("start")
    while n > 0:
        yield n
        n -= 1
    print("end")

g = countdown(2)
print("created")
print(next(g))
for n in g:
    print(n)
```

```text
created
start
2
1
end
```

Ви пишете звичайний цикл, а отримуєте ітератор, без класу й без списку в пам'яті.

## Конвеєри

Генератори з'єднуються, як труби. Кожен етап бере елементи з попереднього, по одному:

```python
def read(lines):
    for line in lines:
        yield line.strip()

def questions(lines):
    for line in lines:
        if line.endswith("?"):
            yield line

def numbered(lines):
    for i, line in enumerate(lines, start=1):
        yield f"{i}. {line}"

log = ["What is RAG?\n", "Thanks!\n", "What is a token?\n"]
for line in numbered(questions(read(log))):
    print(line)
```

```text
1. What is RAG?
2. What is a token?
```

Замініть список відкритим файлом на 20 ГБ, і програмі все одно вистачить пам'яті на один рядок.

## Стримінг

Так само чат показує відповідь слово за словом. Модель надсилає шматочки, кожен шар передає їх далі, і ніхто не чекає кінця:

```python
def fake_model(prompt):
    for word in ["Tokens", " are", " pieces", " of", " text."]:
        yield word

def with_total(stream):
    total = 0
    for piece in stream:
        total += len(piece)
        yield piece
    yield f" [{total} characters]"

print("".join(with_total(fake_model("What are tokens?"))))
```

```text
Tokens are pieces of text. [26 characters]
```

Справжні бібліотеки дають вам такий самий потік, по якому можна пройти циклом. У модулі про asyncio ви зустрінете його асинхронну версію, `async for`.

## yield from, return і прибирання

`yield from other` віддає все з іншого ітерованого об'єкта; це природний спосіб обійти дерево:

```python
def flatten(items):
    for item in items:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

print(list(flatten([1, [2, [3, 4]], 5])))
```

```text
[1, 2, 3, 4, 5]
```

`return` завершує генератор достроково. Якщо генератор відкриває файл чи з'єднання, використовуйте всередині `with` або `try/finally`: прибирання виконається й тоді, коли споживач зупиниться на півдорозі й генератор закриють.

## Список чи генератор?

Повертайте **список**, коли тому, хто викликає, потрібні довжина, індекс або кілька проходів. Віддавайте через `yield`, коли даних може бути багато, коли вони надходять поступово або коли зупинитися можуть раніше.
