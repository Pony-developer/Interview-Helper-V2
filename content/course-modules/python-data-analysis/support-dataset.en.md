The company wants an AI assistant that answers customers. From the archive of support make a dataset for training and testing: only good answers, no personal data, no copies, and an honest split.

- `clean_question(texts)`: replace HTML tags with a space, turn runs of whitespace into one space, remove spaces at the edges, replace email addresses with `[EMAIL]`;
- `last_answers(answers)`: one row for each ticket, the answer with the latest `answered`;
- `choose_split(customers)`: for each customer `"test"` if `int(sha256(name).hexdigest(), 16) % 10 < 3`, otherwise `"train"`. So all the tickets of one customer are in one part, and new data doesn't move old customers;
- `build_dataset(tickets, answers)`: a table and a report. Go in this order, and after each step write the number of rows into the report under the given key:
  1. `"tickets"`: all the tickets;
  2. `"answered"`: only those with an answer; the join must be checked with `validate`;
  3. `"rated 4 or 5"`: only with a rating of 4 or higher;
  4. `"long enough"`: only if the cleaned question has 10 characters or more;
  5. `"unique"`: without repeated questions, regardless of letter case; the smallest `ticket_id` stays.

  The table has the columns `ticket_id`, `customer`, `question`, `answer`, `split`, is sorted by `ticket_id`, and its rows are numbered from 0;
- `to_jsonl(data)`: one line for each row, in the format in which many services accept conversations. Letters stay readable (`ensure_ascii=False`), and each line ends with `\n`.

Don't change the given tables. The result must not depend on the order of rows in the source.

## Expected output

```text
   ticket_id customer                        question                            answer  split
0          1     anna              Where is my order?     Follow the link in the letter  train
1          2     anna       How do I return the lamp?  Within 14 days, with the receipt  train
2          4     olha  My email is [EMAIL], change it                              Done   test
3          7     maks       Do you deliver on Sunday?              No, only on weekdays   test
{'tickets': 9, 'answered': 8, 'rated 4 or 5': 6, 'long enough': 5, 'unique': 4}
no customer in both parts: True
the order of the source doesn't matter: True
{"messages": [{"role": "user", "content": "My email is [EMAIL], change it"}, {"role": "assistant", "content": "Done"}]}
{"messages": [{"role": "user", "content": "Do you deliver on Sunday?"}, {"role": "assistant", "content": "No, only on weekdays"}]}
records: ['user'] <p>
```
