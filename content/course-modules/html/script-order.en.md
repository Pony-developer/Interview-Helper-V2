Three scripts in the head block the page. Set them up:

- `library.js` and `app.js` need the whole page, and `app.js` needs the library: the order matters;
- `stats.js` doesn't depend on anything: as soon as it arrives.

Don't move them out of the head.
