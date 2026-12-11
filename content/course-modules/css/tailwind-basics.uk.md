Tailwind — це набір дрібних класів, у кожному одне-два оголошення. Їх пишуть прямо в HTML:

```html
<a class="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700" href="#">Open</a>
```

## Як читати імена

| Клас | CSS |
| --- | --- |
| `p-4` `px-4` `pt-2` | padding 16px; з боків; зверху 8px (1 = 4px) |
| `m-4` `mx-auto` `-mt-2` | відступи; центрування; від'ємний |
| `w-full` `max-w-sm` `h-10` | 100%; 384px; 40px |
| `flex` `flex-col` `items-center` `justify-between` | flex |
| `grid` `grid-cols-3` `col-span-2` | grid |
| `gap-4` `space-y-4` | проміжки |
| `text-lg` `font-bold` `text-gray-500` | текст |
| `rounded-lg` `border` `shadow-md` | оздоблення |
| `absolute` `inset-0` `z-10` | позиціонування |
| `w-[337px]` | будь-яке значення у дужках |

## Умови — це префікси

`hover:`, `focus-visible:`, `disabled:`, `dark:`, `md:` (від 768px), `lg:` (від 1024px), `group-hover:` (наведено батька з `group`), `has-checked:`. Без префікса клас діє за всіх розмірів: Tailwind — mobile first.

```html
<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">…</div>
```

## Налаштування у версії 4

Файлу `tailwind.config.js` типово вже немає, усе в CSS:

```css
@import "tailwindcss";

@theme {
  --color-brand: #0b5a43;
  --font-display: "Unbounded", sans-serif;
}
```

Тепер є `bg-brand`, `text-brand`, `font-display`.

## Пастки

- **Не складайте імен із частин**: `"bg-" + color` не спрацює. Tailwind шукає в тексті файлів повні імена класів.
- Порядок класів у `class` не важливий: у `p-2 p-4` перемагає той, що пізніше **у згенерованому CSS**. Для злиття є бібліотека `tailwind-merge`.
- Повтори розв'язують компонентами, а не `@apply`.

Саме цей сайт зроблено на Tailwind.
