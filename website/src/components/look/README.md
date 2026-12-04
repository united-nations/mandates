# look

A local copy of the Results look (`results/src/components/look/`): tokens,
type scale, Eyebrow, DisplayTitle, SectionTitle, SubTitle, BigNumber,
ActionPill, card and warm-band surfaces, PillToggle, SidePanel, and the nine
priority areas (names, short names, data colours, order, chapter photos).

- The tokens are scoped to `[data-look]` (wrap a page in `LookScope`), so the
  existing pages of this site do not change.
- `PillToggle` and `SidePanel` are client components; import them from their
  own files. Everything in `index.ts` is safe in Server Components.
- Photos: `public/images/priority-areas/`, from the Report of the
  Secretary-General on the Work of the Organization 2026
  (https://www.un.org/en/annualreport). Each photo has its credit in
  `priority-areas.json`; always show the credit with the photo.

This folder mirrors Results. Change Results first, then copy here. Later the
look should move into `@un-eosg/ui`, and this folder should go.

`home.module.css` mirrors `results/src/components/home/home.module.css`
(lead, figures, photo mosaic, bands, entry links).
