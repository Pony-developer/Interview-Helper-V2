An Angular template:

```html
<h2>{{ title }}</h2>
@if (tents.length) {
  <ul>
    @for (t of tents; track t.id) {
      <li [class.sale]="t.sale">
        <a [href]="'/tents/' + t.id">{{ t.name }}</a>
      </li>
    } @empty {
      <li>Nothing</li>
    }
  </ul>
}
<button [disabled]="!ready" [attr.aria-busy]="true">Load</button>
```

The data: `title = "Tents"`, `tents = [{id: 1, name: "Nova", sale: true}, {id: 2, name: "Luna", sale: false}]`, `ready = false`. What HTML will there be?
