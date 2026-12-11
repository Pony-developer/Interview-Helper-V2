Найнаочніший спосіб зробити розкладку. Назвіть частини й «намалюйте» їх:

```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";
  min-height: 100dvh;
}
header { grid-area: head; }
aside  { grid-area: side; }
main   { grid-area: main; }
footer { grid-area: foot; }
```

Кожен рядок у лапках — це ряд, кожне слово — колонка. Повторене слово об'єднує клітинки. Крапка `.` — порожня клітинка.

Правила:

- у кожному ряду однакова кількість слів;
- область — завжди **прямокутник**: форма літери Г зробить недійсною всю властивість;
- у `grid-area` назви пишуть без лапок.

## Версія для телефона у п'ять рядків

```css
@media (max-width: 600px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-areas: "head" "main" "side" "foot";
  }
}
```

Правила дітей не змінюються зовсім. Зауважте: `side` опинився під `main`, але лише візуально.

## Накладання

Два елементи можуть стояти в одній клітинці. Так легко покласти текст на картинку без `position`:

```css
.card { display: grid; }
.card > * { grid-area: 1 / 1; }
```

Зверху той, хто пізніше в HTML; для grid-елементів `z-index` працює без `position`.
