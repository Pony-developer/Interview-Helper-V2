Перш ніж здавати домашнє завдання, нехай програма гляне на README так, як глянув би втомлений рецензент.

`sections(text)`: словник: заголовок у нижньому регістрі → його вміст без пробілів по краях. Заголовок — рядок, який починається з одного або кількох `#` і пробілу. Рядки всередині блоків коду (між рядками, що починаються з трьох зворотних лапок) — не заголовки: коментарі в командах теж починаються з `#`. Те, що перед першим заголовком, не враховується.

`find(parts, names)`: вміст першого розділу, заголовок якого містить одне зі слів із `names`, або `None`.

`review(text)`: список зауважень у такому порядку:

- для кожного з розділів `REQUIRED` (словник готовий: про що він → слова в заголовку), якого немає або який порожній: `"no section: <key>"`;
- у розділі про запуск немає блоку коду: `"how to run it: no commands to copy"`;
- у розділі з результатами немає жодної цифри: `"results: no numbers"`; числа є, але не сказано, на скількох випадках (шаблон `CASES`): `"results: on how many cases?"`;
- для кожного слова з `UNFINISHED`, яке є в тексті (без урахування регістру, цілі слова): `"unfinished: <word>"`;
- для кожного слова з `BOASTING`: `"boasting: <word>"`, якщо в тому самому рядку немає цифри;
- є рядок, схожий на ключ (шаблон `KEY`): `"a secret! <перші 4 символи>…"`, один раз для кожного різного ключа. Сам ключ не має потрапити в зауваження;
- поза блоками коду більш як 600 слів: `"too long: <n> words"`.

`verdict(remarks)`: `"don't send it"`, якщо є секрет; `"send it"`, якщо зауважень немає; інакше `"correct first: <n>"`, де `n` — кількість зауважень.

## Очікуваний результат

```text
sections: ['menu assistant', 'what it is', 'how to run it', 'how it works', 'results', 'decisions and trade-offs', "what i'd do next"]
commands: ['# install the packages', 'pip install -r requirements.txt'] | before the first heading: {'b': 'c'}
find: True None
good: send it
bad: don't send it
   - no section: how it works
   - no section: decisions
   - no section: what's next
   - how to run it: no commands to copy
   - results: no numbers
   - unfinished: TODO
   - boasting: revolutionary
   - boasting: best
   - a secret! key_…
no cases: correct first: 1
   - results: on how many cases?
no numbers: correct first: 1
   - results: no numbers
long: correct first: 1
   - too long: 712 words
empty: correct first: 6
   - no section: what it is
   - no section: how to run it
   - no section: how it works
   - no section: results
   - no section: decisions
   - no section: what's next
the key isn't shown: True
```
