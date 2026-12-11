The head works, but slowly. Put it in order:

1. the encoding must be first;
2. the server of fonts must be connected to before the stylesheets;
3. the statistics shouldn't hold up the page: `async`;
4. the `print.css` shouldn't hold it up either;
5. the app's script runs after the page, and the main picture `hero.avif` is preloaded with a high priority.
