A chat understands commands that start with `/`. Write `handle(line)`, which returns the answer to one line. The line is already split into words for you, so match the list of words:

- an empty line → `Say something`;
- `/model NAME` → `Model: NAME`;
- `/temperature N` → `Temperature: N` (as a float) when N is from 0 to 2, otherwise `Temperature must be between 0 and 2`;
- `/add N...` → `Sum:` and the sum of any number of integers;
- anything else that starts with `/` → `Unknown or incomplete command:` and the command;
- any other text → `Message of N words`.

Branches are tried from top to bottom, so put the specific ones first.

## Expected output

```text
'/help' -> Commands: /help, /model NAME, /temperature N, /add N...
'/model tiny-7b' -> Model: tiny-7b
'/model' -> Unknown or incomplete command: /model
'/temperature 0.7' -> Temperature: 0.7
'/temperature 9' -> Temperature must be between 0 and 2
'/add 2 3 5' -> Sum: 10
'/dance now' -> Unknown or incomplete command: /dance
'' -> Say something
'What is a token?' -> Message of 4 words
```
