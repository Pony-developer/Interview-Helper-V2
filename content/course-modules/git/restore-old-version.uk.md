У `main` закомітили два підвищення цін: спершу на яблука, потім на хліб. Керівництво передумало: `prices.txt` має повернутися точно до стану з коміту `Add prices`, два коміти тому.

1. Подивіться історію файлу (`git log --oneline -- prices.txt`).
2. Поверніть `prices.txt` до версії з `Add prices` **без** переписування історії (без reset і rebase).
3. Закомітьте результат з повідомленням `Restore original prices`.

**Мета:** у `main` чотири коміти: `Add prices`, `Raise apple price`, `Raise bread price` і новий `Restore original prices`, що повертає `prices.txt` до:

```text
apple 10
bread 25
```

Робоча тека чиста. Підказка: `git restore --source=<commit> <file>` або `git show <commit>:<file> > <file>`.
