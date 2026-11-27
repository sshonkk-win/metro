# metro.css

A Windows-Phone-style ("Metro") UI kit. Pure CSS, no build step, no dependencies.
Flat colored tiles, huge light type, square controls and turnstile-style motion.

## Files

| file | what it is |
| --- | --- |
| `metro.css` | the library |
| `metro.js` | optional helpers (theme toggle, tabs, dialogs, press tilt, sideways scrolling) |
| `docs.html` | full documentation with live demos and copyable code. open it in a browser (keep it next to the other two files) |

## Quick start

```html
<link rel="stylesheet" href="metro.css">
<script src="metro.js"></script>   <!-- optional -->

<body class="mt mt-lower">
  <div class="mt-container">
    <h1 class="mt-display">hello</h1>
    <button class="mt-btn mt-btn--fill">press me</button>
  </div>
</body>
```

- Every class starts with `mt-`. Nothing is styled outside an element that has `.mt` on it, so it is safe to add to an existing site.
- `mt-lower` makes text lowercase, like the original design.
- Light and dark mode are built in and follow the system. Force one with `<html data-mt-theme="dark">`.

## What's inside

Tiles (all sizes, live tiles) · panorama layout · pivot/tabs · buttons · text input, textarea, select ·
checkbox, radio, toggle, slider · progress bar, dots and ring loaders · chips, alerts, dialogs ·
lists, tables, app bar · entrance animations · light/dark theming with CSS variables.

See `docs.html` for how to use each one.

## Using it on several sites

Copy the files into each project, or host them once and link them by URL.
To restyle per site, override variables in your own CSS instead of editing `metro.css`:

```css
:root { --mt-accent: #c4006a; --mt-on-accent: #fff; --mt-font: "Inter", sans-serif; }
```
