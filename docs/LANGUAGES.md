# Website languages (English and Telugu)

The website is in **English** (`/land`, `/about` …) and **Telugu** (`/te/land`, `/te/about` …).
A "తెలుగు" / "English" button in the header (phones too) opens the same page in the other language.

## What is translated

- **All of the website's own text**: menus, buttons, forms, filters, error messages, page titles.
  English is in `web/src/i18n/en.ts`, Telugu in `web/src/i18n/te.ts` (same keys; the build fails if
  one is missing). To change a Telugu word, edit `te.ts` and deploy.
- **Website content from the admin panel** (home page text, steps, values, FAQs): while it is still
  the starting text, Telugu pages show its Telugu version (`web/src/i18n/content.ts`). Anything the
  team edits in the admin shows exactly as typed, on both languages.
- **Property type names** (Residential Plot, Agricultural Land …): Telugu names in
  `web/src/i18n/terms.ts`; a new type not listed there shows in English.
- **Messages from the enquiry and site-visit forms**: Telugu in `web/src/i18n/messages.ts`.
- **Terms, Privacy and Disclaimer**: Telugu in `web/src/i18n/legal-te.ts`, matched section by section
  to the English text published in the admin. A section edited in the admin shows in English on the
  Telugu page (with a note) until its Telugu is added there. Telugu legal pages say the English text
  applies if the two ever differ. Have the legal advisor's final wording translated the same way.

## What stays in English

- Property titles, descriptions, highlights, place names, amenities (entered in the admin).
- Emails sent to customers and the sales team.
- Enquiries keep whatever the customer typed (the default message is in Telugu on Telugu pages).

## Search engines

Every page tells Google about its other-language version (hreflang), and `sitemap.xml` lists both.
Telugu pages use the Noto Sans Telugu font, loaded only on pages with Telugu text.
