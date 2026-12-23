import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ controllers: [NotesController] }).compile();
const app = moduleRef.createNestApplication();
await app.init();
const http = request(app.getHttpServer());

async function call(method: "get" | "post" | "delete", path: string, body?: object) {
  const res = await (body ? http[method](path).send(body) : http[method](path));
  console.log(method.toUpperCase(), path, "->", res.status, res.text ? res.body : "(empty)");
  return res;
}

const list = await call("get", "/notes?tag=work");
console.log("X-Total-Count:", list.headers["x-total-count"]);
await call("get", "/notes/2");
await call("get", "/notes/42");
await call("get", "/notes/abc");
await call("post", "/notes", { title: "Buy milk", tag: "home" });
await call("get", "/notes/latest");
await call("delete", "/notes/1");
await call("get", "/notes");
`;

export const controllersModule: ModuleDef = {
  slug: "controllers",
  title: L("Controllers and routing", "Контролери та маршрутизація"),
  slides: [
    lecture("routing", L("Routes: paths, parameters, status codes and headers", "Маршрути: шляхи, параметри, коди статусу та заголовки")),
    lecture("request-data", L("Reading the request: params, query, body, headers and DTOs", "Читаємо запит: параметри, query, тіло, заголовки та DTO")),
    nestPractice({
      slug: "notes-controller",
      title: L("Practice: A notes controller", "Практика: Контролер нотаток"),
      starter: `import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Post, Query, Res } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { Response } from "express";

type Note = { id: number; title: string; tag: string };

@Controller("notes")
class NotesController {
  private notes: Note[] = [
    { id: 1, title: "Plan the sprint", tag: "work" },
    { id: 2, title: "Call mom", tag: "home" },
    { id: 3, title: "Review the PR", tag: "work" },
  ];
  private nextId = 4;

  // TODO: filter by ?tag= when it is given, and set the X-Total-Count header to the number of notes returned
  @Get()
  findAll() {
    return this.notes;
  }

  // TODO: 404 "Note <id> not found" for an unknown id, 400 for an id that isn't a number
  @Get(":id")
  findOne(@Param("id") id: number) {
    return this.notes.find((n) => n.id === id);
  }

  // TODO: GET /notes/latest returns the last note. Why does it never get called?
  @Get("latest")
  latest() {
    return null;
  }

  // TODO: create a note from the body { title, tag } with the next id and return it
  @Post()
  create() {
    return {};
  }

  // TODO: delete the note and answer 204 No Content
  @Delete(":id")
  remove() {}
}
${CHECKS}`,
      solution: `import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Post, Query, Res } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { Response } from "express";

type Note = { id: number; title: string; tag: string };

@Controller("notes")
class NotesController {
  private notes: Note[] = [
    { id: 1, title: "Plan the sprint", tag: "work" },
    { id: 2, title: "Call mom", tag: "home" },
    { id: 3, title: "Review the PR", tag: "work" },
  ];
  private nextId = 4;

  @Get()
  findAll(@Query("tag") tag: string | undefined, @Res({ passthrough: true }) res: Response) {
    const found = tag ? this.notes.filter((n) => n.tag === tag) : this.notes;
    res.header("X-Total-Count", String(found.length));
    return found;
  }

  // Static paths go before parameterized ones: otherwise ":id" catches "latest".
  @Get("latest")
  latest() {
    return this.notes[this.notes.length - 1];
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    const note = this.notes.find((n) => n.id === id);
    if (!note) throw new NotFoundException("Note " + id + " not found");
    return note;
  }

