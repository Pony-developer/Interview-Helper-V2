Напишіть чисту функцію `tabsKeydown(state, key)` для групи вкладок. Стан — `{ tabs, focused, selected }`, де `tabs` — масив `{ label, disabled }`.

- `ArrowRight` / `ArrowLeft` переносять фокус на наступну / попередню **активну** вкладку по колу;
- `Home` / `End`: на першу / останню активну;
- `Enter` і `" "` (пробіл) обирають вкладку у фокусі;
- будь-яка інша клавіша повертає **той самий** об'єкт стану.

Вибір не йде за фокусом: це патерн ручної активації, добрий для вкладок, чий вміст завантажується повільно. Повертайте новий стан, старого не змінюйте.

## Очікуваний вивід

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
