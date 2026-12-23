import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { ArgumentMetadata, BadRequestException, Body, Controller, DefaultValuePipe, Get, INestApplication, Injectable, Param, ParseIntPipe, Patch, PipeTransform, Post, Query, ValidationPipe } from "@nestjs/common";
import { OmitType, PartialType } from "@nestjs/mapped-types";
import { Test } from "@nestjs/testing";
import { Type } from "class-transformer";
import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min, MinLength, ValidateNested } from "class-validator";
import request from "supertest";
`;

const CONTROLLER = `
@Controller("users")
class UsersController {
  private users = [
    { id: 1, email: "ada@example.com", name: "Ada", age: 36 },
    { id: 2, email: "grace@example.com", name: "Grace", age: 45 },
  ];

  @Get()
  findAll(@Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number) {
    return { limit, count: this.users.slice(0, limit).length };
  }

  @Post()
  create(@Body() dto: CreateUserDto) {
    const { password, ...user } = dto;
    return { isDto: dto instanceof CreateUserDto, user };
  }

  @Patch(":id")
  update(@Param("id", PositiveIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return { id, changes: dto };
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ controllers: [UsersController] }).compile();
const app = moduleRef.createNestApplication();
setupApp(app);
await app.init();
const http = request(app.getHttpServer());
const show = (label: string, res: { status: number; body: unknown }) => console.log(label, "->", res.status, res.body);

show("GET /users", await http.get("/users"));
show("GET /users?limit=1", await http.get("/users?limit=1"));
show("POST valid", await http.post("/users").send({ email: "linus@example.com", password: "correct-horse", name: "Linus", age: 30, address: { city: "Kyiv", zip: "01001" } }));
show("POST invalid", await http.post("/users").send({ email: "nope", password: "123", name: "", age: 16, address: { city: "Lviv", zip: "1" } }));
show("POST extra field", await http.post("/users").send({ email: "eve@example.com", password: "long-enough", name: "Eve", isAdmin: true }));
show("PATCH /users/1", await http.patch("/users/1").send({ name: "Ada L." }));
show("PATCH password", await http.patch("/users/1").send({ password: "new-password" }));
show("PATCH /users/0", await http.patch("/users/0").send({}));
`;

export const pipesValidationModule: ModuleDef = {
  slug: "pipes-validation",
  title: L("Pipes and validation", "Пайпи та валідація"),
  slides: [
    lecture("pipes", L("Pipes: transforming and checking input", "Пайпи: перетворення й перевірка вхідних даних")),
    lecture("validation-dto", L("Validating DTOs with ValidationPipe and class-validator", "Валідація DTO з ValidationPipe і class-validator")),
    nestPractice({
      slug: "signup-validation",
      title: L("Practice: Validate a sign-up API", "Практика: Валідація API реєстрації"),
      starter: `${HEAD}
// TODO: add the validation rules
class AddressDto {
  city: string;
  zip: string;
}

class CreateUserDto {
  email: string;
  password: string;
  name: string;
  age?: number;
  address?: AddressDto;
}

// TODO: every field of CreateUserDto except password, all optional
class UpdateUserDto {}

@Injectable()
class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    // TODO: return the number, or throw a 400 "<parameter name> must be a positive integer"
    return value as unknown as number;
  }
}
${CONTROLLER}
function setupApp(app: INestApplication) {
  // TODO: validate every body: strip nothing silently, reject unknown fields, turn bodies into DTO instances
}
${CHECKS}`,
      solution: `${HEAD}
class AddressDto {
  @IsString()
  @IsNotEmpty()
  city: string;

  @Matches(/^\\d{5}$/)
  zip: string;
}

class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  name: string;

  @IsOptional()
  @IsInt()
  @Min(18)
  age?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;
}

class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ["password"] as const)) {}

