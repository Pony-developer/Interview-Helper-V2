You don't need talent to make a tidy interface. Five rules are enough.

## 1. Spacing from a scale

Don't invent numbers. Take multiples of 4 or 8: `4, 8, 12, 16, 24, 32, 48, 64`.

```css
:root { --s1: 4px; --s2: 8px; --s3: 16px; --s4: 24px; --s5: 48px; }
```

## 2. Closeness = relation

What belongs together stands close. The space **inside** a group is smaller than the space **between** groups. A heading must be closer to its own text than to the previous one. This is the most common beginner's mistake.

```css
h2 { margin-block: 48px 12px; }
```

## 3. One main thing

There should be one main button on a screen. Emphasis comes from size, weight, color and space; don't use everything at once. Easier than making the main thing louder is making the rest **quieter**: gray text, no borders.

| Button | Look |
| --- | --- |
| primary | filled |
| secondary | outline |
| tertiary | just text |

## 4. Few colors and sizes

One brand color, 5–9 grays, and green, yellow and red for states. Two weights (400 and 600–700). Four or five font sizes: `14, 16, 20, 28, 40`.

## 5. Alignment

Everything must stand on invisible lines. Left-align text; center only short things. Numbers go to the right. One ragged edge spoils a whole page.

## A test

Squint at the page. Is the main thing still visible? Can you see the groups? If it's a gray mush, add space.
