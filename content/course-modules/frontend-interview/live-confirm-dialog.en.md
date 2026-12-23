Modals are often built from `div`s, and then the focus, Escape and the background have to be handled by hand. Rewrite this one with the native `dialog` element:

- the dialog is closed at first (the page opens it with `showModal()`);
- the heading is an `h2` that gives the dialog its name (`aria-labelledby`), and the text is its description (`aria-describedby`);
- a form with `method="dialog"` closes it without JavaScript, and `dialog.returnValue` gets the button's `value`: `cancel` for Cancel and ×, `delete` for Delete;
- the × button is announced as "Close";
- the focus starts on the safe button, Cancel (`autofocus`).

**What the interviewer looks at:** do you know what the platform already does for you?
