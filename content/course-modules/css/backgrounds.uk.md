```css
.hero {
  background-color: navy;
  background-image: url("city.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

| `background-size` | Результат |
| --- | --- |
| `cover` | заповнює всю коробку, зайве обрізається |
| `contain` | картинку видно повністю, може лишитися порожнє місце |
| `200px auto` | точний розмір |

У скороченні розмір іде після скісної риски: `background: url(city.jpg) center / cover no-repeat navy`. Воно **скидає** все, чого ви не вказали, тож `background-size` пишіть після нього, а не до.

Тло — для прикраси. Якщо картинка має зміст, беріть `<img>` з `alt`.

## Градієнти

Градієнт — це зображення, яке малює браузер:

```css
.a { background: linear-gradient(90deg, tomato, gold); }
.b { background: radial-gradient(circle at top, white, skyblue); }
.c { background: conic-gradient(tomato 0 25%, gold 0 60%, teal 0); }
```

Лінійний іде в напрямку (`to right`, `45deg`), радіальний — від центра, конічний — навколо нього (готова кругова діаграма).

Поставте два кольори в **одну** точку, і межа стане різкою. Так роблять смуги:

```css
.stripes {
  background: repeating-linear-gradient(45deg, gold 0 10px, black 10px 20px);
}
```

## Кілька шарів

Тла перелічують через кому, **перше — зверху**. Класика: затемнити фото, щоб текст читався:

```css
.hero {
  background:
    linear-gradient(rgb(0 0 0 / 60%), rgb(0 0 0 / 60%)),
    url("city.jpg") center / cover;
}
```

## Текст із градієнтом

```css
h1 {
  background: linear-gradient(90deg, tomato, purple);
  background-clip: text;
  color: transparent;
}
```
