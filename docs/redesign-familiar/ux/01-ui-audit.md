# UI consistency audit (11 Dec 2026, Landing A)

Reference look: the documents table and the mandate sidebar.

## Native pickers to replace
- SentenceFilter (documents table): 5 native `<select>` with optgroups.
- Reports page: native selects (body, entity, year), a GET form with a Search button (filters apply on submit; the documents table applies them live).
- CompareBand (/secretariat/compare-versions): two plain inputs; /compare uses the combobox `compare/SymbolPicker`.
- Available: shadcn Select, Popover, Command (unused), Chip; ColumnHeaderFilter uses Popover + Chip + Input.

## Side panels: two systems
- Mandate sidebar: shadcn Sheet + DetailPanel, 672–768px, white, 20px title, 16px section h2 with hairlines, share / full page / close buttons.
- Entity panel and System org panel: custom look/SidePanel, 640px, warm #f7f5f1, area-tinted header with 4px bar, coloured eyebrow, 30px title, 18px headings, no hairlines, close only.
- Focal-point panel: Sheet + DetailPanel, narrower, uppercase eyebrow, h3 sections.

## Tables: five looks
- Documents (reference): rounded border, bg-muted header, 14px cells, row click, blue symbol pills, PaginationControls.
- Agenda items, Entities and programmes: no wrapper, no header fill, tighter cells, inline styles, icon links, 188–204 rows with no paging.
- Who implements: a grid of button rows, 16px, warm hover.
- Reports: an `<ol>` of grid rows, no column headers, dark rule, underlined external symbols, own pager.
- Focal points: blue-tinted header, uppercase labels.

## Headings
- Eyebrow above h1 on all Secretariat subpages (LandingSectionNav).
- Same h1 for two views (Bodies / Bodies, Entities / Entities).
- Compare: h2 repeats h1. Focal points h1 is a sentence with hand-written classes.

## Odd HTML
- Hidden duplicate intros (`hidden={landing}`).
- 2,754 / 2,656 / 2,637 cited-document counts with no explanation.
