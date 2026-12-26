Many model APIs stream their answer as **server-sent events**: lines of text such as `data: Hello`. The network doesn't care about lines, so a piece may end in the middle of a word. Write the generator `events(chunks)`:

- collect the pieces in a buffer and handle every **complete** line, one that ends with `\n`;
- yield what follows `data: `, as soon as the line is complete;
- skip empty lines and everything else, such as the comment `: ping`;
- `data: [DONE]` means the end: stop, and don't ask the network for more.

One piece may finish several lines, and one line may need several pieces. The checks print each piece when it's received, so the order shows whether you yield in time.

## Expected output

```text
  received 'data: Hel'
  received 'lo\n\nda'
event: Hello
  received 'ta: wor'
  received 'ld\n: ping\n'
event: world
  received 'data: !\ndata: [DO'
event: !
  received 'NE]\n'
['a', 'b']
[]
```
