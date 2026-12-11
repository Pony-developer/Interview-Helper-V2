**Ten minutes.** When a lead is **Hot** (`leadqualitycode` 1), it should be called today. `Contoso.Lead.onRating` is registered on load and on change of the rating:

- Hot → an INFO notification `Hot lead: call today`, and the phone (`telephone1`) becomes required;
- otherwise → neither.

*Think aloud:* why the same function for both events?
