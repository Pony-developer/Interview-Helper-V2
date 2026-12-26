A client writes into the chat: "I'm Olha, my number is 067 123 45 67, I've got an allergy to nuts, where's my order?" In one sentence there's a name, a telephone number and information about health. Where will it go next, and who'll be able to read it in a year?

## Draw the path of the data

Before any protection, draw where the text gets to:

> the chat → our server → the model's provider → traces → the set of cases → a colleague's table → backup copies

Usually it turns out that personal data lives in five places more than was thought. For each one, write down three things: **why** it's there, **who** has access, **when** it'll be deleted. If there's no answer to "why", the place isn't needed.

## Fewer data, fewer problems

The best protection is not to have it. The principle of **data minimisation** is written into the GDPR, and it's useful without any law:

- the model doesn't need a surname in order to answer about the delivery time;
- the tool returns "address confirmed" and not the address itself;
- the log has a hash of the client's identifier and not a telephone number;
- the texts of the conversations are deleted in 30 days, and only the numbers remain.

A hash of a telephone number, by the way, isn't protection: there are few possible numbers, and all of them can be gone through in minutes. Add a secret key (`hmac`), or give each client a random identifier.

## Pseudonyms

Sometimes data can't be removed: the model has to write "Olha, your order…". Then it's replaced **before** sending, and returned after the answer:

> "I'm `<NAME_1>`, my number is `<PHONE_1>`" → the model → "`<NAME_1>`, we'll call you" → "Olha, we'll call you"

The table of correspondences stays with you. Within a conversation the same person must always have the same mark, otherwise the model will get confused. Finding names by rules works badly, so for this there are ready tools, for example Microsoft Presidio. In languages with cases, such as Ukrainian, a name also changes its form: "Ольга", "Ользі", "Ольгою".

And don't call this anonymisation. While the table exists, the data is still personal, just better protected. From the text "the only pastry chef in the village" a person can be recognized without a name.

## The provider of the model

Before you send clients' data to somebody else's service, find out:

1. Is it used for training? In business plans usually not, but read **your own** agreement.
2. How long are requests stored, and can this period be reduced to zero?
3. In which country is it processed?
4. Is there an agreement on data processing (*DPA*), and who are the subcontractors?

These conditions differ between plans and between models of the same provider, and they change. So the answers are written down with a date and checked again when changing a model.

## The right to be forgotten

A client asks for everything about them to be deleted. Can you do it? From the database, yes. And from the traces, the vector store, the set of cases, the memory of the assistant, the fine-tuned model?

You can't take one person out of a trained model, so personal data simply shouldn't get into training. As for the rest, each record needs an identifier by which it can be found: in the course on vector search this was a field in the metadata.

```python
from hmac import new

def alias(client, key):
    return new(key, client.encode(), "sha256").hexdigest()[:12]

print(alias("067 123 45 67", b"key of the traces"))
print(alias("067 123 45 67", b"key of the tests "))
```

```text
e8ac4788e324
2d82bef21d02
```

Different keys for different stores mean that the tables can't be joined with each other. And there's a neat trick: having thrown away the key, you've broken the connection of all the old records with people at once.
