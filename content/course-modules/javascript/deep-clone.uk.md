Напишіть `deepClone(value)` без `structuredClone` та JSON:

- копіює вкладені об'єкти й масиви, `Date`, `Map` і `Set`;
- зберігає прототип екземплярів класів;
- розуміє **циклічні** посилання;
- функції та примітиви лишаються як є.

## Очікуваний вивід

```text
true 1 1970 Ann
true hi, Bob true fn null
true true
```
