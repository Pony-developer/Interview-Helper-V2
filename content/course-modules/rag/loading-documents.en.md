Search can't find what has been lost or spoiled while loading. This step is the most boring and the most often underestimated: an hour spent looking at the extracted text gives more than a week of tuning the search.

## Where the text comes from

| Source | What to watch for |
| --- | --- |
| Markdown, a wiki | the best case: the headings are already there |
| HTML | menus, banners, "read also": take only the main part |
| Word | styles of headings, comments, tracked changes |
| PDF with text | columns, headers, footers, tables, broken words |
| a scan | there's no text at all: OCR or a vision model |
| Excel, a database | don't make text of it: a query is better |
| letters, a chat | quotes of earlier letters, signatures |

The libraries are many, and they change: `pypdf` and `pdfplumber` for PDF, `python-docx` for Word, `trafilatura` for web pages, `unstructured` and `docling` for everything at once. For complicated layouts, a language model that sees the page as an image is now a real option: it's dearer, but it copes with tables. Compare several of them on **your** ten worst documents.

## Rubbish that gets in the way

"Confidential. Page 7 of 40" on every page isn't harmless. It breaks sentences in the middle, makes the vectors of all the chunks a little alike and wastes tokens. The lines that repeat at the edges of the pages can be found automatically:

```python
import re
from collections import Counter

pages = ["Lampa LLC\nReturns take 14 days.\nPage 1", "Lampa LLC\nDelivery is free.\nPage 2", "Lampa LLC\nThe warranty is 2 years.\nPage 3"]
counts = Counter()
for page in pages:
    lines = page.splitlines()
    counts.update({re.sub(r"\d+", "#", line) for line in (lines[0], lines[-1])})
print(sorted(counts.items()))
```

```text
[('Lampa LLC', 3), ('Page #', 3)]
```

What else is usually cleaned:

- words broken at the end of a line: `deliv-` + `ery`;
- line breaks inside a sentence: in a PDF each line is separate;
- invisible characters, double spaces, different kinds of quotation marks and apostrophes. In Ukrainian texts the apostrophe has at least three variants, and for search by words they're different words;
- copies of the same document: five versions of an instruction take up all five places in the results.

## Metadata are collected here

Later there'll be nowhere to take them from. Save with each document:

- an **address** that a person can open, and a page or a section;
- the **title**;
- the **date** of the update, and whether this version is in force;
- the **rights**: who may see it;
- the **language**, the type, the department: whatever users will filter by;
- a **hash** of the content, to know next time whether it has changed.

## Check the result

Documents break silently: the program doesn't fail, there's simply no text. Several automatic checks after loading:

```python
documents = {"rules.pdf": (12, 24_800), "scan.pdf": (8, 95), "menu.html": (1, 310), "price.pdf": (3, 5_900)}
for name, (pages, letters) in documents.items():
    per_page = letters / pages
    print(f"{name:<10} {per_page:>6.0f} letters a page {'<- looks like a scan' if per_page < 100 else ''}")
```

```text
rules.pdf    2067 letters a page 
scan.pdf       12 letters a page <- looks like a scan
menu.html     310 letters a page 
price.pdf    1967 letters a page
```

Besides, open twenty random chunks and read them with your eyes. If you don't understand what a chunk is about, neither the search nor the model will.

And one more question that's worth asking before loading: **should this document be here at all?** Drafts, outdated rules and contradictory instructions produce confident wrong answers. It's better to have 200 current documents than 20,000 of any kind.
