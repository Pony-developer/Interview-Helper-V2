Запустити тисячу запитів одразу легко. Справжня програма мусить ще й обмежувати їх, вчасно здаватися та прибирати за собою.

## Обмеження

API моделі дозволяє лише стільки-то запитів водночас. **Семафор** має сталу кількість місць; хто прийшов пізніше, чекає:

```python
import asyncio

async def main():
    semaphore = asyncio.Semaphore(2)

    async def ask(n):
        async with semaphore:
            print("start", n)
            await asyncio.sleep(0.1 * n)
            print("done", n)

    async with asyncio.TaskGroup() as group:
        for n in (1, 2, 3):
            group.create_task(ask(n))

asyncio.run(main())
```

```text
start 1
start 2
done 1
start 3
done 2
done 3
```

Третій запит починається лише після того, як завершився перший.

## Тайм-аути

Ніколи не чекайте без обмежень. `asyncio.timeout` скасовує те, що всередині, і кидає `TimeoutError`:

```python
import asyncio

async def slow_model():
    try:
        await asyncio.sleep(10)
        return "a wise answer"
    finally:
        print("connection closed")

async def main():
    try:
        async with asyncio.timeout(0.05):
            print(await slow_model())
    except TimeoutError:
        print("too slow, using the cache")

asyncio.run(main())
```

```text
connection closed
too slow, using the cache
```

**Скасування** — це виняток `CancelledError`, що виникає на поточному `await`. Тож `finally` та `async with` прибирають як завжди. Якщо ви його зловили, киньте знову. Він не є нащадком `Exception`, тож `except Exception` його не проковтне.

Сервер скасовує запит, коли користувач закриває сторінку. Це ваш шанс зупинити дорогу генерацію.

## Потоки даних

Функція з `async def` та `yield` — це **асинхронний генератор**, який читають через `async for`. Саме так надходять відповіді моделей:

```python
import asyncio
from contextlib import aclosing

async def stream(text):
    try:
        for word in text.split():
            await asyncio.sleep(0.001)
            yield word
    finally:
        print("closed")

async def main():
    async with aclosing(stream("Tokens are pieces of text")) as words:
        async for word in words:
            print(word)
            if word == "are":
                break

asyncio.run(main())
```

```text
Tokens
are
closed
```

Якщо ви можете вийти з циклу достроково, загорніть потік в `aclosing`: він закриє генератор одразу, а без нього з'єднання лишиться відкритим на невизначений час.

## Черги

Черга з'єднує задачі, що створюють роботу, із задачами, що її виконують. Обмеження розміру стримує надто швидкого постачальника:

```python
import asyncio

async def main():
    queue = asyncio.Queue(maxsize=2)
    results = []

    async def worker():
        while (document := await queue.get()) is not None:
            await asyncio.sleep(0.001)
            results.append(document.upper())

    async with asyncio.TaskGroup() as group:
        group.create_task(worker())
        for document in ["a", "b", "c", "d"]:
            await queue.put(document)
        await queue.put(None)               # no more work
    print(results)

asyncio.run(main())
```

```text
['A', 'B', 'C', 'D']
```

Для роботи, яка має пережити перезапуск, беріть справжню чергу: таблицю в базі даних або брокер повідомлень.

## Спільні дані

Між двома `await` вас ніхто не перерве, тож `counter += 1` безпечний. А `value = counter; await save(value); counter = value + 1` — ні: під час `await` може виконатися інша задача. Такі місця захищайте через `asyncio.Lock`.
