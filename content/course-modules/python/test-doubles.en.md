Your code calls a model, a search and a clock. In a test the real ones are slow, cost money and answer differently each time. Replace them with **test doubles**.

The simplest way needs no library: pass the dependencies as arguments.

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

The tests don't check what a model would say. They check **your** logic: what goes into the prompt, and when the model isn't called at all.

## Mock

`unittest.mock` has a ready object that accepts any call and remembers it:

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

A mock accepts everything, a misspelled method as well: `client.aks()` "works". `create_autospec(Client)` allows only what the real class has. A small fake class of your own is often easier to read than a pile of settings.

## Patching

If a dependency can't be passed, replace it for one test with the fixture `monkeypatch`:

```python
def test_reads_model_name(monkeypatch):
    monkeypatch.setenv("MODEL", "tiny")
    monkeypatch.setattr("assistant.bot.ask", lambda prompt: "hello")
    assert run_bot("Hi") == "tiny: hello"
```

Replace the name **where it's used**: `assistant.bot.ask`, not `assistant.llm.ask`, if `bot.py` has `from assistant.llm import ask`.

Async tests need a plugin: with `pytest-asyncio` or AnyIO you mark the test and write `async def test_...`.

## The levels of testing an AI application

| | Model | Runs |
| --- | --- | --- |
| Unit tests | fake | on every commit |
| Integration tests | recorded answers, or a cheap real model | on a pull request |
| **Evaluations** | the real one, on a set of questions | when a prompt or a model changes |

An evaluation doesn't say "passed" but "87% of answers are right, it was 84%". The course on building with LLMs returns to it.
