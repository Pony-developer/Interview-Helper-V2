Збирач запускає завдання, що залежать одне від одного. Напишіть `runTasks(tasks)`, де `tasks` — об'єкт «назва → `{ deps, run }`»:

- завдання починається, щойно готові всі його залежності, а незалежні виконуються **паралельно**;
- `run` отримує об'єкт із результатами своїх залежностей;
- повертає проміс об'єкта з усіма результатами;
- перш ніж щось запускати, перевірте граф: невідома залежність кидає `Error("Unknown task: x")`, цикл — `Error("Cycle: a -> b -> a")`.

## Очікуваний вивід

```text
start css {}
start types {}
done types
start js { types: 'types!' }
done js
done css
start page { css: 'css!', js: 'js!' }
done page
css,js,page,types page!
Unknown task: ghost
Cycle: a -> b -> c -> a
```
