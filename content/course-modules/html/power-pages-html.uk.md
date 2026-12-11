**Power Pages** — публічний сайт на даних Dataverse. Його сторінки — HTML із **Liquid**, мовою шаблонів, що виконується на сервері:

```html
{% if user %}
  <p>Hello, {{ user.fullname | escape }}!</p>
{% else %}
  <p><a href="/SignIn">Sign in</a></p>
{% endif %}
```

- `{{ … }}` виводить значення;
- `{% … %}` — команда: умова, цикл, вставка;
- `|` — фільтр: `escape`, `upcase`, `date: 'dd.MM.yyyy'`, `default: '—'`.

Браузер дістає готовий HTML без Liquid.

## Список із Dataverse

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

`{% entityform name: 'Case' %}` і `{% entitylist id: page.adx_entitylist.id %}` вставляють готові форми та списки; `{% include 'Header' %}` — інший веб-шаблон.

## Безпека

`{{ request.params['q'] }}` виводить те, що стоїть в адресі. Без `| escape` це XSS! Екрануйте **все**, що могла ввести людина: і в тексті, і в атрибутах.

Дозволи на таблиці налаштовують на сервері; сховати кнопку через `{% if %}` — не захист.

Сайти побудовано на Bootstrap, тож класи `container`, `row`, `col-md-6`, `btn btn-primary` до ваших послуг, а семантика — за вами.
