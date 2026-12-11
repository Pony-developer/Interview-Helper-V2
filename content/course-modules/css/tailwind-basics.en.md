Tailwind is a set of small classes, each with one or two declarations. You write them right in the HTML:

```html
<a class="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700" href="#">Open</a>
```

## How to read the names

| Class | CSS |
| --- | --- |
| `p-4` `px-4` `pt-2` | padding 16px; on the sides; on top 8px (1 = 4px) |
| `m-4` `mx-auto` `-mt-2` | margins; centering; negative |
| `w-full` `max-w-sm` `h-10` | 100%; 384px; 40px |
| `flex` `flex-col` `items-center` `justify-between` | flex |
| `grid` `grid-cols-3` `col-span-2` | grid |
| `gap-4` `space-y-4` | gaps |
| `text-lg` `font-bold` `text-gray-500` | text |
| `rounded-lg` `border` `shadow-md` | decoration |
| `absolute` `inset-0` `z-10` | position |
| `w-[337px]` | any value in brackets |

## Conditions are prefixes

`hover:`, `focus-visible:`, `disabled:`, `dark:`, `md:` (from 768px), `lg:` (from 1024px), `group-hover:` (the parent with `group` is hovered), `has-checked:`. Without a prefix a class works at all sizes: Tailwind is mobile first.

```html
<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">…</div>
```

## Settings in version 4

There's no more `tailwind.config.js` by default; everything is in CSS:

```css
@import "tailwindcss";

@theme {
  --color-brand: #0b5a43;
  --font-display: "Unbounded", sans-serif;
}
```

Now there are `bg-brand`, `text-brand`, `font-display`.

## Traps

- **Don't build names from pieces**: `"bg-" + color` won't work. Tailwind searches the text of your files for complete class names.
- The order of classes in `class` doesn't matter: in `p-2 p-4` the one that's later **in the generated CSS** wins. For merging there's the `tailwind-merge` library.
- Repetition is solved by components, not by `@apply`.

This very site is built with Tailwind.
