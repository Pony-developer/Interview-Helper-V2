import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const cleanCodeModule: ModuleDef = {
  slug: "clean-code",
  title: L("Clean code and refactoring", "Чистий код і рефакторинг"),
  slides: [
    lecture("readable-code", L("Code for people", "Код для людей")),
    lecture("refactoring-principles", L("Smells, refactoring and principles", "Запахи, рефакторинг і принципи")),
    jsPractice({
      slug: "command-table",
      title: L("Practice: A table instead of switch", "Практика: Таблиця замість switch"),
      starter: `function run(program) {
  let x = 0, y = 0, direction = "north";
  for (const line of program.split(";")) {
    const [name, arg] = line.trim().split(" ");
    switch (name) {
      case "forward":
        if (direction === "north") y += Number(arg);
        if (direction === "east") x += Number(arg);
        break;
      case "right":
        if (direction === "north") direction = "east";
        else direction = "north";
        break;
    }
  }
  return \`\${x},\${y} \${direction}\`;
}

for (const program of [
  "forward 3",
  "forward; right; forward 2; right; right; back",
  "left; forward 2; left; left; left; forward",
  "repeat 3 forward 2; right; repeat 2 left",
  "forward 5; left; home; back 2",
  "jump 4",
]) {
  try {
    console.log(run(program));
  } catch (e) {
    console.log(e.message);
  }
}
`,
      solution: `const DIRECTIONS = ["north", "east", "south", "west"];
const STEP = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] };

const move = (robot, distance) => {
  const [dx, dy] = STEP[DIRECTIONS[robot.turn]];
  robot.x += dx * distance;
  robot.y += dy * distance;
};

const commands = {
  forward: (robot, n = 1) => move(robot, Number(n)),
  back: (robot, n = 1) => move(robot, -Number(n)),
  left: (robot) => (robot.turn = (robot.turn + 3) % 4),
  right: (robot) => (robot.turn = (robot.turn + 1) % 4),
  home: (robot) => Object.assign(robot, { x: 0, y: 0, turn: 0 }),
  repeat: (robot, times, ...command) => {
    for (let i = 0; i < Number(times); i++) execute(robot, command);
  },
};

function execute(robot, [name, ...args]) {
  if (!Object.hasOwn(commands, name)) throw new Error(\`Unknown command: \${name}\`);
  commands[name](robot, ...args);
}

function run(program) {
  const robot = { x: 0, y: 0, turn: 0 };
  for (const line of program.split(";")) execute(robot, line.trim().split(" "));
  return \`\${robot.x},\${robot.y} \${DIRECTIONS[robot.turn]}\`;
}

for (const program of [
  "forward 3",
  "forward; right; forward 2; right; right; back",
  "left; forward 2; left; left; left; forward",
  "repeat 3 forward 2; right; repeat 2 left",
  "forward 5; left; home; back 2",
  "jump 4",
]) {
  try {
    console.log(run(program));
  } catch (e) {
    console.log(e.message);
  }
}
`,
      expectedOutput: "0,3 north\n3,1 west\n-2,1 north\n0,6 west\n0,-2 north\nUnknown command: jump\n",
    }),
    jsPractice({
      slug: "result-type",
      title: L("Practice: Errors as values", "Практика: Помилки як значення"),
      starter: `const ok = (value) => ({ map: (fn) => ok(value), then2: (fn) => ok(value), or: () => value, match: (m) => m.ok(value) });
const fail = (error) => ok(error);
const all = (results) => ok([]);

const parseAge = (text) => {
  const n = Number(text);
  return Number.isInteger(n) ? ok(n) : fail("age must be a whole number");
};
const adult = (n) => (n >= 18 ? ok(n) : fail("only for adults"));
const notEmpty = (text) => (text.trim() ? ok(text.trim()) : fail("name is required"));

function register({ name, age }) {
  // all() of the name and the adult age, then map to "Ann (30)"
  return ok("?");
}

for (const form of [{ name: " Ann ", age: "30" }, { name: "Bob", age: "12" }, { name: "Eva", age: "x" }, { name: " ", age: "x" }]) {
  console.log(register(form).match({ ok: (v) => "welcome, " + v, fail: (e) => "error: " + e }));
}
console.log(ok(2).map((x) => x * 10).or(0), fail("no").map((x) => x * 10).or(0));
let called = false;
fail("stop").then2(() => { called = true; return ok(1); });
console.log(called, all([]).or("empty"));
`,
      solution: `const ok = (value) => ({
  map: (fn) => ok(fn(value)),
  then2: (fn) => fn(value),
  or: () => value,
  match: (handlers) => handlers.ok(value),
});

const fail = (error) => {
  const self = {
    map: () => self,
    then2: () => self,
    or: (fallback) => fallback,
    match: (handlers) => handlers.fail(error),
  };
  return self;
};

const all = (results) =>
  results.reduce((acc, result) => acc.then2((values) => result.map((value) => [...values, value])), ok([]));

const parseAge = (text) => {
  const n = Number(text);
  return Number.isInteger(n) ? ok(n) : fail("age must be a whole number");
};
const adult = (n) => (n >= 18 ? ok(n) : fail("only for adults"));
const notEmpty = (text) => (text.trim() ? ok(text.trim()) : fail("name is required"));

function register({ name, age }) {
  return all([notEmpty(name), parseAge(age).then2(adult)]).map(([n, a]) => \`\${n} (\${a})\`);
}

for (const form of [{ name: " Ann ", age: "30" }, { name: "Bob", age: "12" }, { name: "Eva", age: "x" }, { name: " ", age: "x" }]) {
  console.log(register(form).match({ ok: (v) => "welcome, " + v, fail: (e) => "error: " + e }));
}
console.log(ok(2).map((x) => x * 10).or(0), fail("no").map((x) => x * 10).or(0));
let called = false;
fail("stop").then2(() => { called = true; return ok(1); });
console.log(called, all([]).or("empty"));
`,
      expectedOutput: "welcome, Ann (30)\nerror: only for adults\nerror: age must be a whole number\nerror: name is required\n20 0\nfalse []\n",
    }),
    quiz("clean-code-quiz", L("Quiz: Clean code", "Квіз: Чистий код"), [
      q(
        "naming",
        L("Which is the best name for a boolean variable?", "Яке ім'я найкраще для булевої змінної?"),
        [
          L("`data`", "`data`"),
          L("`visibleFlag2`", "`visibleFlag2`"),
          L("`isVisible`", "`isVisible`"),
          L("`notHidden`", "`notHidden`"),
        ],
        "c",
      ),
      q(
        "comment-why",
        L("Which comment is useful?", "Який коментар корисний?"),
        [
          L("`// function getUser`", "`// function getUser`"),
          L("`// const old = load();`", "`// const old = load();`"),
          L("`// add one to page`", "`// add one to page`"),
          L("`// The API starts from 1`", "`// The API starts from 1`"),
        ],
        "d",
        L("`// The API counts pages from 1, so we add one`", "`// The API counts pages from 1, so we add one`"),
      ),
      q(
        "refactor-def",
        L("What is refactoring?", "Що таке рефакторинг?"),
        [
          L("Adding new features", "Додавання нових можливостей"),
          L("Improving code inside", "Поліпшення коду зсередини"),
          L("Rewriting from scratch", "Переписування з нуля"),
          L("Fixing bugs", "Виправлення багів"),
        ],
        "b",
        L("Improving code without changing its behaviour", "Поліпшення коду без зміни його поведінки"),
      ),
      q(
        "yagni",
        L("A colleague adds five options \"just in case\". Which principle is broken?", "Колега додає п'ять параметрів «про всяк випадок». Який принцип порушено?"),
        [
          L("Liskov substitution", "Підстановка Лісков"),
          L("Encapsulation", "Інкапсуляція"),
          L("DRY", "DRY"),
          L("YAGNI", "YAGNI"),
        ],
        "d",
      ),
      q(
        "flag-arg",
        L("What is wrong with the call `saveUser(user, true, false)`?", "Що не так із викликом `saveUser(user, true, false)`?"),
        [
          L("Nothing", "Нічого"),
          L("It is unclear what the booleans mean", "Незрозуміло, що означають булеві"),
          L("Booleans are slow", "Булеві повільні"),
          L("A function can't have three parameters", "У функції не може бути трьох параметрів"),
        ],
        "b",
        L("It is unclear what the booleans mean; an object of parameters is better", "Незрозуміло, що означають булеві; кращий об'єкт параметрів"),
      ),
      q(
        "wrong-dry",
        L("Two functions look alike, but they change for different reasons. What is better?", "Дві функції схожі, але змінюються з різних причин. Що краще?"),
        [
          L("Make one a child of the other", "Зробити одну нащадком іншої"),
          L("Merge them into one with a flag", "Об'єднати в одну з прапорцем"),
          L("Leave them separate", "Лишити окремо"),
          L("Copy them a third time", "Скопіювати втретє"),
        ],
        "c",
      ),
    ]),
  ],
};
