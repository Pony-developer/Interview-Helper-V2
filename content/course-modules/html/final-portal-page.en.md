A page of a Power Pages portal: a case of a customer. The content of `main`, with Liquid:

- `h1` with the title `{{ case.title | escape }}`;
- a description list: `Status`, `Owner`, `Created` (the date in `<time>` with `datetime="{{ case.createdon }}"`), all escaped;
- `Messages`: a section with a list in a Liquid loop over `messages`; in each, the author and the text, escaped; if there's nothing, `No messages`;
- a form for an answer to `/case/reply`, POST, with files: a hidden `id` = `{{ case.id }}`, a required `message`, `files` (several);
- only for an open case: `{% if case.status == 'open' %}` a button `Close the case` (`formaction="/case/close"`, without checking).
