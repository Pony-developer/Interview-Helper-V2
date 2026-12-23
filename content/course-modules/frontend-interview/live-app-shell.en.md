A classic question: "make the footer stay at the bottom". Style the shell of an app:

- when there is little content, the footer is at the bottom of the window, and `main` fills the space between it and the header;
- when there is a lot of content, the footer goes below it (so no `position: fixed`);
- `main` is at most `640px` wide and centred, and on a phone it takes the full width;
- the header sticks to the top of the window when the page scrolls.

**Hint:** a column flex container with a minimum height, where one item grows. An item with auto margins doesn't stretch, so give it a width.
