Шаблон Power Pages: покажіть звернення з `cases.results.entities` списком у розділі із заголовком `My cases`.

- Кожне звернення — пункт списку з посиланням `/case?id={{ c.incidentid }}` і текстом `c.title`, екранованим.
- Якщо звернень немає — пункт `No cases yet`: `{% else %}` у циклі.
