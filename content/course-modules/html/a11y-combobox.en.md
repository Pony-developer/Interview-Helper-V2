A search with suggestions, like in Google. The field `City` has the role of a combobox; the list of suggestions is open and has two options: `Kyiv` and `Kharkiv`; the first one is active (the focus stays in the field).

Needed: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`; the list is a `listbox` with `option`s, the active one is selected. The browser's own suggestions must not interfere.
