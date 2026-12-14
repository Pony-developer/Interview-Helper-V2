## Параметри та результати

Кожен параметр отримує тип. Тип результату зазвичай виводиться сам, але якщо написати його в експортованих функціях, контракт лишається стабільним:

```ts
function area(width: number, height: number): number {
  return width * height;
}

const double = (n: number) => n * 2; // result inferred: number
```

## Необов'язкові параметри та параметри за замовчуванням

```ts
function greet(name: string, greeting?: string) {
  // greeting: string | undefined
  return `${greeting ?? "Hello"}, ${name}`;
}

function paginate(items: string[], page = 1, size = 20) {
  // page and size are numbers: inferred from the defaults
  return items.slice((page - 1) * size, page * size);
}
```

Необов'язкові параметри йдуть після обов'язкових. Параметр зі значенням за замовчуванням для викликача теж необов'язковий.

## Rest-параметри

```ts
function sum(...values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
sum(1, 2, 3);

const nums = [1, 2] as const;
sum(...nums);
```

## Типи функцій

Функція — це значення, тож вона має тип. Його записують як стрілку:

```ts
type Formatter = (value: number) => string;

const asMoney: Formatter = (v) => v.toFixed(2); // v is number: inferred from the type
const asPercent: Formatter = (v) => `${v * 100}%`;
```

Коли змінна має тип, параметрам стрілкової функції анотації не потрібні: це **контекстна типізація**. Вона працює й для колбеків:

```ts
[1, 2, 3].map((n) => n.toFixed(1)); // n: number
button.addEventListener("click", (e) => e.clientX); // e: MouseEvent
```

## Функції, що повертають функції

```ts
type Rule = (price: number) => number;

function discount(percent: number): Rule {
  return (price) => price * (1 - percent / 100);
}
```

## Деструктуровані параметри

Тип пишуть після всього шаблону, а не всередині нього:

```ts
function createUser({ name, age = 18 }: { name: string; age?: number }) {
  return { name, age };
}
```

`{ name: string }` усередині шаблону перейменувало б змінну, це не тип.

## void і never як результати

```ts
function log(message: string): void {
  console.log(message);
}

function fail(message: string): never {
  throw new Error(message);
}
```

`never` каже компілятору, що код після виклику недосяжний; далі в курсі це допоможе зі звуженням типів.
