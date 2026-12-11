Для плавної картинки браузер має малювати 60 кадрів на секунду: по 16ms на кожен. Кадр проходить кроки:

1. **Style**: які правила діють;
2. **Layout**: розміри й розташування;
3. **Paint**: малювання пікселів;
4. **Composite**: складання шарів на відеокарті.

| Ви змінюєте | Роботи |
| --- | --- |
| `width`, `top`, `margin`, `font-size` | layout + paint + composite |
| `color`, `background`, `box-shadow` | paint + composite |
| `transform`, `opacity` | **лише composite** |

Тож рухайте через `transform: translate`, а не `left`; змінюйте розмір через `scale`, а не `width`.

## will-change

`will-change: transform` попереджає браузер, і той кладе елемент на окремий шар. Не ставте його всюди: кожен шар займає пам'ять. Це крайній засіб.

## Анімації прокрутки без JavaScript

```css
.progress {
  transform-origin: left;
  animation: grow linear;
  animation-timeline: scroll();
}
@keyframes grow { from { scale: 0 1; } to { scale: 1 1; } }

.photo {
  animation: appear linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}
```

`scroll()` прив'язує поступ до прокрутки: смужка читання. `view()` — до проходження елемента через вікно. Пишіть `animation-timeline` **після** `animation`, бо вона його скидає. Підтримують Chrome і Safari; загорніть у `@supports (animation-timeline: scroll())`.

## View transitions

Для плавного переходу між сторінками досить одного правила:

```css
@view-transition { navigation: auto; }
.photo { view-transition-name: hero; }
```

Браузер фотографує стару й нову сторінку та плавно міняє їх, а елементи з однаковим ім'ям «перелітають» з місця на місце.
