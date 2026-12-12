A small project survives any structure. A large one, with ten developers and a hundred screens, lives or dies by it. The goal of architecture is simple: **a change in one place shouldn't require changes in ten others**.

## Layers

| Layer | Knows about | Example |
| --- | --- | --- |
| UI | how things look | components, styles |
| State | what is on screen now | stores, hooks |
| Domain | business rules | "a discount applies from 1000" |
| Data | where data comes from | API clients, storage |

Dependencies point **inwards**: the UI may call the domain, but the domain knows nothing about React or `fetch`. Then the rules can be tested without a browser and survive a change of framework.

## Folders by feature, not by type

```text
src/
  features/
    cart/        components, state, api, tests of the cart
    checkout/
    profile/
  shared/        buttons, formatting, the API client
```

Everything about the cart is in one folder: easy to find, easy to delete. A feature uses `shared` and talks to other features only through their public `index.js`.

## Server state is not UI state

| | Server state | UI state |
| --- | --- | --- |
| Example | the list of orders | is the menu open |
| Owner | the server | the browser |
| Problems | caching, staleness, retries | almost none |
| Tool | TanStack Query, SWR, RTK Query | `useState`, a small store |

Half of the old Redux code was hand-written caching of server data. Libraries for server state do it better.

## Derived data

Don't store what can be calculated. A cart stores the items, and the total is computed; otherwise sooner or later they disagree. If the calculation is expensive, **memoise** it: recompute only when the inputs change. That's what the selectors of Redux (`reselect`) and `computed` in Vue do.

## Long lists

Ten thousand rows in the DOM is slow. **Virtualisation** draws only the rows that are visible plus a few around them, and imitates the full height with padding. The calculation is pure arithmetic, so it's easy to test, and you'll write it in this module.
