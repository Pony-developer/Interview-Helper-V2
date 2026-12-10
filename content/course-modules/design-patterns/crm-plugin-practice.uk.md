Напишіть **плагін телефону контакту** так, як радить лекція: спершу захисні умови, справжня робота в окремому класі, а значення виправляється в Target у PreOperation.

Програма містить крихітну заміну SDK (`Entity`, `PluginContext`, `ITracingService`, `InvalidPluginExecutionException`) і командний `PluginBase` — Template Method, який перехоплює неочікувані винятки, трасує їхній тип і кидає зрозумілу помилку. Не змінюйте їх і `Main`.

1. **`PhoneNormalizer.Normalize(raw)`**, бізнес-логіка:
   - `null`, порожній рядок або лише пробіли: поверніть `null` (користувач очистив поле);
   - інакше залиште тільки цифри, із `+` попереду, якщо обрізаний текст починається з `+`: `"+38 (067) 123-45-67"` → `"+380671234567"`;
   - менше ніж 10 цифр: киньте `InvalidPluginExecutionException("Phone number must have at least 10 digits")`.
2. **`ContactPhonePlugin.ExecuteCore`**, тонкий плагін. Перевірте в такому порядку й трасуйте причину, коли пропускаєте:
   - повідомлення — `Create` або `Update`, етап — `PipelineStage.PreOperation`, а Target — це `contact`; інакше трасуйте `Skipped: wrong registration`;
   - `Depth` дорівнює 1 (цей плагін реагує лише на правки користувачів); інакше трасуйте `Skipped: depth <n>`;
   - Target містить `telephone1`; інакше трасуйте `Skipped: telephone1 not changed`.

   Потім покладіть нормалізований номер назад у `target["telephone1"]`. Читайте значення через `GetAttributeValue<string>`.

Очікуваний вивід:

```text
Create with a formatted number:
  telephone1 = +380671234567
Update with spaces:
  telephone1 = 0671234567
Update of the first name only:
  trace: Skipped: telephone1 not changed
  telephone1 = (not in Target)
Update made by another plug-in:
  trace: Skipped: depth 2
  telephone1 = 067-123-45-67
Registered on the wrong stage:
  trace: Skipped: wrong registration
  telephone1 = 067-123-45-67
A short number:
  Blocked: Phone number must have at least 10 digits
The number was cleared:
  telephone1 = null
A bug: a number instead of text:
  trace: Unexpected InvalidCastException
  Blocked: Unexpected error, see the trace log
```

Подивіться на останній випадок: ваш код його взагалі не обробляє. `GetAttributeValue<string>` падає на числі, а `PluginBase` перетворює збій на запис трасування й охайне повідомлення. Ось користь від обробки помилок в одному базовому класі.

Зверніть увагу й на те, що жоден сценарій не викликає `Update`: у PreOperation достатньо змінити Target.

Підказка: збирайте цифри у `StringBuilder` через `char.IsDigit`. Кожна захисна умова — це `if` із `tracing.Trace(...)` і `return;`.
