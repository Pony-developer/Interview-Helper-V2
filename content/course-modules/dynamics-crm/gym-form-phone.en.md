People type phone numbers in every possible way. `Contoso.Account.onPhone` runs when `telephone1` changes. Turn a Ukrainian number into the form `+380XXXXXXXXX`:

- leave only the digits; ten digits that start with 0 get `38` in front;
- `380` and nine more digits → save it with a `+`;
- anything else → leave it and put a notification on the field;
- a correct or an empty phone removes the notification.
