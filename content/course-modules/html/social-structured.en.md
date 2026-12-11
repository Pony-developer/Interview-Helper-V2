## A card in a messenger

When someone sends a link, the messenger takes the title, the text and the picture from the *Open Graph* tags:

```html
<meta property="og:title" content="Tents for two">
<meta property="og:description" content="12 models from 900 grams">
<meta property="og:image" content="https://spaceclub.ua/og/tents.jpg">
<meta property="og:url" content="https://spaceclub.ua/tents">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
```

- here it's `property`, not `name`;
- the address of the picture is **absolute**, the size 1200×630;
- X (Twitter) takes the rest from `og:`.

## Structured data

`JSON-LD` tells a search engine facts in the dictionary of *schema.org*: the price, the rating, the date. Then the result may show stars, a price, a recipe's time.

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

It's data, not code: the browser doesn't run it. Types: `Article`, `Product`, `Recipe`, `Event`, `Organization`, `BreadcrumbList`, `FAQPage`, `LocalBusiness`.

Two rules: describe only what's **on the page**, and write valid JSON: double quotes, no comma at the end. If a value comes from a user, escape `<` as `<`: otherwise `</script>` inside it will break out.
