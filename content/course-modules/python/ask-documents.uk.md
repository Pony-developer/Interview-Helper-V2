Підсумковий проєкт збирає курс докупи: невеликий асистент, що відповідає за вашими документами. Це і є ідея RAG.

1. **`Answer`** — модель Pydantic: `text` не порожній, невідомі поля заборонено.
2. **`split(documents, size)`** — генератор об'єктів `Chunk`, у кожному щонайбільше `size` слів одного документа, за порядком.
3. **`Index.search(query, k)`** повертає щонайбільше `k` фрагментів, які мають найбільше різних спільних слів із запитом (скористайтеся `words`). Рівні фрагменти зберігають порядок; фрагменти без спільних слів відкидаються.
4. **`ask(question, index, model, timeout=…, attempts=2)`**:
   - якщо нічого не знайдено, поверніть `UNKNOWN`, не питаючи моделі;
   - інакше надішліть `build_prompt(question, chunks)`. Відповідь має надійти за `timeout` секунд, бути правильним `Answer` і називати лише джерела зі знайдених фрагментів;
   - якщо ні, спробуйте ще раз, загалом `attempts` разів; далі поверніть `UNKNOWN`.
5. **`ask_many`** відповідає на всі питання водночас, у їхньому порядку.

Підставна модель у перевірках відповідає звичайним текстом, зависає й вигадує джерело, точнісінько як справжні.

## Очікуваний результат

```text
generator Chunk(source='tokens.md', text='A token is a piece of')
9 [('tokens.md', 'A token is a piece of'), ('tokens.md', 'words. One word is often several')]
[]
What is a token? -> text='A piece of text.' sources=['tokens.md']
What is RAG? -> text='Search plus a model.' sources=['rag.md']
What is the GIL? -> text='A lock.' sources=['gil.md']
Who reads tokens? -> text="I don't know." sources=[]
Quantum physics! -> text="I don't know." sources=[]
requests: 7
Answer in JSON with text and sources.
[tokens.md] A token is a piece of
[tokens.md] words. One word is often several
[gil.md] Python code at a time.
Question: What is a token?
```
