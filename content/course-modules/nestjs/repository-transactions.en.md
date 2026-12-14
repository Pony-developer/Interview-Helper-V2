`ShopService` depends on the abstract `ProductsRepository` (the "port"), not on a database library. Finish the in-memory implementation, the service and the wiring:

- `InMemoryProductsRepository.findPage(offset, limit)` returns the rows from `offset`, at most `limit` of them, and `total`, the number of all rows;
- `InMemoryProductsRepository.transaction(work)` runs `work`; if it throws, every row is restored to what it was before, and the error is rethrown. It's how a database transaction behaves on rollback;
- `ShopService.list(page, size)` returns `{ items, page, size, total, pages }`, where `pages` is the number of pages (pages start at 1);
- `ShopService.placeOrder(items)` takes `qty` from the stock of every product **inside one transaction**: an unknown product is a `404` `Product <id> not found`, insufficient stock a `409` `Not enough <name>`, and then nothing of the order is taken;
- in `ShopModule`, bind the `ProductsRepository` token to `InMemoryProductsRepository`.

The last check replaces the repository with a fake through `overrideProvider()`: the service doesn't notice.

## Expected output

```text
page 1 -> 200 {"items":[{"id":1,"name":"Lamp","stock":5},{"id":2,"name":"Chair","stock":2}],"page":1,"size":2,"total":5,"pages":3}
page 3 -> 200 {"items":[{"id":5,"name":"Rug","stock":3}],"page":3,"size":2,"total":5,"pages":3}
page 4 -> 200 {"items":[],"page":4,"size":2,"total":5,"pages":3}
order -> 201 {"ok":true,"items":2}
order too much -> 409 {"message":"Not enough Desk","error":"Conflict","statusCode":409}
lamp after that -> 200 {"id":1,"name":"Lamp","stock":3}
with a fake repository: {"items":[{"id":42,"name":"Fake","stock":1}],"page":1,"size":10,"total":1,"pages":1}
```
