Give `.box` a background that works everywhere, and a better one where it's supported:

1. first a plain `tomato`;
2. then, inside `@supports (color: oklch(0 0 0))`, the color `oklch(0.7 0.15 200)`;
3. and inside `@supports not (display: hologram)` show the note `.old` (hidden by default).
