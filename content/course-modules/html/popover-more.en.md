## popover: a menu or a tip

```html
<button type="button" popovertarget="profile">Profile</button>
<div id="profile" popover>
  <a href="/settings">Settings</a>
</div>
```

It opens by a click, closes with Esc or by a click outside, and stands above everything. No JavaScript.

- `popover` (or `"auto"`): opening one closes the others;
- `popover="manual"`: closes only with a button, for notifications;
- `popovertargetaction="hide"` on a button: only closes.

| | modal `dialog` | `popover` |
| --- | --- | --- |
| The page behind | unavailable | available |
| A click outside | doesn't close | closes |
| For | questions, forms | menus, tips |

## progress and meter

```html
<label>Upload <progress value="70" max="100">70%</progress></label>
<label>Disk <meter value="90" max="100" low="60" high="80" optimum="20">90 GB</meter></label>
```

`progress` is how much of a task is done; without `value` it just runs: "I'm working, wait". `meter` is a measurement in a known range: a disk, a rating, the strength of a password. `low`, `high` and `optimum` change its color.

## inert and others

| Attribute | What it does |
| --- | --- |
| `inert` | the block can't be clicked, focused or read: a page behind a homemade window |
| `contenteditable` | the text can be edited |
| `draggable="true"` | it can be dragged |
| `spellcheck`, `translate="no"` | checking, translation |
| `title` | a tip for the mouse; **isn't available** on a phone and from the keyboard |
