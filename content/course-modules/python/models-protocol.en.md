An application shouldn't depend on one provider: if a model doesn't answer, ask the next one.

1. Turn `Model` into a protocol that `isinstance` can check, with the attribute `name: str` and the method `complete(prompt: str) -> str`. The classes in the checks don't inherit from it.
2. Write `first_answer(models, prompt)`: ask the models in turn and return an `Answer` from the first that gives a text. Skip a model that raises `TimeoutError` or returns only spaces. If nobody answered, return a `Failure` with the names of the models tried. Annotate the arguments and the result.
3. Write `describe(result)`. The field `kind` tells the two classes apart.

## Expected output

```text
True False False
Answer(kind='answer', model='echo', text='You said: Hi')
Failure(kind='failure', tried=['broken', 'silent'])
Failure(kind='failure', tried=[])
echo: You said: Hi
nobody answered, tried: broken
True str
[['kind', 'model', 'text'], ['kind', 'tried']]
```
