## Картка в месенджері

Коли хтось надсилає посилання, месенджер бере назву, текст і картинку з тегів *Open Graph*:

```html
<meta property="og:title" content="Tents for two">
<meta property="og:description" content="12 models from 900 grams">
<meta property="og:image" content="https://spaceclub.ua/og/tents.jpg">
<meta property="og:url" content="https://spaceclub.ua/tents">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
```

- тут `property`, а не `name`;
- адреса картинки **абсолютна**, розмір 1200×630;
- X (Twitter) бере решту з `og:`.

## Структуровані дані

`JSON-LD` повідомляє пошуковику факти словами зі словника *schema.org*: ціну, рейтинг, дату. Тоді результат може показати зірочки, ціну, час приготування.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Tent Nova",
  "offers": {
    "@type": "Offer",
    "price": "149.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  }
}
</script>
```

Це дані, а не код: браузер їх не виконує. Типи: `Article`, `Product`, `Recipe`, `Event`, `Organization`, `BreadcrumbList`, `FAQPage`, `LocalBusiness`.

Два правила: описуйте лише те, що **є на сторінці**, і пишіть правильний JSON: подвійні лапки, без коми в кінці. Якщо значення ввів користувач, екрануйте `<` як `<`: інакше `</script>` у ньому вирветься назовні.
