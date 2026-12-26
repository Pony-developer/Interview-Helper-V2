Real data rarely come as clean text. More often it's a PDF with a table, a scan with a stamp or a 40-minute call.

## What's inside a PDF

A PDF describes how a page **looks**, not what's written on it. There are two kinds:

- **with a text layer**: letters can be extracted by a library, quickly and for free, but tables and columns turn into a mess;
- **a scan**: the page is a photograph, and the library will return an empty string.

```python
page = """Lamp Aurora 2 450.00
Lamp Luna 1 900.00
Delivery 80.00"""
for line in page.splitlines():
    print(line.split())
```

```text
['Lamp', 'Aurora', '2', '450.00']
['Lamp', 'Luna', '1', '900.00']
['Delivery', '80.00']
```

This is how a table looks after extraction. Where's the quantity here, and where's the price? In the third line, is 80 the price or the quantity? A person sees columns, but they've disappeared from the text.

Three ways to give a document to a model:

| Way | Good | Bad |
| --- | --- | --- |
| extract the text | cheap, exact letters | tables, diagrams and scans are lost |
| pages as images | everything is seen as by a person | dearer, small print, more mistakes in numbers |
| the PDF itself, if the API accepts it | the provider gives the model both text and image | the dearest, limits on pages and size |

Begin with text and look at the results. A useful automatic check: if there are fewer than, say, 50 characters on a page, it's a scan, and it should go the other way.

With Claude, a PDF is sent as a block of the type `document`:

```python
import base64
from pathlib import Path

pdf = base64.standard_b64encode(Path("invoice.pdf").read_bytes()).decode()
content = [
    {"type": "document", "source": {"type": "base64", "media_type": "application/pdf", "data": pdf}},
    {"type": "text", "text": "What is the total of the invoice? Quote the line where it's written."},
]
```

## Other formats

- **Word, PowerPoint**: extract the text with a library or convert to PDF.
- **Excel, CSV**: a small table can be given as text with headers. A large one shouldn't be: a model adds up hundreds of numbers badly. Let it write a query or call a tool, and let code do the counting.
- **HTML**: remove menus, scripts and styles; they often take up nine tenths of the page.

If there are many documents and you need to find the right place in them, that's a job for search: there's the course RAG and Vector Search for it.

## Audio: two ways

1. **Speech recognition, then text.** A separate model turns the sound into text, and an ordinary one works with it. It's simple, cheap, and there's a transcript that can be read and checked. The tone, pauses and laughter are lost.
2. **A model that hears.** Some models accept sound directly. They catch the tone and answer quickly by voice, but they're dearer and harder to check. Not every provider has this: look at the documentation.

For notes from calls and searching through them the first way is nearly always enough. For a live voice conversation, where every half a second of silence matters, there are special real-time APIs.

## The pitfalls of speech recognition

- **Names, numbers, terms.** "One zero four two" may become 1024. Give the service a list of names and products, if it can take one, and check numbers against your database.
- **Who's speaking.** Dividing into speakers (*diarization*) is a separate function, and it makes mistakes when people interrupt each other. If each side is recorded on its own channel, use that: it's more reliable.
- **Silence and noise.** Some models "hear" words in silence, often phrases such as "Thanks for watching". Cut out silence beforehand.
- **Two languages in one sentence** are common in Ukraine. Test on your own recordings.
- **Long files.** There's a limit on the size, so a recording is cut into overlapping pieces, and the transcripts are put together. The names of speakers in each piece are given anew: "speaker 1" from the second piece isn't necessarily "speaker 1" from the first. You'll solve this in the practice.

## Privacy

A photo of a passport, a medical certificate, a voice: these are sensitive data. Before sending them to a provider:

- find out how long it keeps them and whether it uses them for training;
- send only the needed part: if you need the date, cut out the date;
- warn a person that they're being recorded, and get their consent: in many countries the law requires it;
- decide when the originals are deleted from **your** servers.
