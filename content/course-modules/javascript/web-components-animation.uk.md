## Власні елементи

Браузер дає створювати власні теги без жодного фреймворку:

```js
class UserCard extends HTMLElement {
  static observedAttributes = ["name"];
  #root = this.attachShadow({ mode: "open" });

  connectedCallback() { this.render(); }          // added to the page
  disconnectedCallback() { /* remove listeners */ } // removed
  attributeChangedCallback() { this.render(); }   // an attribute has changed

  render() {
    this.#root.innerHTML = `<style>b { color: green }</style><b></b><slot></slot>`;
    this.#root.querySelector("b").textContent = this.getAttribute("name");
  }
}
customElements.define("user-card", UserCard);
// <user-card name="Ann">developer</user-card>
```

- У назві має бути **дефіс**.
- **Shadow DOM** — окреме маленьке дерево: стилі не проникають ні всередину, ні назовні.
- `<slot>` — місце для того, що стоїть між тегами.

Вебкомпоненти працюють у будь-якому фреймворку, тож компанії роблять на них спільні бібліотеки кнопок і полів. Для цілого застосунку фреймворк зручніший.

## Анімація: спершу CSS

```css
.menu { transition: transform 200ms ease-out; }
.menu.hidden { transform: translateX(-100%); }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
```

JavaScript лише перемикає клас. Останнє правило зважає на людей, яким від руху паморочиться голова.

Коли треба керувати з коду, є Web Animations API:

```js
const animation = box.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 300, easing: "ease-out" },
);
await animation.finished;
```

## requestAnimationFrame

Для ігор і canvas кожен кадр малюють самі. Рахуйте від **часу**, а не від кількості кадрів, інакше на екрані 120 Гц усе піде вдвічі швидше:

```js
function animate({ duration, easing, draw }) {
  const start = performance.now();
  requestAnimationFrame(function frame(now) {
    const t = Math.min((now - start) / duration, 1);  // from 0 to 1
    draw(easing(t));
    if (t < 1) requestAnimationFrame(frame);
  });
}
const easeOut = (t) => 1 - (1 - t) ** 3;   // fast at first, then slows down
```
