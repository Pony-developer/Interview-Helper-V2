| Approach | Idea | Good | Bad |
| --- | --- | --- | --- |
| BEM | agreed names | no tools needed | long names, discipline |
| CSS Modules | names become unique during the build | no clashes | needs a bundler |
| CSS-in-JS (styled-components) | CSS in component files | depends on data | slower at run time, losing popularity |
| Utilities (Tailwind) | small ready classes in the HTML | fast, the CSS doesn't grow | long `class` lists, has to be learned |
| Shadow DOM | the browser itself isolates styles | complete isolation | hard to style from outside |

## Utility classes

```html
<button class="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">Buy</button>
```

Each class is one declaration. You don't invent names or jump between files; unused classes don't get into the build. Repetition is solved with components, not with `@apply`.

## Sass

A language that is turned into CSS during the build:

```scss
@use "tokens";

@mixin phone {
  @media (max-width: 600px) { @content; }
}

.card {
  padding: tokens.$space;
  &__title { margin: 0; }
  @include phone { padding: 8px; }
}
```

Variables and nesting are now in CSS itself, so what's left in Sass is mixins, loops, functions and splitting into files with `@use`.

## How to lay out files

From general to particular, so that strong rules come last (this is called ITCSS):

1. tokens (variables);
2. reset;
3. base elements (`body`, `h1`, `a`);
4. layouts;
5. components;
6. utilities.

`@layer` fixes this order for good.

**PostCSS** processes ready CSS with plugins. The most famous one, Autoprefixer, adds `-webkit-` prefixes where they're still needed.
