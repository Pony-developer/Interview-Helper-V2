Answer each in one sentence, aloud. If you stumble, go back to the topic.

## Basics

1. Tag, element, attribute: what's the difference? *A tag is a mark; an element is a pair of tags with content; an attribute is a setting in the start tag.*
2. What is the DOM? *A tree of objects the browser has built from HTML.*
3. What will happen without a doctype? *Quirks mode.*
4. What's the role of `<meta viewport>`? *Tells a phone not to pretend it's a computer.*
5. `id` or `class`? *An id is unique; a class may repeat.*
6. What are void elements? *Those without content: `img`, `br`, `input`.*
7. What's a boolean attribute? *It's there, so it's true.*
8. How do you show `<` as text? *`&lt;`.*
9. `<script>` at the end of the body or `defer`? *`defer` in the head: it downloads earlier.*
10. What's `<base>`? *A base for all relative addresses.*

## Semantics

11. `article` or `section`? *An article makes sense on its own.*
12. When `div`? *When there's no meaning, only styles.*
13. How many `h1`? *One.*
14. `strong` or `b`? *Importance or only a look.*
15. `<time>`: why? *A date for machines.*
16. `dl`: for what? *Pairs "name — value".*
17. `figure`: for what? *Something with a caption that can be moved away.*
18. `aside`? *Beside the main topic.*
19. `address`? *The contacts of the page's author.*
20. `main`: how many? *One visible.*

## Forms

21. Which fields aren't sent? *Without `name`, disabled, not chosen.*
22. GET or POST for search? *GET: it can be shared.*
23. `readonly` and `disabled`? *The first is sent, the second isn't.*
24. A button without `type`? *Sends the form.*
25. How do you group radios? *The same `name`, a `fieldset` with a `legend`.*
26. `placeholder` instead of a `label`? *No: it disappears.*
27. Is `required` protection? *No: only a convenience.*
28. A field for a card number? *Text with `inputmode="numeric"`.*
29. How do you send a file? *POST + `multipart/form-data`.*
30. `autocomplete="new-password"`? *The browser offers a strong password.*

## Accessibility

31. What's an accessible name? *What the reader calls an element.*
32. What's stronger: `aria-label` or the text? *`aria-label`.*
33. The first rule of ARIA? *Don't use it if there's a native element.*
34. An empty `alt`? *A decoration.*
35. `tabindex="-1"`? *Focus only from a script.*
36. `role="alert"`? *Interrupts with a message.*
37. `hidden` and `aria-hidden`? *From everyone, from the reader only.*
38. What's a skip link? *A jump over the menu.*
39. How do you test? *The keyboard, a reader, axe.*
40. WCAG AA? *The usual required level.*

## Speed and safety

41. `async` or `defer`? *At once without an order, or after the parsing in order.*
42. What blocks drawing? *CSS and ordinary scripts in the head.*
43. Why sizes on a picture? *The page doesn't jump (CLS).*
44. `srcset` or `picture`? *Sizes of one picture, or different pictures.*
45. `preload`? *Download right now.*
46. What's XSS? *Someone else's script on your page.*
47. The cure for it? *Escaping and CSP.*
48. `rel="noopener"`? *The new tab can't control ours.*
49. `sandbox`? *Locks a frame.*
50. `integrity`? *A fingerprint of a foreign file.*
