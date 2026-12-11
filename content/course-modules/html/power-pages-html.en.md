**Power Pages** is a public site on Dataverse data. Its pages are HTML with **Liquid**, a template language that runs on the server:

```html
{% if user %}
  <p>Hello, {{ user.fullname | escape }}!</p>
{% else %}
  <p><a href="/SignIn">Sign in</a></p>
{% endif %}
```

- `{{ … }}` puts out a value;
- `{% … %}` is a command: a condition, a loop, an insertion;
- `|` is a filter: `escape`, `upcase`, `date: 'dd.MM.yyyy'`, `default: '—'`.

The browser gets ready HTML, without Liquid.

## A list from Dataverse

```html
{% fetchxml contacts %}
<fetch top="10">
  <entity name="contact">
    <attribute name="fullname" />
  </entity>
</fetch>
{% endfetchxml %}

<ul>
  {% for c in contacts.results.entities %}
    <li>{{ c.fullname | escape }}</li>
  {% else %}
    <li>No contacts</li>
  {% endfor %}
</ul>
```

`{% entityform name: 'Case' %}` and `{% entitylist id: page.adx_entitylist.id %}` insert ready forms and lists; `{% include 'Header' %}` inserts another web template.

## Safety

`{{ request.params['q'] }}` puts out what stands in the address. Without `| escape` it's XSS! Escape **everything** that could have been typed by a person: in text and in attributes.

Table permissions are set up on the server; hiding a button with `{% if %}` isn't protection.

The sites are built on Bootstrap, so the classes `container`, `row`, `col-md-6`, `btn btn-primary` are at your service, and the semantics are up to you.
