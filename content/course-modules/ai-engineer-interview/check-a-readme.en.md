Before you hand in a take-home task, let a program look at the README the way a tired reviewer would.

`sections(text)`: a dictionary: a heading in lower case → its body without spaces at the edges. A heading is a line that begins with one or more `#` and a space. Lines inside code blocks (between lines beginning with three backticks) aren't headings: comments in commands also begin with `#`. What's before the first heading is ignored.

`find(parts, names)`: the body of the first section whose heading contains one of the words from `names`, or `None`.

`review(text)`: a list of remarks in this order:

- for each of the `REQUIRED` sections (the dictionary is ready: what it's about → the words in the heading) that isn't there or is empty: `"no section: <key>"`;
- the section on running has no code block: `"how to run it: no commands to copy"`;
- the section with results has no digit: `"results: no numbers"`; there are numbers, but it isn't said on how many cases (the pattern `CASES`): `"results: on how many cases?"`;
- for each word from `UNFINISHED` that's in the text (without regard to case, whole words): `"unfinished: <word>"`;
- for each word from `BOASTING`: `"boasting: <word>"`, if there's no digit in the same line;
- there's a string similar to a key (the pattern `KEY`): `"a secret! <the first 4 characters>…"`, once for each different key. The key itself mustn't get into the remarks;
- there are more than 600 words outside code blocks: `"too long: <n> words"`.

`verdict(remarks)`: `"don't send it"` if there's a secret; `"send it"` if there are no remarks; otherwise `"correct first: <n>"`, where `n` is the number of remarks.

## Expected output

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
