HTTP-контролери — лише один зі входів. Ті самі модулі, провайдери, гарди, інтерсептори, пайпи й фільтри працюють і з іншими транспортами, і це одна з найсильніших переваг Nest.

## Мікросервіси

`@nestjs/microservices` дає змогу сервісам спілкуватися через TCP, Redis, NATS, RabbitMQ, Kafka, gRPC чи MQTT з тією самою моделлю програмування:

```ts
// orders-service/main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.RMQ,
  options: { urls: ["amqp://rabbitmq:5672"], queue: "orders" },
});
await app.listen();

@Controller()
export class OrdersController {
  @MessagePattern("orders.get")            // запит-відповідь
  getOrder(@Payload() id: string) {
    return this.orders.findOne(id);
  }

  @EventPattern("payment.succeeded")       // «надіслав і забув»
  async onPaid(@Payload() event: PaymentSucceeded, @Ctx() ctx: RmqContext) {
    await this.orders.markPaid(event.orderId);
  }
}
```

Той, хто викликає, використовує `ClientProxy`:

```ts
@Module({ imports: [ClientsModule.register([{ name: "ORDERS", transport: Transport.RMQ, options: { … } }])] })

constructor(@Inject("ORDERS") private readonly orders: ClientProxy) {}

const order = await firstValueFrom(this.orders.send("orders.get", id));   // чекає на відповідь
this.orders.emit("order.created", { id });                                 // не чекає
```

`send()` повертає **холодний** Observable: нічого не надсилається, доки ви не підпишетеся (це робить `firstValueFrom`). Класична помилка — викликати `send()` і ніколи не підписатися.

**Гібридний застосунок** обслуговує HTTP і споживає повідомлення в одному процесі: `app.connectMicroservice({...})`, а потім `app.startAllMicroservices()`.

Що хочуть почути на співбесіді про мікросервіси: вони дають незалежне розгортання й масштабування ціною мережевих збоїв, кінцевої узгодженості та складнішого налагодження. Ставте тайм-аути й повторні спроби на виклики, робіть обробники подій **ідемпотентними** (та сама подія може прийти двічі) і пов'язуйте журнали id, що мандрує разом із повідомленням. Не розбивайте систему на мікросервіси, доки межі модулів усередині одного застосунку на Nest не стали чіткими.

## Черги та фонові задачі

Роботу, яка повільна або може завершитися помилкою (листи, генерація PDF, обробка зображень, виклики ненадійних API), не варто виконувати всередині запиту. Покладіть її в чергу:

```ts
@Module({ imports: [BullModule.registerQueue({ name: "emails" })] })

await this.emailsQueue.add("welcome", { userId }, { attempts: 5, backoff: { type: "exponential", delay: 1000 } });

@Processor("emails")
export class EmailsProcessor extends WorkerHost {
  async process(job: Job<{ userId: number }>) {
    await this.mailer.sendWelcome(job.data.userId);
  }
}
```

`@nestjs/bullmq` використовує Redis; запит повертається одразу, а воркери повторюють невдалі спроби. `@nestjs/schedule` додає cron-задачі (`@Cron("0 3 * * *")`); запускайте їх лише на одному екземплярі або використовуйте повторювані задачі черги.

## WebSocket

Шлюзи (gateways) — це контролери для повідомлень у реальному часі (Socket.IO або `ws`):

```ts
@WebSocketGateway({ namespace: "chat", cors: { origin: "https://app.example.com" } })
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    // тут автентифікуйте токен рукостискання
  }

  @SubscribeMessage("message")
  onMessage(@MessageBody() dto: ChatMessageDto, @ConnectedSocket() client: Socket) {
    this.server.to(dto.room).emit("message", { from: client.data.user.name, text: dto.text });
  }
}
```

Якщо екземплярів кілька, додайте Redis-адаптер, щоб повідомлення доходило до клієнтів, підключених до інших екземплярів.

## GraphQL

`@nestjs/graphql` підтримує **code-first** (класи TypeScript генерують схему) і **schema-first** (файли `.graphql` генерують типи):

```ts
@ObjectType()
class Author { @Field(() => ID) id: string; @Field() name: string; }

@Resolver(() => Author)
export class AuthorsResolver {
  @Query(() => Author)
  author(@Args("id") id: string) { return this.authors.findOne(id); }

  @ResolveField(() => [Post])
  posts(@Parent() author: Author) { return this.postsLoader.load(author.id); }   // DataLoader проти N+1
}
```

Гарди й інтерсептори працюють у резолверах, але запит читають через `GqlExecutionContext.create(context).getContext().req`.

## CQRS і події всередині одного застосунку

`@nestjs/cqrs` відокремлює команди (змінюють стан) від запитів (читають його) і публікує доменні події, які обробляють саги чи обробники подій. `@nestjs/event-emitter` — легший спосіб розв'язати модулі: `this.events.emit("order.created", order)` зі слухачами `@OnEvent("order.created")`. Обидва допомагають, коли одна дія має запустити кілька незалежних реакцій.
