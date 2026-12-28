# SkyFab — Gulf lifestyle website template (English / Arabic)

Open `index.html` in a browser. Add `?lang=ar` for Arabic.

## Editing text
Each English line in `index.html` has its Arabic next to it in `data-ar` (`data-ar-placeholder` for form fields). Change both together. A few messages are in `assets/js/main.js`.

## Editing styles
    npm install
    npm run build      # or: npm run dev

Themes and layout are in `src/styles.css`; type and corner radius in `tailwind.config.js`.

## Before launch
- Replace the placeholder phone (also in the WhatsApp link), email, addresses, prices, FAQ answers and legal text.
- Have a native speaker review the Arabic. The legal and 404 pages are English only.
- Forms: set `data-endpoint`. While empty, nothing is sent, although a success message shows.
- There is no payment. "Request this order" fills the contact form.
- Photos are stock (see `assets/img/CREDITS.md`).
- Do not upload `_backup/` or `node_modules/`.
