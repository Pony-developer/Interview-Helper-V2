Write `isPalindrome(text)`: `true` if the text reads the same in both directions. Ignore case, spaces and punctuation, and support Ukrainian letters.

Hint: `/[^\p{L}\p{N}]/gu` matches everything that is neither a letter nor a digit.

## Expected output

```text
true
true
true
false
true
```
