## Custom elements

A browser lets you create your own tags without any framework:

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

- The name must contain a **hyphen**.
- **Shadow DOM** is a separate small tree: styles don't leak in or out.
- `<slot>` is the place for what stands between the tags.

Web components work in any framework, so companies use them for shared libraries of buttons and fields. For a whole application a framework is more convenient.

## Animation: CSS first

```css
.menu { transition: transform 200ms ease-out; }
.menu.hidden { transform: translateX(-100%); }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
```

JavaScript only switches a class. The last rule respects people whom motion makes dizzy.

When you need control from code, there is the Web Animations API:

```js
const animation = box.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 300, easing: "ease-out" },
);
await animation.finished;
```

## requestAnimationFrame

For games and canvas you draw each frame yourself. Compute from **time**, not from the number of frames, otherwise on a 120 Hz screen everything runs twice as fast:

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
