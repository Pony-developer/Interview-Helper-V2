HTTP controllers are only one way in. The same modules, providers, guards, interceptors, pipes and filters work with other transports, which is one of Nest's strongest selling points.

## Microservices

`@nestjs/microservices` lets services talk over TCP, Redis, NATS, RabbitMQ, Kafka, gRPC or MQTT with the same programming model:

```ts
// orders-service/main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.RMQ,
  options: { urls: ["amqp://rabbitmq:5672"], queue: "orders" },
});
await app.listen();

@Controller()
export class OrdersController {
  @MessagePattern("orders.get")            // request-response
  getOrder(@Payload() id: string) {
    return this.orders.findOne(id);
  }

  @EventPattern("payment.succeeded")       // fire-and-forget
  async onPaid(@Payload() event: PaymentSucceeded, @Ctx() ctx: RmqContext) {
    await this.orders.markPaid(event.orderId);
  }
}
```

The caller uses a `ClientProxy`:

```ts
@Module({ imports: [ClientsModule.register([{ name: "ORDERS", transport: Transport.RMQ, options: { … } }])] })

constructor(@Inject("ORDERS") private readonly orders: ClientProxy) {}

const order = await firstValueFrom(this.orders.send("orders.get", id));   // waits for the reply
this.orders.emit("order.created", { id });                                 // doesn't wait
```

`send()` returns a **cold** Observable: nothing is sent until you subscribe (`firstValueFrom` does). A classic bug is calling `send()` and never subscribing.

A **hybrid application** serves HTTP and consumes messages in one process: `app.connectMicroservice({...})` then `app.startAllMicroservices()`.

What interviewers want to hear about microservices: they buy independent deployment and scaling at the cost of network failures, eventual consistency and harder debugging. Use timeouts and retries on calls, make event handlers **idempotent** (the same event may arrive twice), and correlate logs with an id that travels with the message. Don't split a system into microservices before the module boundaries inside one Nest app are clear.

## Queues and background jobs

Work that is slow or may fail (emails, PDF generation, image processing, calls to flaky APIs) shouldn't run inside the request. Put it in a queue:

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

`@nestjs/bullmq` uses Redis; the request returns immediately, and workers retry failures. `@nestjs/schedule` adds cron jobs (`@Cron("0 3 * * *")`); run them on one instance only, or use a queue's repeatable jobs.

## WebSockets

Gateways are controllers for real-time messages (Socket.IO or `ws`):

```ts
@WebSocketGateway({ namespace: "chat", cors: { origin: "https://app.example.com" } })
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    // authenticate the handshake token here
  }

  @SubscribeMessage("message")
  onMessage(@MessageBody() dto: ChatMessageDto, @ConnectedSocket() client: Socket) {
    this.server.to(dto.room).emit("message", { from: client.data.user.name, text: dto.text });
  }
}
```

With several instances, add the Redis adapter so a message reaches clients connected to other instances.

## GraphQL

`@nestjs/graphql` supports **code-first** (TypeScript classes generate the schema) and **schema-first** (`.graphql` files generate types):

```ts
@ObjectType()
class Author { @Field(() => ID) id: string; @Field() name: string; }

@Resolver(() => Author)
export class AuthorsResolver {
  @Query(() => Author)
  author(@Args("id") id: string) { return this.authors.findOne(id); }

  @ResolveField(() => [Post])
  posts(@Parent() author: Author) { return this.postsLoader.load(author.id); }   // DataLoader against N+1
}
```

Guards and interceptors work in resolvers, but read the request with `GqlExecutionContext.create(context).getContext().req`.

## CQRS and events inside one app

`@nestjs/cqrs` separates commands (change state) from queries (read it) and publishes domain events handled by sagas or event handlers. `@nestjs/event-emitter` is a lighter way to decouple modules: `this.events.emit("order.created", order)` with `@OnEvent("order.created")` listeners. Both help when one action must trigger several independent reactions.
