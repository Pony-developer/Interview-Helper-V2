Make the registration form helpful:

- **`onLoad`**: a *new* registration starts as **Registered** (100000000);
- **`onEvent`** (OnChange of `new_eventid`): an INFO notification `<event> takes place in <city>`. Ask the server for the city. When the event is cleared, the notification goes.
