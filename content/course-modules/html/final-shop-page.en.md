The content of the body of a product page:

- breadcrumbs: a named navigation with an ordered list, the last item is current;
- `h1` and a responsive picture: `<picture>` with AVIF and a JPEG fallback;
- the characteristics as a description list (at least three);
- a form to `/cart` with POST: a hidden `product` = `nova`; the color as radios in a group with a name (`color`: `green` chosen, `orange`); the quantity from 1 to 10. As it stands: `product=nova&color=green&count=1`;
- reviews: at least two articles with a rating that's readable aloud (`aria-label` with `out of 5`);
- questions and answers: at least two `details`.