@Injectable()
class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const n = Number(value);
    if (!Number.isInteger(n) || n <= 0) throw new BadRequestException(metadata.data + " must be a positive integer");
    return n;
  }
}
${CONTROLLER}
function setupApp(app: INestApplication) {
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
}
${CHECKS}`,
      expectedOutput: "GET /users -> 200 { limit: 10, count: 2 }\nGET /users?limit=1 -> 200 { limit: 1, count: 1 }\nPOST valid -> 201 {\n  isDto: true,\n  user: {\n    email: 'linus@example.com',\n    name: 'Linus',\n    age: 30,\n    address: { city: 'Kyiv', zip: '01001' }\n  }\n}\nPOST invalid -> 400 {\n  message: [\n    'email must be an email',\n    'password must be longer than or equal to 8 characters',\n    'name should not be empty',\n    'age must not be less than 18',\n    'address.zip must match /^\\\\d{5}$/ regular expression'\n  ],\n  error: 'Bad Request',\n  statusCode: 400\n}\nPOST extra field -> 400 {\n  message: [ 'property isAdmin should not exist' ],\n  error: 'Bad Request',\n  statusCode: 400\n}\nPATCH /users/1 -> 200 { id: 1, changes: { name: 'Ada L.' } }\nPATCH password -> 400 {\n  message: [ 'property password should not exist' ],\n  error: 'Bad Request',\n  statusCode: 400\n}\nPATCH /users/0 -> 400 {\n  message: 'id must be a positive integer',\n  error: 'Bad Request',\n  statusCode: 400\n}\n",
    }),
    quiz("pipes-quiz", L("Quiz: Pipes and validation", "Квіз: Пайпи та валідація"), [
      q(
        "pipe-when",
        L("When does a pipe run?", "Коли виконується пайп?"),
        [
          L("After the handler, on the value it returns", "Після обробника, над значенням, яке він повернув"),
          L("Right before the handler, on each argument", "Безпосередньо перед обробником, для кожного аргументу"),
          L("Before middleware", "Перед middleware"),
          L("Only when an exception is thrown", "Лише коли кинуто виняток"),
        ],
        "b",
        L("Right before the handler, on each argument, after guards and the \"before\" part of interceptors", "Безпосередньо перед обробником, над кожним аргументом, після гардів і частини інтерсепторів «до»"),
      ),
      q(
        "whitelist",
        L(
          "`new ValidationPipe({ whitelist: true })` receives `{ \"name\": \"Tom\", \"isAdmin\": true }` for a DTO that only declares `name` with a validator. What does the handler get?",
          "`new ValidationPipe({ whitelist: true })` отримує `{ \"name\": \"Tom\", \"isAdmin\": true }` для DTO, де оголошено лише `name` з валідатором. Що отримає обробник?",
        ),
        [
          L("`{ name: \"Tom\", isAdmin: true }`", "`{ name: \"Tom\", isAdmin: true }`"),
          L("`{ name: \"Tom\" }`", "`{ name: \"Tom\" }`"),
          L("A 400 error", "Помилку 400"),
          L("`{}`", "`{}`"),
        ],
        "b",
        L("`{ name: \"Tom\" }`: properties without validation decorators are stripped", "`{ name: \"Tom\" }`: властивості без декораторів валідації вирізаються"),
      ),
      q(
        "transform",
        L("What does `transform: true` change in ValidationPipe?", "Що змінює `transform: true` у ValidationPipe?"),
        [
          L("The handler gets a DTO instance", "Обробник отримує екземпляр DTO"),
          L("It translates error messages", "Він перекладає повідомлення про помилки"),
          L("It compresses the response", "Він стискає відповідь"),
          L("It disables validation", "Він вимикає валідацію"),
        ],
        "a",
        L("The handler receives an instance of the DTO class, and primitive params like `id: number` are converted", "Обробник отримує екземпляр класу DTO, а примітивні параметри на кшталт `id: number` перетворюються"),
      ),
      q(
        "nested",
        L("A DTO has `address: AddressDto` with its own validators, but invalid addresses pass. What's missing?", "DTO має `address: AddressDto` з власними валідаторами, але некоректні адреси проходять. Чого бракує?"),
        [
          L("`@ValidateNested()` and `@Type()`", "`@ValidateNested()` і `@Type()`"),
          L("`@Injectable()` on AddressDto", "`@Injectable()` на AddressDto"),
          L("`forbidNonWhitelisted: true`", "`forbidNonWhitelisted: true`"),
          L("Nothing: nested objects are always validated", "Нічого: вкладені об'єкти перевіряються завжди"),
        ],
        "a",
        L("`@ValidateNested()` and `@Type(() => AddressDto)` on the property", "`@ValidateNested()` і `@Type(() => AddressDto)` на властивості"),
      ),
      q(
        "interface-dto",
        L("`@Body() dto: CreateCatDto` where `CreateCatDto` is an **interface**, with a global ValidationPipe. What happens to invalid bodies?", "`@Body() dto: CreateCatDto`, де `CreateCatDto` — **інтерфейс**, із глобальним ValidationPipe. Що станеться з некоректними тілами?"),
        [
          L("They're rejected with 400", "Їх буде відхилено з 400"),
          L("They pass unchecked", "Вони проходять без перевірки"),
          L("Nest fails at startup", "Nest упаде під час запуску"),
          L("The interface is converted to a class", "Інтерфейс буде перетворено на клас"),
        ],
        "b",
        L("They pass unchecked: the metatype is `Object`, so ValidationPipe has nothing to validate against", "Вони проходять без перевірки: метатип — `Object`, тож ValidationPipe немає з чим порівнювати"),
      ),
      q(
        "partial-type",
        L("What does `class UpdateCatDto extends PartialType(CreateCatDto) {}` give you?", "Що дає `class UpdateCatDto extends PartialType(CreateCatDto) {}`?"),
        [
          L("The same fields, all optional", "Ті самі поля, але необов'язкові"),
          L("An empty class", "Порожній клас"),
          L("The same class under another name", "Той самий клас під іншою назвою"),
          L("A DTO without validation", "DTO без валідації"),
        ],
        "a",
        L("The same fields and validation rules, each made optional", "Ті самі поля й правила валідації, кожне з яких стає необов'язковим"),
      ),
    ]),
  ],
};
