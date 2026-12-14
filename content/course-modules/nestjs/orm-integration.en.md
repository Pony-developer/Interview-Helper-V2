Nest doesn't ship a database layer of its own. It integrates the popular Node.js libraries through modules, so the connection becomes a provider and repositories are injected like any service. The three you'll meet most: **TypeORM**, **Prisma** and **Mongoose**.

## TypeORM

An ORM with entity classes and decorators, a natural fit for Nest's style.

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
// app.module.ts: the connection, configured from ConfigService
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: "postgres",
    url: config.getOrThrow("DATABASE_URL"),
    autoLoadEntities: true,     // entities registered with forFeature()
    synchronize: false,         // never true in production: use migrations
  }),
});

// users.module.ts: repositories for this feature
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

`@InjectRepository(User)` is needed because `Repository<User>` is a generic type: at run time the metadata only says `Repository`, so the decorator supplies the token for the right entity.

## Prisma

A schema file and a generated, fully typed client. No entity classes.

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

Prisma's types come from the schema, so a typo in a field name is a compile error. Migrations are generated from schema changes with `prisma migrate dev`.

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

## Which one?

| | TypeORM | Prisma | Mongoose |
| --- | --- | --- | --- |
| Model | entity classes | `schema.prisma` + generated client | schema classes |
| Type safety of queries | partial | strong | partial |
| Raw SQL | query builder, `query()` | `$queryRaw` | n/a (MongoDB) |
| Migrations | generated from entities or hand-written | generated from the schema | none needed (schemaless) |
| Fits | classic Nest style, many databases | type-safe SQL access, fast onboarding | document data, MongoDB |

Drizzle, MikroORM, Kysely and plain `pg` are used too. The Nest part is always the same: put the client in a provider, export it from a module, inject it.

## Keep the database out of controllers

Controllers call services; services call repositories (or the Prisma client). Some teams go one step further and hide the ORM behind their own repository interface, which you'll do in this module's practice. Never return ORM entities with secret fields directly: map them to response DTOs or use `@Exclude()` with `ClassSerializerInterceptor`.
