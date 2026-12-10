Напишіть `observable(target, onChange)` на `Proxy`:

- після **справжньої зміни** властивості (порівнюйте через `Object.is`) викликає `onChange(path, newValue, oldValue)`; після `delete` нове значення — `undefined`;
- працює на будь-якій глибині: шлях з'єднується крапками, як-от `"user.name"`;
- видалення відсутньої властивості нічого не викликає;
- два читання того самого вкладеного об'єкта дають **той самий** проксі.

## Очікуваний вивід

```text
count: 0 -> 1
user.name: Ann -> Bob
user.tags.0: a -> z
user.name: Bob -> undefined
true 1
```
