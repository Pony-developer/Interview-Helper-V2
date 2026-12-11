## Іменовані лінії

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(16px, 1fr)
    [content-start] minmax(0, 720px) [content-end]
    minmax(16px, 1fr) [full-end];
}
.page > * { grid-column: content; }
.page > .wide { grid-column: full; }
```

Назва у квадратних дужках позначає лінію. `content-start` і `content-end` разом створюють область `content`, тож досить `grid-column: content`. Це найпопулярніший спосіб розкладати статті з блоками на всю ширину.

## Спершу колонки

```css
.list {
  display: grid;
  grid-template-rows: repeat(4, auto);
  grid-auto-flow: column;
}
```

Тепер елементи заповнюють першу колонку згори вниз, потім наступну: телефонний довідник, мапа сайту.

## Розміри за вмістом

| Значення | Означає |
| --- | --- |
| `auto` | за вмістом, але розтягується, якщо є місце |
| `min-content` | найвужчий можливий |
| `max-content` | вміст в один рядок |
| `fit-content(300px)` | за вмістом, але не більше за 300px |

```css
.app { grid-template-columns: fit-content(250px) 1fr; }
```

Бічна панель завширшки з її меню, до 250px.

## Скорочення

```css
.card {
  grid-template:
    "img  title" auto
    "img  text"  1fr / 120px 1fr;
}
```

Області з висотою рядків, а ширина колонок — після скісної риски. Компактно, але важче читати: беріть, коли вже звикнете.

## Masonry

Розкладку «як у Pinterest», де елементи різної висоти заповнюють дірки, додають до CSS як частину Grid. Поки вона не працює всюди, беріть `columns` або grid із `grid-auto-flow: dense`.
