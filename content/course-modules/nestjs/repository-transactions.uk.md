`ShopService` залежить від абстрактного `ProductsRepository` («порту»), а не від бібліотеки бази даних. Завершіть реалізацію в пам'яті, сервіс і зв'язування:

- `InMemoryProductsRepository.findPage(offset, limit)` повертає рядки, починаючи з `offset`, щонайбільше `limit` штук, і `total` — кількість усіх рядків;
- `InMemoryProductsRepository.transaction(work)` виконує `work`; якщо він кидає виняток, кожен рядок відновлюється до попереднього стану, а помилка кидається далі. Саме так поводиться транзакція бази даних під час відкату;
- `ShopService.list(page, size)` повертає `{ items, page, size, total, pages }`, де `pages` — кількість сторінок (сторінки починаються з 1);
- `ShopService.placeOrder(items)` забирає `qty` із залишку кожного товару **в одній транзакції**: невідомий товар — це `404` `Product <id> not found`, недостатній залишок — `409` `Not enough <name>`, і тоді із замовлення не забирається нічого;
- у `ShopModule` прив'яжіть токен `ProductsRepository` до `InMemoryProductsRepository`.

Остання перевірка замінює репозиторій підробкою через `overrideProvider()`: сервіс цього не помічає.

## Очікуваний результат

```text
page 1 -> 200 {"items":[{"id":1,"name":"Lamp","stock":5},{"id":2,"name":"Chair","stock":2}],"page":1,"size":2,"total":5,"pages":3}
page 3 -> 200 {"items":[{"id":5,"name":"Rug","stock":3}],"page":3,"size":2,"total":5,"pages":3}
page 4 -> 200 {"items":[],"page":4,"size":2,"total":5,"pages":3}
order -> 201 {"ok":true,"items":2}
order too much -> 409 {"message":"Not enough Desk","error":"Conflict","statusCode":409}
lamp after that -> 200 {"id":1,"name":"Lamp","stock":3}
with a fake repository: {"items":[{"id":42,"name":"Fake","stock":1}],"page":1,"size":10,"total":1,"pages":1}
```
