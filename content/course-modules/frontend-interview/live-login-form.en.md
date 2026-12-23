This "form" works neither with a keyboard, nor with a password manager, nor with a screen reader. Rewrite it:

- a real form that sends a `POST` request to `/login`;
- fields `email` and `password` with labels, the right types, `required`, and `autocomplete` (`username` and `current-password`) for password managers;
- the server has just answered "Wrong password. Try again.": show this text next to the password field, connect it with the field (`aria-describedby`) and mark the field as invalid (`aria-invalid`);
- a real button "Sign in".

**What the interviewer looks at:** native elements first. Enter, focus and validation then work without a line of JavaScript.
