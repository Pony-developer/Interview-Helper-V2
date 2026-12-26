Ваш код викликає модель, пошук і годинник. Справжні в тесті повільні, коштують грошей і щоразу відповідають інакше. Замініть їх **тестовими дублерами**.

Найпростіший спосіб обходиться без бібліотек: передавайте залежності аргументами.

```python
def answer(question, search, model):
    documents = search(question)
    if not documents:
        return "I don't know."
    return model(f"Context: {' '.join(documents)}\nQuestion: {question}")

def test_uses_the_documents():
    prompts = []
    def fake_model(prompt):
        prompts.append(prompt)
        return "42"
    assert answer("Why?", lambda q: ["The answer is 42."], fake_model) == "42"
    assert "The answer is 42." in prompts[0]

def test_does_not_ask_the_model_without_documents():
    def no_model(prompt):
        raise AssertionError("the model must not be called")
    assert answer("Why?", lambda q: [], no_model) == "I don't know."

test_uses_the_documents()
test_does_not_ask_the_model_without_documents()
print("passed")
```

```text
passed
```

Тести не перевіряють, що сказала б модель. Вони перевіряють **вашу** логіку: що потрапляє в промпт і коли модель узагалі не викликають.

## Mock

`unittest.mock` має готовий об'єкт, який приймає будь-який виклик і запам'ятовує його:

```python
import asyncio
from unittest.mock import AsyncMock, Mock

model = Mock(side_effect=["first", TimeoutError("slow")])
print(model("Hi", temperature=0))
print(model.call_args, model.call_count)
try:
    model("again")
except TimeoutError as error:
    print("raised:", error)

async def main():
    client = AsyncMock()
    client.ask.return_value = "async answer"
    print(await client.ask("Hi"))
    client.ask.assert_awaited_once_with("Hi")

asyncio.run(main())
```

```text
first
call('Hi', temperature=0) 1
raised: slow
async answer
```

Mock приймає все, навіть метод з одруком: `client.aks()` «працює». `create_autospec(Client)` дозволяє лише те, що є у справжньому класі. Невеликий власний підставний клас часто читається легше, ніж купа налаштувань.

## Підміна

Якщо передати залежність не можна, замініть її на час одного тесту фікстурою `monkeypatch`:

```python
def test_reads_model_name(monkeypatch):
    monkeypatch.setenv("MODEL", "tiny")
    monkeypatch.setattr("assistant.bot.ask", lambda prompt: "hello")
    assert run_bot("Hi") == "tiny: hello"
```

Підміняйте ім'я **там, де його використовують**: `assistant.bot.ask`, а не `assistant.llm.ask`, якщо в `bot.py` є `from assistant.llm import ask`.

Асинхронним тестам потрібен плагін: з `pytest-asyncio` або AnyIO ви позначаєте тест і пишете `async def test_...`.

## Рівні тестування ШІ-застосунку

| | Модель | Запускаються |
| --- | --- | --- |
| Модульні тести | підставна | на кожен коміт |
| Інтеграційні тести | записані відповіді або дешева справжня модель | на pull request |
| **Оцінювання** (evals) | справжня, на наборі питань | коли змінюється промпт або модель |

Оцінювання каже не «пройдено», а «правильних відповідей 87%, було 84%». До цього повернеться курс про розробку з LLM.
