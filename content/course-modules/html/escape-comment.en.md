The server printed the comments without escaping. Fix the output so that visitors **see** the author's text as it was written, and nothing runs:

1. the comment `<img src=x onerror=alert(1)>` must be shown as text;
2. the name `Tom & "Jerry"` is in a field's value;
3. the link to a dangerous address must become plain text `My site`.
