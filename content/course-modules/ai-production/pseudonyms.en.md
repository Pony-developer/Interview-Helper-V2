Write a vault of pseudonyms: personal data is replaced before a request to the model and returned after the answer, and the table never leaves your program.

`Vault(names)` receives a list of known names (for example, from the client's profile). There are three kinds of marks: `<NAME_1>`, `<EMAIL_1>`, `<PHONE_1>`, and the numbering is separate for each kind, in order of appearance.

`vault.hide(text)`:

1. marks which the **user** has written (`TOKEN`) are made harmless: `<PHONE_1>` → `(PHONE 1)`, otherwise somebody else's data could be asked for through them;
2. e-mail addresses, then telephone numbers are replaced (the patterns are ready), then the names: longer ones first, in any case, only as a whole word;
3. the same value always gets the same mark. E-mail addresses and names are compared without regard to case, telephone numbers by the **last 9 digits**.

If several values of one kind are found in one text, they're numbered from left to right (names too: to do this, look for them with one common pattern).

`vault.reveal(text)` returns the data in the form in which it was first seen. Marks which aren't in the table remain as they are.

`vault.unknown(text)`: a sorted list of the marks which aren't in the table (the model made them up), without repetitions.

`vault.leftovers(text)`: a sorted list of the marks whose **values** are nevertheless in the text: for e-mail addresses and names a comparison without case, for telephone numbers a search for the 9 digits in the text from which everything except digits has been removed. This is a check of logs.

`vault.ask(text, model)`: hide, call the model, return `(the revealed answer, unknown marks)`.

`vault.forget()` erases the table; numbering begins anew.

## Expected output

```text
I'm <NAME_1>, my friend is <NAME_2>. Call <PHONE_1> or <PHONE_2>, not 1042.
<NAME_1> here again: <PHONE_1>, <NAME_2> too, and <NAME_3>. Tarasenko is someone else.
Olha Koval, Taras: 067 123 45 67; +38 (050) 765-43-21 <PHONE_9>
--- a conversation
('Good afternoon, Olha Koval!', [])
("Dear Olha Koval, we've written to Olha.K@example.com. A copy is with <NAME_7>.", ['<NAME_7>'])
("We'll call <PHONE_1>.", ['<PHONE_1>'])
the model saw:
  Hello, I'm <NAME_1>
  Please write to <EMAIL_1> (or to <EMAIL_1>)
  And what's the number (PHONE 1)?
--- a log
[] <- order 1042 is late
['<NAME_1>'] <- olha koval called
['<EMAIL_1>', '<PHONE_1>'] <- a call to +38 067 1234567, a letter to olha.k@example.com
[] <- <NAME_1> called
forgotten: <NAME_1> [] <NAME_1>
```
