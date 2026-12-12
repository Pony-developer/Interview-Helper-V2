Write the pure function `tabsKeydown(state, key)` for a group of tabs. The state is `{ tabs, focused, selected }`, where `tabs` is an array of `{ label, disabled }`.

- `ArrowRight` / `ArrowLeft` move the focus to the next / previous **enabled** tab, in a circle;
- `Home` / `End`: the first / the last enabled one;
- `Enter` and `" "` (space) select the focused tab;
- any other key returns **the same** state object.

Selection doesn't follow the focus: that is a manual activation pattern, good for tabs whose content loads slowly. Return a new state, don't change the old one.

## Expected output

```text
ArrowRight focus: Security selected: Profile 
ArrowRight focus: Logs     selected: Profile 
Enter      focus: Logs     selected: Logs 
ArrowRight focus: Profile  selected: Logs 
ArrowLeft  focus: Logs     selected: Logs 
ArrowLeft  focus: Security selected: Logs 
End        focus: Logs     selected: Logs 
           focus: Logs     selected: Logs 
Home       focus: Profile  selected: Logs 
Tab        focus: Profile  selected: Logs (same)
4
```
