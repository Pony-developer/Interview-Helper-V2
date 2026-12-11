## Читання результату

| У JavaScript | Що дає |
| --- | --- |
| `el.style.color` | лише те, що в атрибуті `style` |
| `getComputedStyle(el).color` | остаточне значення після каскаду |
| `el.getBoundingClientRect()` | місце й розмір на екрані, з трансформаціями |
| `el.offsetWidth` | ширина з padding і рамкою |
| `el.clientWidth` | ширина без рамки та смуги прокрутки |
| `el.scrollWidth` | ширина вмісту, навіть схованого |

Тож «чи обрізано текст?» — це `el.scrollWidth > el.clientWidth`.

## Layout thrashing

Браузер відкладає перерахунок, доки він не знадобиться. Але читання розміру змушує рахувати **просто зараз**:

```js
// slow: write, read, write, read…
for (const box of boxes) {
  box.style.width = box.parentElement.offsetWidth / 2 + "px";
}

// fast: read everything first, then write
const widths = boxes.map((b) => b.parentElement.offsetWidth);
boxes.forEach((b, i) => (b.style.width = widths[i] / 2 + "px"));
```

## Умови та події

```js
const dark = matchMedia("(prefers-color-scheme: dark)");
dark.addEventListener("change", (e) => setTheme(e.matches));

new ResizeObserver(([entry]) => draw(entry.contentRect.width)).observe(chart);

el.addEventListener("transitionend", () => el.remove());
```

- `matchMedia` — медіазапит у скрипті: не треба повторювати точку зламу числом у `resize`.
- `ResizeObserver` стежить за розміром **елемента**. Це контейнерний запит для JavaScript, зручний для графіків.
- `transitionend` і `animationend` кажуть, коли рух закінчився. Якщо рух вимкнено (`prefers-reduced-motion`), події не буде, тож не чіпляйте на неї важливого. Надійніше `Promise.all(el.getAnimations().map((a) => a.finished))`.

## А чи можна без JavaScript?

Питайте себе щоразу. Акордеони (`details`), меню (`popover`), вкладки (`:checked`), каруселі (`scroll-snap`), липкі шапки й реакція на дитину (`:has()`) його вже не потребують.
