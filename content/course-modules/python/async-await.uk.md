ШІ-застосунок переважно чекає: на модель, базу даних, пошук. Доки один запит чекає, програма могла б обслуговувати інші. Саме це робить **asyncio**, в одному потоці.

```python
import asyncio

async def ask(name, seconds):
    print("start", name)
    await asyncio.sleep(seconds)          # a stand-in for a network request
    print("done", name)
    return f"answer of {name}"

async def main():
    result = await ask("small", 0.01)
    print(result)

asyncio.run(main())
```

```text
start small
done small
answer of small
```

- `async def` створює **корутинну функцію**. Її виклик нічого не виконує, а повертає корутину;
- `await` виконує корутину й чекає на її результат; тим часом **цикл подій** може виконувати щось інше;
- `asyncio.run(main())` запускає цикл. Програма робить це один раз, на найвищому рівні.

`await` працює лише всередині `async def`. Тож асинхронну функцію викликають з асинхронних функцій, аж до `main`.

## Водночас

Два `await` поспіль усе одно виконуються один за одним. Щоб вони перекривалися, створіть **задачі**:

```python
import asyncio

async def ask(name, seconds):
    print("start", name)
    await asyncio.sleep(seconds)
    print("done", name)
    return name.upper()

async def main():
    async with asyncio.TaskGroup() as group:
        slow = group.create_task(ask("slow", 0.05))
        fast = group.create_task(ask("fast", 0.01))
    print(slow.result(), fast.result())

    print(await asyncio.gather(ask("a", 0.03), ask("b", 0.01)))

asyncio.run(main())
```

```text
start slow
start fast
done fast
done slow
SLOW FAST
start a
start b
done b
done a
['A', 'B']
```

Обидва запити стартують одразу й разом тривають стільки, скільки найповільніший. Блок `TaskGroup` завершується, коли готові всі його задачі. `gather` повертає результати в порядку аргументів, а не завершення.

## Коли щось падає

Якщо задача в `TaskGroup` падає, решту **скасовують**, а помилки надходять у вигляді `ExceptionGroup`, який ловлять через `except*`:

```python
import asyncio

async def step(name, seconds, error=None):
    try:
        await asyncio.sleep(seconds)
        if error:
            raise error
        return name
    except asyncio.CancelledError:
        print("cancelled", name)
        raise

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(step("search", 0.5))
            group.create_task(step("model", 0.01, ValueError("bad prompt")))
    except* ValueError as errors:
        print("failed:", errors.exceptions)

    print(await asyncio.gather(step("a", 0), step("b", 0, ValueError("oops")), return_exceptions=True))

asyncio.run(main())
```

```text
cancelled search
failed: (ValueError('bad prompt'),)
['a', ValueError('oops')]
```

Беріть групу, коли результати потрібні разом, і `gather(..., return_exceptions=True)`, коли кожен важливий сам по собі.

## Не блокуйте цикл

Потік лише один. Доки ваш код щось обчислює або викликає звичайну блокувальну функцію, **ніщо інше не виконується**: чекають усі користувачі.

| Блокує все | Натомість |
| --- | --- |
| `time.sleep(1)` | `await asyncio.sleep(1)` |
| `requests.get(url)` | `await client.get(url)` з `httpx.AsyncClient` |
| синхронна бібліотека | `await asyncio.to_thread(function, argument)` |
| довгі обчислення | окремий процес |

Друга класична помилка — забути `await`: сам по собі `ask("a", 1)` не робить нічого, хіба що з'явиться попередження «coroutine 'ask' was never awaited».
