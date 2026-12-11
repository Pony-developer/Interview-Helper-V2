## Фільтри

```css
.photo { filter: grayscale(1) contrast(1.2); }
.photo:hover { filter: none; }
.glass {
  background: rgb(255 255 255 / 20%);
  backdrop-filter: blur(12px);
}
```

`filter` змінює сам елемент: `blur`, `brightness`, `contrast`, `grayscale`, `saturate`, `hue-rotate`, `drop-shadow`. `backdrop-filter` змінює те, що **позаду**: так роблять матове скло. Тло має бути напівпрозорим, інакше нема крізь що дивитися.

`mix-blend-mode: multiply` змішує елемент із тим, що під ним, як у Photoshop.

## clip-path: вирізати форму

```css
.hex { clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
.circle { clip-path: circle(40%); }
.slant { clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%); }
```

Точки обходять фігуру: x — зліва, y — згори. Вирізаного не видно, і воно не клікається. Два багатокутники з однаковою кількістю точок плавно переходять один в одного.

## mask: прозорість із картинки

```css
.fade { mask-image: linear-gradient(black 70%, transparent); }
```

Де маска прозора, елемента не видно. Так текст «тане» внизу. У маски м'які краї, у `clip-path` — різкі.

## Трикутник із рамок

Класика співбесід. Рамки сходяться під кутом, тож за нульового розміру кожна — трикутник. Лишіть одну:

```css
.arrow {
  width: 0;
  height: 0;
  border: 10px solid transparent;
  border-bottom-color: black;
}
```

Сьогодні простіше `clip-path: polygon(50% 0, 100% 100%, 0 100%)`.
