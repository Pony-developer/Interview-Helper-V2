Сторінка народжується, живе, іноді засинає і зникає. Кожна мить має свою подію, і найчастіші помилки тут дві: код запустили **зарано** або дані зберегли **запізно**.

## Народження

| Подія | Що вже є |
| --- | --- |
| `document`: `DOMContentLoaded` | увесь HTML розібрано, скрипти з `defer` виконано |
| `window`: `load` | ще й картинки, стилі, фрейми |

```js
function ready(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();                    // too late to wait: the tree is ready
  }
}
```

Перевірка `readyState` (`loading` → `interactive` → `complete`) потрібна скриптам, що можуть завантажитися пізно, наприклад із `async`. Обробник події, яка вже минула, не спрацює ніколи.

## defer, async чи module

| | Блокує розбір HTML | Порядок | Стосовно `DOMContentLoaded` |
| --- | --- | --- | --- |
| `<script>` | так | як написано | подія чекає на нього |
| `defer` | ні | як написано | подія чекає на нього |
| `async` | ні | хто перший завантажився | незалежні |
| `type="module"` | ні | як `defer` | подія чекає на нього |

Скрипт, вставлений через `document.createElement("script")`, поводиться як `async`. Щоб зберегти порядок, поставте `script.async = false`.

## Чи завантажився ресурс

```js
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(script);
    script.onerror = () => reject(new Error(`failed: ${src}`));
    document.head.append(script);
  });
}
```

`load` та `error` на елементах **не спливають**. Зловити їх на `document` можна лише на фазі занурення: `addEventListener("error", fn, true)`. Для картинок є готовий проміс: `await img.decode()`.

## Сон

Коли людина перемикає вкладку, таймери сповільнюються, а на телефоні сторінку можуть просто вивантажити без жодної події. Тому останній надійний момент — `visibilitychange`:

```js
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    navigator.sendBeacon("/analytics", JSON.stringify(collectStats()));
  }
});
```

`sendBeacon` ставить невеликий запит у чергу браузера: він піде, навіть якщо сторінку вже закрито. Те саме робить `fetch(url, { method: "POST", body, keepalive: true })`. Звичайний `fetch` буде перервано.

## Прощання

```js
const warn = (event) => event.preventDefault();   // shows the browser's own question
form.addEventListener("input", () => window.addEventListener("beforeunload", warn), { once: true });
form.addEventListener("submit", () => window.removeEventListener("beforeunload", warn));
```

- Свого тексту показати не можна: браузер має стандартний, бо власні тексти використовували шахраї.
- Питання з'явиться, лише якщо людина щось робила на сторінці.
- Додавайте обробник **лише коли є що втрачати**: незбережені зміни.

Події `unload` уникайте: вона ненадійна, а браузери поступово від неї відмовляються.

## Повернення з кешу

Після кнопки «Назад» браузер може показати збережену **живу** сторінку (bfcache): JavaScript не запускається заново, `load` немає. Якщо дані могли застаріти:

```js
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshCart();
});
```

Обробник `unload` позбавляє сторінку цього швидкого повернення в більшості браузерів. Ще одна причина обійтися без нього.

Докладніше: [DOMContentLoaded, load, beforeunload, unload](https://uk.javascript.info/onload-ondomcontentloaded), [Скрипти: async, defer](https://uk.javascript.info/script-async-defer).
