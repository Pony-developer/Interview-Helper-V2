Bootstrap is a set of ready components: buttons, menus, forms, windows. Power Pages sites are built on it, so a Dynamics developer meets it sooner or later.

## The 12-column grid

```html
<div class="container">
  <div class="row">
    <div class="col-12 col-md-6 col-lg-4">…</div>
    <div class="col-12 col-md-6 col-lg-8">…</div>
  </div>
</div>
```

A row is 12 parts wide. `col-md-6` means "half of the row from 768px up". On a phone it's `col-12`, the full width. There must always be three levels: container → row → column.

| | Bootstrap 5 | Bootstrap 3 (old portals) |
| --- | --- | --- |
| phone | `col-` | `col-xs-` |
| from 576 | `col-sm-` | |
| from 768 | `col-md-` | `col-sm-` |
| from 992 | `col-lg-` | `col-md-` |
| from 1200 | `col-xl-` | `col-lg-` |

## Components and utilities

```html
<a class="btn btn-primary">Send</a>
<div class="alert alert-warning">Check the form</div>
<span class="badge text-bg-success">Active</span>
<div class="d-flex justify-content-between align-items-center gap-3 p-3 mb-4">…</div>
```

Spacing goes from 0 to 5: `p-3` is 16px, `mb-4` is 24px. `ms`/`me` are left and right ("start", "end").

## How to restyle it

Bootstrap 5 is built on variables. Change them rather than fight with selectors:

```css
:root { --bs-body-font-family: "Segoe UI", sans-serif; }

.btn-primary {
  --bs-btn-bg: #742774;
  --bs-btn-border-color: #742774;
  --bs-btn-hover-bg: #5a1e5a;
}
```

This also recolors hover and disabled states, without a single `!important`.

Power Pages' own templates add classes such as `.entity-grid`, `.crmEntityFormView` and `.cell`. Style them carefully and only within your page: they're used on the whole site.

## Tailwind or Bootstrap?

Bootstrap gives you a **ready look** quickly. Tailwind gives you **building blocks** for a look of your own.
