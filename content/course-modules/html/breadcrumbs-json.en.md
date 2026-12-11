Show the way `Home → Tents → Nova` twice: for people and for search engines.

1. For people: navigation called `Breadcrumbs` with a numbered list; the last item is the current page, not a link.
2. For a robot: JSON-LD of the type `BreadcrumbList`, whose `itemListElement` is an array of three `ListItem` with `position` (1, 2, 3) and `name`.
