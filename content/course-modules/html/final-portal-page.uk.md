Сторінка порталу Power Pages: звернення клієнта. Вміст `main`, із Liquid:

- `h1` із назвою `{{ case.title | escape }}`;
- список описів: `Status`, `Owner`, `Created` (дата в `<time>` з `datetime="{{ case.createdon }}"`), усе екрановано;
- `Messages`: розділ зі списком у циклі Liquid по `messages`; у кожному — автор і текст, екрановані; якщо нічого немає — `No messages`;
- форма відповіді на `/case/reply`, POST, із файлами: прихований `id` = `{{ case.id }}`, обов'язкове `message`, `files` (кілька);
- лише для відкритого звернення: `{% if case.status == 'open' %}` кнопка `Close the case` (`formaction="/case/close"`, без перевірки).
