Nest не має власного шару бази даних. Він інтегрує популярні бібліотеки Node.js через модулі, тож з'єднання стає провайдером, а репозиторії впроваджуються, як будь-який сервіс. Найчастіше ви зустрінете три: **TypeORM**, **Prisma** і **Mongoose**.

## TypeORM

ORM із класами сутностей і декораторами, природно пасує до стилю Nest.

```bash
npm i @nestjs/typeorm typeorm pg
```

```ts
@Entity("users")
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) email: string;
  @Column() passwordHash: string;
  @OneToMany(() => Order, (order) => order.user) orders: Order[];
  @CreateDateColumn() createdAt: Date;
}
```

```ts
// app.module.ts: з'єднання, налаштоване з ConfigService
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: "postgres",
    url: config.getOrThrow("DATABASE_URL"),
    autoLoadEntities: true,     // сутності, зареєстровані через forFeature()
    synchronize: false,         // ніколи не true в продакшні: використовуйте міграції
  }),
});

// users.module.ts: репозиторії цієї функціональності
@Module({ imports: [TypeOrmModule.forFeature([User])], providers: [UsersService] })
export class UsersModule {}

// users.service.ts
@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  findByEmail(email: string) {
    return this.users.findOne({ where: { email } });
  }

  findWithOrders(id: number) {
    return this.users.findOne({ where: { id }, relations: { orders: true } });
  }
}
```

`@InjectRepository(User)` потрібен, бо `Repository<User>` — узагальнений тип: під час виконання метадані кажуть лише `Repository`, тож декоратор надає токен для потрібної сутності.

## Prisma

Файл схеми й згенерований, повністю типізований клієнт. Жодних класів сутностей.

```prisma
model User {
  id     Int     @id @default(autoincrement())
  email  String  @unique
  orders Order[]
}
```

```ts
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}

@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findWithOrders(id: number) {
    return this.prisma.user.findUnique({ where: { id }, include: { orders: true } });
  }
}
```

Типи Prisma походять зі схеми, тож помилка в назві поля — це помилка компіляції. Міграції генеруються зі змін схеми командою `prisma migrate dev`.

## Mongoose (MongoDB)

```ts
@Schema({ timestamps: true })
export class Cat {
  @Prop({ required: true }) name: string;
  @Prop() age: number;
}
export const CatSchema = SchemaFactory.createForClass(Cat);

MongooseModule.forRoot(process.env.MONGO_URL);
MongooseModule.forFeature([{ name: Cat.name, schema: CatSchema }]);

constructor(@InjectModel(Cat.name) private readonly cats: Model<Cat>) {}
```

## Що обрати?

| | TypeORM | Prisma | Mongoose |
| --- | --- | --- | --- |
| Модель | класи сутностей | `schema.prisma` + згенерований клієнт | класи схем |
| Типобезпека запитів | часткова | сильна | часткова |
| Сирий SQL | query builder, `query()` | `$queryRaw` | н/д (MongoDB) |
| Міграції | генеруються із сутностей або пишуться вручну | генеруються зі схеми | не потрібні (без схеми) |
| Підходить для | класичного стилю Nest, багатьох СУБД | типобезпечного доступу до SQL, швидкого старту | документних даних, MongoDB |

Використовують також Drizzle, MikroORM, Kysely і звичайний `pg`. Частина Nest завжди однакова: покладіть клієнт у провайдер, експортуйте його з модуля, впроваджуйте.

## Тримайте базу подалі від контролерів

Контролери викликають сервіси; сервіси викликають репозиторії (або клієнт Prisma). Деякі команди йдуть далі й ховають ORM за власним інтерфейсом репозиторію — саме це ви зробите в практиці цього модуля. Ніколи не повертайте сутності ORM із секретними полями напряму: перетворюйте їх на DTO відповіді або використовуйте `@Exclude()` з `ClassSerializerInterceptor`.