  @Post()
  create(@Body() body: { title: string; tag: string }) {
    const note = { id: this.nextId++, title: body.title, tag: body.tag };
    this.notes.push(note);
    return note;
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", ParseIntPipe) id: number) {
    this.notes = this.notes.filter((n) => n.id !== id);
  }
}
${CHECKS}`,
      expectedOutput: "GET /notes?tag=work -> 200 [\n  { id: 1, title: 'Plan the sprint', tag: 'work' },\n  { id: 3, title: 'Review the PR', tag: 'work' }\n]\nX-Total-Count: 2\nGET /notes/2 -> 200 { id: 2, title: 'Call mom', tag: 'home' }\nGET /notes/42 -> 404 { message: 'Note 42 not found', error: 'Not Found', statusCode: 404 }\nGET /notes/abc -> 400 {\n  message: 'Validation failed (numeric string is expected)',\n  error: 'Bad Request',\n  statusCode: 400\n}\nPOST /notes -> 201 { id: 4, title: 'Buy milk', tag: 'home' }\nGET /notes/latest -> 200 { id: 4, title: 'Buy milk', tag: 'home' }\nDELETE /notes/1 -> 204 (empty)\nGET /notes -> 200 [\n  { id: 2, title: 'Call mom', tag: 'home' },\n  { id: 3, title: 'Review the PR', tag: 'work' },\n  { id: 4, title: 'Buy milk', tag: 'home' }\n]\n",
    }),
    quiz("controllers-quiz", L("Quiz: Controllers and routing", "Квіз: Контролери та маршрутизація"), [
      q(
        "route-order",
        L(
          "A controller declares `@Get(\":id\")` first and `@Get(\"stats\")` below it. What happens on `GET /cats/stats`?",
          "Контролер оголошує спершу `@Get(\":id\")`, а нижче `@Get(\"stats\")`. Що станеться на `GET /cats/stats`?",
        ),
        [
          L("Nest picks the most specific route, `stats`", "Nest обере найконкретніший маршрут, `stats`"),
          L("The `:id` handler runs with id = \"stats\"", "Виконається обробник `:id` з id = \"stats\""),
          L("Nest fails at startup because the routes conflict", "Nest не запуститься через конфлікт маршрутів"),
          L("The response is 404", "Відповідь буде 404"),
        ],
        "b",
        L("The `:id` handler runs with id = \"stats\", because routes match in declaration order", "Виконається обробник `:id` з id = \"stats\", бо маршрути зіставляються в порядку оголошення"),
      ),
      q(
        "param-type",
        L("`findOne(@Param(\"id\") id: number)` without a pipe. What is `typeof id` on `GET /cats/5`?", "`findOne(@Param(\"id\") id: number)` без пайпа. Яким буде `typeof id` на `GET /cats/5`?"),
        [L("\"number\"", "\"number\""), L("\"string\"", "\"string\""), L("\"undefined\"", "\"undefined\""), L("\"object\"", "\"object\"")],
        "b",
      ),
      q(
        "http-code",
        L("How do you make a `DELETE` handler answer `204 No Content`?", "Як змусити обробник `DELETE` відповідати `204 No Content`?"),
        [
          L("Return the number 204", "Повернути число 204"),
          L("Add `@HttpCode(204)`", "Додати `@HttpCode(204)`"),
          L("Throw `new HttpException(\"\", 204)`", "Кинути `new HttpException(\"\", 204)`"),
          L("Nothing: DELETE is 204 by default", "Нічого: DELETE за замовчуванням дає 204"),
        ],
        "b",
        L("Add `@HttpCode(204)` (or `HttpStatus.NO_CONTENT`)", "Додати `@HttpCode(204)` (або `HttpStatus.NO_CONTENT`)"),
      ),
      q(
        "res-passthrough",
        L(
          "You inject `@Res() res` to set a header and keep returning objects. The request hangs. Why?",
          "Ви впроваджуєте `@Res() res`, щоб задати заголовок, і далі повертаєте об'єкти. Запит зависає. Чому?",
        ),
        [
          L("Headers can't be set in Nest", "У Nest не можна задавати заголовки"),
          L("Nest no longer sends the return value", "Nest більше не надсилає повернене значення"),
          L("`@Res()` only works with Fastify", "`@Res()` працює лише з Fastify"),
          L("The handler must be async", "Обробник має бути async"),
        ],
        "b",
        L("With `@Res()` you take over the response, so Nest no longer sends the return value; use `@Res({ passthrough: true })`", "З `@Res()` ви берете відповідь на себе, і Nest більше не надсилає повернене значення; використайте `@Res({ passthrough: true })`"),
      ),
      q(
        "dto",
        L("Why do Nest projects describe request bodies with DTO **classes** rather than interfaces?", "Чому в проєктах на Nest тіла запитів описують **класами** DTO, а не інтерфейсами?"),
        [
          L("Classes are faster", "Класи швидші"),
          L("Classes exist at run time", "Класи існують під час виконання"),
          L("Interfaces can't have optional properties", "Інтерфейси не можуть мати необов'язкових властивостей"),
          L("Nest forbids interfaces", "Nest забороняє інтерфейси"),
        ],
        "b",
        L("Classes exist at run time, so ValidationPipe and Swagger can read their metadata; interfaces are erased", "Класи існують під час виконання, тож ValidationPipe і Swagger можуть читати їхні метадані; інтерфейси стираються"),
      ),
      q(
        "query-array",
        L("What does `@Query(\"tag\") tag` receive on `GET /notes?tag=a&tag=b`?", "Що отримає `@Query(\"tag\") tag` на `GET /notes?tag=a&tag=b`?"),
        [L("\"a\"", "\"a\""), L("\"b\"", "\"b\""), L("[\"a\", \"b\"]", "[\"a\", \"b\"]"), L("\"a,b\"", "\"a,b\"")],
        "c",
      ),
    ]),
  ],
};
