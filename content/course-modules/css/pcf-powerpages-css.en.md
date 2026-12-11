## PCF: you're not alone on the page

A PCF control isn't in an iframe. Its CSS is added to the **form's own page**, so `button { color: red }` repaints all of Dynamics. Every rule must be limited to your control.

Connect the file in the manifest:

```html
<resources>
  <code path="index.ts" order="1" />
  <css path="css/RatingControl.css" order="1" />
</resources>
```

The platform puts the class `Namespace.ControlName` on the control's container. A dot in a class name must be escaped with a backslash:

```css
.Contoso\.RatingControl .star { color: gold; }
.Contoso\.RatingControl .star:hover { scale: 1.2; }
```

Or give your own root element a long unique class such as `contoso-rating`.

**Size.** Media queries know the window's width, but your control gets only a part of the form. Use container queries, or call `context.mode.trackContainerResize(true)` and read `context.mode.allocatedWidth`.

**Look.** Microsoft's design system is **Fluent UI**. With its React components you get the right colors, focus and themes for free. If you write CSS by hand, take the form's theme from `context.fluentDesignLanguage` instead of fixed colors: the user may have a different theme.

**States.** A field may be read-only or hidden by security: check `context.mode.isControlDisabled` and style that state too.

## Power Pages

Public sites based on Dataverse. They're built on **Bootstrap** (version 5 on new sites, version 3 on old ones): know its grid (`container`, `row`, `col-md-6`) and utilities.

Where to put CSS, from general to particular:

1. colors and fonts in the *Styling* section of the design studio;
2. your own `.css` file uploaded in that section;
3. CSS of a single page in its code.

Your styles load after Bootstrap, so with equal specificity you win. `!important` is usually unnecessary.

## Email templates

Outlook on Windows long drew emails with the Word engine, so there's no Flexbox or Grid: use tables and inline `style`. It's 1999 all over again.
