Write a **contact phone plug-in** the way the lecture recommends: guard clauses first, the real work in a separate class, and the value fixed on the Target in PreOperation.

The program carries a tiny stand-in for the SDK (`Entity`, `PluginContext`, `ITracingService`, `InvalidPluginExecutionException`) and the team's `PluginBase`, a Template Method that catches unexpected exceptions, traces their type and rethrows a friendly error. Don't change those or `Main`.

1. **`PhoneNormalizer.Normalize(raw)`**, the business logic:
   - `null`, empty or only spaces: return `null` (the user cleared the field);
   - otherwise keep only the digits, with a `+` in front if the trimmed text starts with `+`: `"+38 (067) 123-45-67"` → `"+380671234567"`;
   - fewer than 10 digits: throw `InvalidPluginExecutionException("Phone number must have at least 10 digits")`.
2. **`ContactPhonePlugin.ExecuteCore`**, the thin plug-in. Check, in this order, and trace the reason when you skip:
   - the message is `Create` or `Update`, the stage is `PipelineStage.PreOperation` and the Target is a `contact`; otherwise trace `Skipped: wrong registration`;
   - `Depth` is 1 (this plug-in only reacts to users' edits); otherwise trace `Skipped: depth <n>`;
   - the Target contains `telephone1`; otherwise trace `Skipped: telephone1 not changed`.

   Then put the normalized number back into `target["telephone1"]`. Read the value with `GetAttributeValue<string>`.

Expected output:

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

Look at the last case: your code doesn't handle it at all. `GetAttributeValue<string>` fails on a number, and `PluginBase` turns the crash into a trace entry and a clean message. That's the benefit of putting error handling in one base class.

Notice also that no scenario calls `Update`: in PreOperation, changing the Target is enough.

Hint: build the digits with a `StringBuilder` and `char.IsDigit`. Each guard is an `if` with `tracing.Trace(...)` and `return;`.
