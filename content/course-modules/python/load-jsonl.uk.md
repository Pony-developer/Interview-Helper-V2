Набір питань — це JSONL-файл, який хтось правив руками. Завантажте добре, а про решту повідомте.

- `save(path, records)` записує по одному об'єкту JSON на рядок, у UTF-8, із кирилицею як вона є;
- `load(path)` повертає два списки: добрі записи та опис кожної проблеми. Порожні рядки пропускаються, але враховуються в нумерації. Рядок, який не є JSON, дає `line N: not JSON`; об'єкт без ключа `question` дає `line N: no question`;
- зі `strict=True` перша ж проблема кидає `DatasetError` з тим самим текстом;
- відсутній файл кидає `DatasetError("no such file: NAME")` в обох режимах.

Кидайте винятки з `from`, щоб початковий лишався причиною: перевірки виводять його тип.

## Очікуваний результат

```text
{"question": "Що таке RAG?", "id": 1}
{"question": "What is a token?", "id": 2}
[1, 2, 6]
- line 4: not JSON
- line 5: no question
DatasetError: line 4: not JSON (cause: JSONDecodeError)
DatasetError: no such file: missing.jsonl (cause: FileNotFoundError)
```
