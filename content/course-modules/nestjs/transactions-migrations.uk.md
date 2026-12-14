## Репозиторій як порт

Коли сервіси залежать безпосередньо від типів ORM, кожен модульний тест потребує бази даних або купи моків ORM. Альтернатива з гексагональної архітектури: сервіс залежить від **власного** інтерфейсу, а модуль вирішує, яка реалізація за ним стоїть.

```ts
export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>;
  abstract save(order: Order): Promise<void>;
}

@Injectable()
export class TypeOrmOrdersRepository extends OrdersRepository {
  constructor(@InjectRepository(OrderEntity) private readonly orm: Repository<OrderEntity>) { super(); }
  // тут перетворення між сутністю та доменним об'єктом
}

providers: [{ provide: OrdersRepository, useClass: TypeOrmOrdersRepository }]
```

Тести використовують реалізацію в пам'яті; ORM можна замінити, не чіпаючи бізнес-логіку. Ціна — код перетворень. Для сервісів, що здебільшого роблять CRUD, впровадження репозиторію ORM напряму — розумний компроміс.

## Транзакції

Кілька записів, які мають або всі вдатися, або всі не вдатися, потребують **транзакції**: оформлення замовлення зменшує залишок, створює замовлення й записує оплату.

TypeORM:

```ts
await this.dataSource.transaction(async (manager) => {
  const product = await manager.findOneByOrFail(Product, { id });
  if (product.stock < qty) throw new ConflictException("Not enough stock");   // відкат
  await manager.decrement(Product, { id }, "stock", qty);
  await manager.save(Order, { productId: id, qty });
});
```

Prisma:

```ts
await this.prisma.$transaction(async (tx) => {
  const product = await tx.product.update({ where: { id }, data: { stock: { decrement: qty } } });
  if (product.stock < 0) throw new ConflictException("Not enough stock");      // відкат
  await tx.order.create({ data: { productId: id, qty } });
});
```

Правила:

- кожен запит транзакції має йти через її `manager` / `tx`; запит через впроваджений репозиторій виконується **поза** нею;
- виняток усередині колбека відкочує все;
- тримайте транзакції короткими: жодних HTTP-викликів інших сервісів, поки рядки заблоковано;
- для гонитв «перевірити, потім оновити» (два покупці, лишився один товар) використовуйте атомарне оновлення з умовою (`UPDATE … SET stock = stock - 1 WHERE id = $1 AND stock >= 1`), блокування рядка (`SELECT … FOR UPDATE`, `lock: { mode: "pessimistic_write" }`) або оптимістичний стовпець версії.

Передавати менеджер у кожен метод утомливо; бібліотеки на кшталт `typeorm-transactional` чи `@nestjs-cls/transactional` тримають поточну транзакцію в `AsyncLocalStorage`.

## Міграції

`synchronize: true` змушує TypeORM під час кожного запуску змінювати схему під сутності. Зручно першого дня й небезпечно назавжди: перейменування властивості може видалити стовпець разом із даними. У продакшні зміни схеми проходять через **міграції**: версійовані скрипти, закомічені разом із кодом і виконувані під час розгортання.

```bash
npx typeorm migration:generate src/migrations/AddUserPhone -d dist/data-source.js
npx typeorm migration:run -d dist/data-source.js
npx prisma migrate dev --name add_user_phone       # розробка
npx prisma migrate deploy                          # продакшн
```

Робіть міграції зворотно сумісними (додати nullable-стовпець, розгорнути, заповнити, потім зробити обов'язковим), щоб стара й нова версії застосунку могли працювати поруч під час поступового розгортання.

## Продуктивність

- **Проблема N+1.** Завантажити 50 замовлень, а потім клієнта кожного замовлення — це 51 запит. Завантажуйте зв'язки через join (`relations`, `include`) або одним запитом `WHERE id IN (...)`. API на GraphQL розв'язують це через DataLoader.
- **Пагінація.** Ніколи не повертайте необмежені списки. Пагінація зі зсувом (`LIMIT 20 OFFSET 40`) проста, але сповільнюється на глибоких сторінках і «з'їжджає», коли додаються рядки; **курсорна (keyset) пагінація** (`WHERE id > $lastId ORDER BY id LIMIT 20`) стабільна й швидка.
- **Вибирайте лише потрібне**: `select: { id: true, email: true }`.
- **Індекси** для стовпців у `WHERE`, `JOIN` і `ORDER BY`; перевіряйте плани через `EXPLAIN ANALYZE`.
- **Пули з'єднань.** Кожен екземпляр тримає пул; десять реплік × 20 з'єднань можуть перевищити ліміт бази. Задавайте розміри пулів свідомо або ставте попереду PgBouncer.

## Кешування читань

Дорогі читання, що рідко змінюються, можна кешувати через `@nestjs/cache-manager` (у пам'яті чи Redis) з явним скиданням кешу, коли дані змінюються. Кешуйте після того, як виправили запити, а не замість цього.
