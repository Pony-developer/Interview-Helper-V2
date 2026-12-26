The backend of a chat: a key check, a model behind a dependency, and an answer in two forms.

- `current_user` reads the header `Authorization: Bearer key-ada` and returns the user's name from `USERS`; without a key, or with a wrong one, it raises 401 `invalid key`;
- `POST /chat` returns a `ChatAnswer` with the whole text. `model.stream(prompt)` is an asynchronous generator of pieces. If the model raises `TimeoutError`, answer 504 `the model is too slow`;
- `POST /chat/stream` sends the same pieces as server-sent events: `data: PIECE`, an empty line, and `data: [DONE]` at the end, with the type `text/event-stream`. It needs a key as well.

Get the user and the model through `Depends`: the checks replace `get_model` with a fake.

## Expected output

```text
/chat 401 application/json '{"detail":"invalid key"}'
/chat 401 application/json '{"detail":"invalid key"}'
/chat 200 application/json '{"user":"ada","text":"You said: Hi"}'
/chat 422 ['body', 'prompt']
/chat 504 application/json '{"detail":"the model is too slow"}'
/chat/stream 401 application/json '{"detail":"invalid key"}'
/chat/stream 200 text/event-stream 'data: You\n\ndata:  said: \n\ndata: Hi\n\ndata: [DONE]\n\n'
```
