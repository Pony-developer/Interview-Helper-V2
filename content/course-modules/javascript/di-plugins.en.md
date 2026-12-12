## A container instead of imports

When a hundred modules import `api.js` directly, testing any of them means replacing `api.js`. A **DI container** turns it around: modules *ask* for their dependencies, and one place decides what they get.

```js
const container = createContainer();
container.register("config", () => ({ apiUrl: "/api" }));
container.register("http", (c) => createHttp(c.get("config").apiUrl));
container.register("users", (c) => createUserService(c.get("http")));

const users = container.get("users");   // everything is built in the right order
// in a test: container.register("http", () => fakeHttp)
```

Angular and NestJS are built around this idea. In React the same role is played by context (`<ApiProvider value={api}>`). In a small project, passing dependencies as parameters is enough.

## Lifetimes

| | Created | Example |
| --- | --- | --- |
| Singleton | once for the app | the API client, the logger |
| Transient | on every request | a form's validator |
| Scoped | once per scope | one per request on a server |

## Plugins

An editor, a bundler or a CMS lets others extend it without changing its code. The usual design: the core announces **hooks**, points where plugins may join.

```js
const hooks = {
  beforeSave: [],     // may change the document
  afterSave: [],      // may only react
};
const use = (plugin) => plugin(hooks);
use((h) => h.beforeSave.push((doc) => ({ ...doc, updatedAt: Date.now() })));
```

Kinds of hooks are worth distinguishing: one passes a value through a chain (waterfall), another just notifies everyone (parallel), a third stops at the first plugin that answered (bail). Webpack's `tapable` names them exactly like that.

## Designing a public API

When others will use your code (a library, a shared component):

- make the simple case short, the rare case possible: `format(date)` and `format(date, { locale, timeZone })`;
- options in an object, not five positional parameters;
- fail loudly on wrong input, with a message that says how to fix it;
- don't expose internals: everything public becomes a promise you must keep;
- follow semver: breaking changes only in a major version.
