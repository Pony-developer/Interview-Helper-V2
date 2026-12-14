## Перевантаження

Буває, що тип результату залежить від того, що ви передаєте. **Сигнатури перевантаження** перелічують дозволені форми виклику, а одна **реалізація** обробляє їх усі:

```ts
function parse(value: string): number;
function parse(values: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

const one = parse("5");          // number
const many = parse(["1", "2"]);  // number[]
parse(5);                        // error: no overload matches
```

Правила, які варто пам'ятати:

- викликач бачить **лише сигнатури перевантаження**, ніколи сигнатуру реалізації;
- реалізація має бути сумісною з кожним перевантаженням;
- порядок важливий: найконкретніші перевантаження ставте першими.

Перш ніж писати перевантаження, перевірте, чи не досить параметра-об'єднання або узагальнення. Перевантаження потрібні, коли від аргументу залежить **результат**.

## Сигнатури виклику в об'єктах

Функція, яка ще й має властивості:

```ts
type Counter = {
  (): number;      // can be called
  reset(): void;   // and has a method
  count: number;
};
```

## Типізація this

У звичайній функції `this` залежить від того, як її викликали. Оголосіть його як фіктивний перший параметр; у JavaScript він зникне:

```ts
function onClick(this: HTMLButtonElement, e: MouseEvent) {
  this.disabled = true;
}
button.addEventListener("click", onClick);
onClick(new MouseEvent("click")); // error: 'this' context of type 'void'
```

Стрілкові функції беруть `this` ззовні й оголосити його не можуть.

## void-колбеки

Тип колбека, що повертає `void`, означає «результат ігнорують», а не «нічого не повертати»:

```ts
const ids: number[] = [];
[1, 2].forEach((n) => ids.push(n)); // fine, push returns a number
```

А от функція, **оголошена** з `: void`, повернути значення не може.

## Assertion-функції

Функція може сказати компілятору, що стає істинним після її повернення:

```ts
function assertDefined<T>(value: T, name: string): asserts value is NonNullable<T> {
  if (value == null) throw new Error(`${name} is missing`);
}

const el = document.querySelector("#app"); // Element | null
assertDefined(el, "#app");
el.textContent = "Ready";                  // Element
```

Детальніше про `asserts` і предикати типів — у модулі про безпеку під час виконання.
