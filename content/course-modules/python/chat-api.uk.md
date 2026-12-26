Бекенд чату: перевірка ключа, модель за залежністю та відповідь у двох формах.

- `current_user` читає заголовок `Authorization: Bearer key-ada` і повертає ім'я користувача з `USERS`; без ключа або з хибним кидає 401 `invalid key`;
- `POST /chat` повертає `ChatAnswer` із цілим текстом. `model.stream(prompt)` — асинхронний генератор шматків. Якщо модель кидає `TimeoutError`, відповідайте 504 `the model is too slow`;
- `POST /chat/stream` надсилає ті самі шматки як server-sent events: `data: PIECE`, порожній рядок, а наприкінці `data: [DONE]`, з типом `text/event-stream`. Ключ потрібен і тут.

Отримуйте користувача й модель через `Depends`: перевірки замінюють `get_model` підробкою.

## Очікуваний результат

```text
/chat 401 application/json '{"detail":"invalid key"}'
/chat 401 application/json '{"detail":"invalid key"}'
/chat 200 application/json '{"user":"ada","text":"You said: Hi"}'
/chat 422 ['body', 'prompt']
/chat 504 application/json '{"detail":"the model is too slow"}'
/chat/stream 401 application/json '{"detail":"invalid key"}'
/chat/stream 200 text/event-stream 'data: You\n\ndata:  said: \n\ndata: Hi\n\ndata: [DONE]\n\n'
```
