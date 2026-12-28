# Maison Véra — lifestyle website template

Open `index.html` in a browser. No server or build step is needed to view it.

## Editing styles
Tailwind classes are compiled into `assets/css/styles.css`. After changing classes:

    npm install
    npm run build      # or: npm run dev (rebuilds on save)

## Structure
- `index.html`, `privacy.html`, `terms.html`, `404.html`
- `src/styles.css` — themes, shadows, effects (edit this, not the compiled file)
- `tailwind.config.js` — corner radius, spacing, type scale
- `assets/js/main.js` — behaviour and animations (Motion, vendored in `assets/js/vendor/`)
- `assets/img/` — photos; see `CREDITS.md`

## Before launch
- Forms: set `data-endpoint` on each form. While empty, nothing is sent, although a success message shows.
- Bag: kept in the visitor's browser. "Request this order" fills the contact form; there is no payment.
- Replace the brand name, copy, prices, addresses, reviews, social counts and legal text. All are placeholders.
- Replace the stock photos. The "film" section is an animated still, not a video.
- `_backup/` holds your original page. Do not upload it.
