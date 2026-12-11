**1. A container**

```css
.container { width: min(100% - 2rem, 70rem); margin-inline: auto; }
```

**2. Centering**

```css
.center { display: grid; place-items: center; min-height: 100dvh; }
```

**3. A stack** (a column with gaps)

```css
.stack { display: grid; gap: 1rem; }
```

**4. A cluster** (tags, buttons)

```css
.cluster { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
```

**5. A row with something at the end**

```css
.split { display: flex; } .split > :last-child { margin-left: auto; }
```

**6. A responsive grid**

```css
.grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); }
```

**7. A sidebar that wraps by itself**

```css
.sidebar { display: flex; flex-wrap: wrap; gap: 1rem; }
.sidebar > aside { flex: 1 1 15rem; }
.sidebar > main { flex: 999 1 60%; }
```

`999` makes the main part take nearly all the free space; once it can't have 60%, it drops to a new line.

**8. A footer at the bottom**

```css
body { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
```

**9. Text with full-width pictures**

```css
.article { display: grid; grid-template-columns: 1fr min(65ch, 100%) 1fr; }
.article > * { grid-column: 2; }
.article > .wide { grid-column: 1 / -1; }
```

**10. One on top of another**

```css
.overlap { display: grid; } .overlap > * { grid-area: 1 / 1; }
```
