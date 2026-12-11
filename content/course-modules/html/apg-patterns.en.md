There's no native element for some widgets: tabs, a tree, a switch, a list with search. For them there's the **ARIA Authoring Practices Guide** (APG): a collection of patterns that say which roles, states and keys are needed.

How to read a pattern:

1. **Is there really no native element?** A list to choose from is `<select>`; a menu of links is just `<nav>`; a window is `<dialog>`.
2. **Roles**: who's who. Often they go together: `tablist` + `tab` + `tabpanel`, `listbox` + `option`, `tree` + `treeitem`, `menu` + `menuitem`.
3. **Names**: `aria-label` or `aria-labelledby`.
4. **States**: `aria-expanded`, `aria-selected`, `aria-checked`. A script changes them.
5. **Keys**: what Enter, Space, the arrows, Esc, Home and End do. Without them the role is a lie.

## How the focus moves inside a widget

- **Roving tabindex**: the active item has `tabindex="0"`, the others `-1`; the arrows move the zero. For tabs, toolbars, trees.
- **aria-activedescendant**: the focus stays in the field, and the attribute refers to the `id` of the active option. For a combobox.

## A mistake everyone makes

`role="menu"` is for **programs' menus** ("File → Save"). A site's menu with links doesn't need it: a screen reader switches to another mode, and Tab doesn't work there. Take `<nav><ul>` or a disclosure (a button + `aria-expanded`).

In the exercises of this module you write only HTML; imagine the script already exists and is waiting for the right attributes.
