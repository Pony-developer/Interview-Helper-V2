A Power Pages template: show the cases from `cases.results.entities` as a list inside a section with the heading `My cases`.

- Each case is a list item with a link `/case?id={{ c.incidentid }}` and the text of `c.title`, escaped.
- If there are no cases, an item `No cases yet`: `{% else %}` in the loop.
