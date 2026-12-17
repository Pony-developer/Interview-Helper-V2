## Типи, що посилаються на себе

Псевдонім типу може згадувати сам себе, якщо посилання стоїть усередині об'єкта, масиву чи умовного типу:

```ts
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

type TreeNode = { id: string; children: TreeNode[] };

type Loop = Loop | string; // error: circularly references itself
```

Дані з будь-якою глибиною вкладеності (JSON, меню, гілки коментарів, оргструктура в CRM) природно описуються саме так.

## Рекурсивні відображені типи

Вбудовані `Readonly<T>` і `Partial<T>` зачіпають лише верхній рівень. Рекурсія дає глибокі версії:

```ts
type DeepReadonly<T> = T extends (...args: any[]) => unknown
  ? T                                      // leave functions alone
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

type Settings = { theme: { mode: "light" | "dark" } };
declare const s: DeepReadonly<Settings>;
s.theme.mode = "dark"; // error: mode is read-only
```

Масиви — теж об'єкти, а відображений тип над типом масиву лишає його масивом, тож `DeepReadonly<string[]>` — це `readonly string[]`.

## Рекурсивні умовні типи

Умовний тип може викликати себе на меншому шматку свого входу: рядку, кортежі чи вкладеній властивості. Так бібліотеки типізують шляхи через крапку:

```ts
type Paths<T> = T extends object
  ? { [K in keyof T & string]: K | `${K}.${Paths<T[K]>}` }[keyof T & string]
  : never;

type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T ? PathValue<T[K], Rest> : never
  : P extends keyof T ? T[P] : never;

type P = Paths<Settings>;                   // "theme" | "theme.mode"
type V = PathValue<Settings, "theme.mode">; // "light" | "dark"
```

Читайте `Paths` так: для кожного ключа `K` — або сам `K`, або `K.` і далі шлях усередині `T[K]`; потім `[keyof T & string]` збирає значення цього об'єктного типу в одне об'єднання. Так типізовані бібліотеки форм (`register("address.city")`) та i18n (`t("errors.required")`).

Рядки теж можна обробляти символ за символом:

```ts
type TrimStart<S extends string> = S extends ` ${infer R}` ? TrimStart<R> : S;
type TrimEnd<S extends string> = S extends `${infer R} ` ? TrimEnd<R> : S;
type Trim<S extends string> = TrimStart<TrimEnd<S>>;
type T1 = Trim<"  hi  ">; // "hi"
```

## Дистрибуція і як її зупинити

Умовний тип над «голим» параметром типу застосовується до кожного члена об'єднання окремо. Зазвичай це саме те, що треба; коли ні, загорніть обидві сторони в кортеж:

```ts
type IsString<T> = T extends string ? true : false;
type A = IsString<string | number>;      // boolean (true | false)

type IsOnlyString<T> = [T] extends [string] ? true : false;
type B = IsOnlyString<string | number>;  // false
```

## Межі

Компілятор зупиняє надто глибокі інстанціювання: приблизно після сотні вкладених рівнів для більшості рекурсивних типів і приблизно після тисячі для хвостово-рекурсивних умовних типів (де рекурсивний виклик — уся гілка). Далі ви отримаєте *«Type instantiation is excessively deep and possibly infinite»*. Тримайте рекурсивні типи неглибокими, додавайте лічильник глибини, коли вхід може бути великим, і віддавайте прості типи на межі свого API. Програмування на рівні типів — інструмент для бібліотек і спільних помічників. У коді застосунку трохи вільніший тип зі зрозумілою назвою зазвичай кращий за хитрий, який ніхто не зможе налагодити.
