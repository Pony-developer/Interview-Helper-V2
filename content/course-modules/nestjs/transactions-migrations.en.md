## The repository as a port

When services depend on the ORM's types directly, every unit test needs a database or a pile of mocks of the ORM. An alternative from hexagonal architecture: the service depends on **your own** interface, and the module decides which implementation stands behind it.

```ts
export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>;
  abstract save(order: Order): Promise<void>;
}

@Injectable()
export class TypeOrmOrdersRepository extends OrdersRepository {
  constructor(@InjectRepository(OrderEntity) private readonly orm: Repository<OrderEntity>) { super(); }
  // map between the entity and the domain object here
}

providers: [{ provide: OrdersRepository, useClass: TypeOrmOrdersRepository }]
```

Tests use an in-memory implementation; the ORM can be swapped without touching business logic. The cost is mapping code. For CRUD-heavy services, injecting the ORM repository directly is a reasonable trade-off.

## Transactions

Several writes that must succeed or fail together need a **transaction**: placing an order decreases stock, creates the order and records the payment.

TypeORM:

```ts
await this.dataSource.transaction(async (manager) => {
  const product = await manager.findOneByOrFail(Product, { id });
  if (product.stock < qty) throw new ConflictException("Not enough stock");   // rolls back
  await manager.decrement(Product, { id }, "stock", qty);
  await manager.save(Order, { productId: id, qty });
});
```

Prisma:

```ts
await this.prisma.$transaction(async (tx) => {
  const product = await tx.product.update({ where: { id }, data: { stock: { decrement: qty } } });
  if (product.stock < 0) throw new ConflictException("Not enough stock");      // rolls back
  await tx.order.create({ data: { productId: id, qty } });
});
```

The rules:

- every query of the transaction must go through the transaction's `manager` / `tx`; a query through the injected repository runs **outside** it;
- throwing inside the callback rolls everything back;
- keep transactions short: no HTTP calls to other services while rows are locked;
- for "check then update" races (two buyers, one item left), use an atomic update with a condition (`UPDATE … SET stock = stock - 1 WHERE id = $1 AND stock >= 1`), a row lock (`SELECT … FOR UPDATE`, `lock: { mode: "pessimistic_write" }`) or an optimistic version column.

Passing a manager through every method is tedious; libraries such as `typeorm-transactional` or `@nestjs-cls/transactional` keep the current transaction in `AsyncLocalStorage`.

## Migrations

`synchronize: true` makes TypeORM alter the schema to match the entities on every start. Convenient on day one, dangerous forever after: renaming a property can drop a column with its data. In production, schema changes go through **migrations**: versioned scripts committed with the code and run on deploy.

```bash
npx typeorm migration:generate src/migrations/AddUserPhone -d dist/data-source.js
npx typeorm migration:run -d dist/data-source.js
npx prisma migrate dev --name add_user_phone       # development
npx prisma migrate deploy                          # production
```

Make migrations backwards compatible (add a nullable column, deploy, backfill, then make it required) so the old and new versions of the app can run side by side during a rolling deploy.

## Performance

- **The N+1 problem.** Loading 50 orders and then each order's customer is 51 queries. Load relations with a join (`relations`, `include`) or one `WHERE id IN (...)` query. GraphQL APIs solve it with DataLoader.
- **Pagination.** Never return unbounded lists. Offset pagination (`LIMIT 20 OFFSET 40`) is simple but slows down on deep pages and shifts when rows are inserted; **cursor (keyset) pagination** (`WHERE id > $lastId ORDER BY id LIMIT 20`) is stable and fast.
- **Select only what you need**: `select: { id: true, email: true }`.
- **Indexes** for columns in `WHERE`, `JOIN` and `ORDER BY`; check plans with `EXPLAIN ANALYZE`.
- **Connection pools.** Each instance keeps a pool; ten replicas × 20 connections may exceed the database's limit. Size pools deliberately or put PgBouncer in front.

## Caching reads

Expensive, rarely changing reads can be cached with `@nestjs/cache-manager` (in memory or Redis), with an explicit invalidation when the data changes. Cache after you've fixed the queries, not instead.
