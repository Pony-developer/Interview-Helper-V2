Елемент має показувати, що його можна натиснути, що його натискають і що він недоступний.

| Псевдоклас | Коли |
| --- | --- |
| `:hover` | наведено мишу |
| `:focus` | має фокус (від кліка чи Tab) |
| `:focus-visible` | має фокус, **і** його варто показати (з клавіатури) |
| `:focus-within` | фокус у нього або всередині |
| `:active` | натискається просто зараз |
| `:disabled` | вимкнений |
| `:visited` | посилання, яке вже відкривали |

Специфічність у них однакова, тож важливий порядок. Запам'ятайте **LVHFA**: `:link`, `:visited`, `:hover`, `:focus`, `:active`.

```css
.btn { background: seagreen; color: white; cursor: pointer; }
.btn:hover { background: green; }
.btn:focus-visible { outline: 3px solid gold; outline-offset: 2px; }
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
```

## Ніколи просто не прибирайте outline

`outline: none` без заміни робить сайт непридатним для клавіатури: людина тисне Tab і не бачить, де вона. Не подобається кільце після кліка мишею? Для цього і є `:focus-visible`: воно з'являється, лише коли потрібне.

## Hover на телефонах

На сенсорному екрані `:hover` «прилипає» після дотику. Не ховайте за ним нічого важливого, а гарні ефекти обгортайте:

```css
@media (hover: hover) {
  .card:hover { translate: 0 -4px; }
}
```

## Батьки реагують на дітей

```css
.field:focus-within { border-color: teal; }
form:has(:invalid) .submit { opacity: 0.5; }
.card:has(> img) { padding: 0; }
```

`:has()` зазирає всередину: «форма, у якій є хибне поле». А ще — на сусідів: `label:has(+ input:required)::after { content: " *" }`.
