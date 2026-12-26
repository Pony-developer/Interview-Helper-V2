The rules of the shop have been extracted from a PDF page by page. Turn them into clean paragraphs.

**`repeated(pages, share)`** finds headers and footers. On each page look at the first `EDGE` and the last `EDGE` non-empty lines and count on how many pages each `mask(line)` occurs. Return those that are on at least `share` of the pages. If there are fewer than 3 pages, there's nothing to compare: return an empty set.

**`clean(pages)`** returns pairs (page number from 1, paragraph):

- remove the found headers and footers, but only at the edges: the same words in the middle of a page may be part of the text;
- squeeze the spaces inside lines;
- an empty line ends a paragraph, and a line that matches `ITEM` begins a new one;
- the other lines join the paragraph with a space. If the paragraph ends with a hyphen and the next line begins with a **lowercase** letter, join without the hyphen: `deliv-` + `ery` is `delivery`;
- a paragraph may continue on the next page. If the last one doesn't end with one of `.!?:;»”"`, and the first one on the new page begins with a lowercase letter, join them by the same rule; the number is that of the page where it began.

**`needs_ocr(pages, minimum)`**: the numbers of the pages with fewer than `minimum` letters (`isalpha`).

The rules aren't perfect: "well-known" at the end of a line would lose its hyphen. For search that's a small loss.

## Expected output

```text
['confidential', 'lampa llc rules for customers', 'page # of #']
1 'Returns'
1 'A lamp can be returned within 14 days of the day of delivery. The customer needs:'
1 '- the receipt;'
1 '- the box, if there is one.'
1 'The money comes back to the card, and the bank may take up to 5 days.'
2 'Delivery'
2 'Page 2 of 4 of the old rules is no longer in force. The courier calls beforehand.'
4 'Warranty: 24 months. A well- Known brand gives more.'
4 'It covers:'
4 '1) the switch;'
4 '2) the wire.'
scans: [3] [1]
two pages aren't enough to judge: set() [(1, 'One line.')]
```
