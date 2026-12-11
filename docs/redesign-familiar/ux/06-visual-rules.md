# Visual rules for the Mandate Registry (11 Dec 2026)

Scope: Mandate Registry prototype, branch `mandates-redesign-familiar`. Evidence: code, `01-ui-audit.md`, `02-inventory.md`, SSR HTML from `localhost:3017`, `@un-eosg/ui` and UN Results. Paths are relative to `website/src/`. No browser test was done. Visual effects come from classes and CSS only.

Reference look: the documents table (`components/table/MandateDataTable.tsx`) and the mandate sidebar (`MandateDetailSheet.tsx` + `@un-eosg/ui` `DetailPanel`).

## 1. The 10 most visible problems (ranked)

1. **Photo tiles control the landing page.** Nine square photo tiles with dark shade, white text and zoom on hover. `components/familiar/landing/parts.tsx:138-180`, `landing.module.css:75-220`.
2. **Two side-panel systems.** The entity panel and the UN System panel use a tinted header, a 4px colour bar, a 30px title and a warm body. The mandate sidebar is white, 20px title, hairlines. `components/look/SidePanel.tsx:37-82`, `look/panel.module.css:41,45-53,120-127`; used by `redesign/OfficePanel.tsx:117-120` and `system-directory/OrgPanel.tsx:34`.
3. **Native dropdowns.** The documents filter sentence has five native `<select>` (`familiar/SentenceFilter.tsx:100`, styled at `familiar.module.css:229-263`). The Reports page has three native selects and a Search button (`app/secretariat/reports/page.tsx:230,241,252`).
4. **Body pages use a full-width photo banner and a 64px light display title.** `app/bodies/[body]/page.tsx:199-217,231-232`, `redesign/body.module.css:3-8`, `look/look.module.css:259-268`. All other h1 are 36px bold.
5. **Five table looks.** Agenda items: no frame, no header fill, inline `style={{fontSize}}` (`AgendaItemsView.tsx:296-330`). Entities and programmes: no frame (`EntitiesProgrammesTable.tsx:148`). Who implements: grid of buttons, 16px (`redesign.module.css:269-310`). Reports: an `<ol>` with no column headers (`body.module.css:305-323`). Focal points: blue header with 2px blue rule (`focal-points/DirectorySummaryTable.tsx:243-258`).
6. **Dark Compare band with yellow accent.** `#1b1a17` band, 24px radius, yellow `#f2c94c` button and links (`redesign/questions.module.css:215-240,307-364`). It is the loudest block on the scroll home and on `/secretariat/compare-versions`.
7. **Chamber photo cards in "Who asks".** 4:3 photo tiles, dark, white text (`questions.module.css:535-647`, `redesign/ChamberCards.tsx:40`). They look like a travel site, not a data tool.
8. **Colour used as decoration.** Area dots in each area row (`questions.module.css:715-720`), area-coloured eyebrows in panels (`panel.module.css:95-103`), dark-filled primary entry card (`landing.module.css:292-297`), black number circles (`familiar.module.css:57-69, 207-219`).
9. **Cards with shadow and lift on hover.** UN System cards (`system-directory/directory.module.css:166-191`), sister-site cards (`parts.tsx:219`), landing entries (`landing.module.css:272-310`). The table look has no shadows.
10. **Heading levels are not consistent.** Focal points h1 is a sentence with hand-written classes (`app/focal-points/directory/page.tsx:50`). Body page h2 is 18px (`page.tsx:332`); landing h2 is 24px (`parts.tsx:73`). Panel sections use h3 18px in OfficePanel (`OfficePanel.tsx:180,223,277`) but 16px in DetailPanel. Hidden duplicate intros (`FamiliarView.tsx:337,343`).

## 2. Rule set

### 2.1 Page header

- One h1 per page. Use `familiar.module.css .h1` (36px / 40px, 700, tracking -0.025em). Tailwind equal: `text-4xl font-bold tracking-tight`.
- Do not put an eyebrow, a code or a small line above the h1. The section tabs (`LandingSectionNav`) are navigation, not a headline. They stay.
- Make the h1 a short noun phrase on section pages ("Documents", "Bodies", "Reports"). Make it a statement only on the landing page.
- Intro: `.intro` (16px, 18px from md), `max-w-3xl`, at most two sentences, `mt-2` below the h1.
- Header block: `pt-8 pb-8`. Search field or controls: `mt-6`.
- Do not use `DisplayTitle size="hero"` on any page.

### 2.2 Section headings

- h2: `text-2xl font-bold tracking-tight` (24px). Lead under it: `mt-2 text-muted-foreground max-w-3xl`.
- h3: `text-lg font-semibold` (18px). h4: `text-base font-semibold`.
- Space above an h2 section: `mt-14` (56px). Use a hairline (`border-t pt-10`) only between large groups.
- No number circles in headings. If a sequence is necessary, write "1." in the same text colour.

### 2.3 The one table style

Copy `MandateDataTable.tsx:191-266`:

- Frame: `overflow-hidden rounded-lg border border-border`.
- `<Table className="table-fixed">` (shadcn `components/ui/table`).
- Header row: `border-b bg-muted hover:bg-muted`. Header cell: `h-10 px-3 text-sm font-medium text-muted-foreground`. Sentence case. No uppercase, no blue.
- Body row: `group cursor-pointer border-b border-border hover:bg-muted`.
- Body cell: `px-3 py-2 align-middle text-sm text-foreground`. Numbers: `text-right tabular-nums`.
- Row action at the end: the chevron box `rounded border border-border bg-white p-1 text-muted-foreground group-hover:border-un-blue group-hover:text-un-blue-text` (`MandateDataTable.tsx:713`).
- Document symbols: `DocumentSymbol` from `@un-eosg/ui`.
- Group rows: `bg-muted/60`, `px-3 py-1.5`, `font-semibold`.
- More than 50 rows: `PaginationControls`. Empty state: `py-8 text-center text-sm text-muted-foreground`.
- Do not use inline `style` for font size.

### 2.4 List rows (not a table)

Use for short lists of 3 to 12 items on the landing page and in panels:

- `<ul className="border-t">`; each `<li>`: `border-b py-3`.
- Grid: label column flexible, figure columns `text-right tabular-nums text-sm`.
- Whole row is the link; hover `bg-muted`. Title `font-medium`, meta `text-sm text-muted-foreground`.

### 2.5 The one side panel

- Shell: shadcn `Sheet` + `SheetContent side="right" hideClose className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl lg:max-w-3xl"` (`MandateDetailSheet.tsx:114-117`). White body. No tint, no colour bar, no photo.
- Content: `DetailPanel` from `@un-eosg/ui`. Header: optional eyebrow (12px uppercase muted, the kind of record: "Entity", "Organization", "Focal point"), title 20px semibold, `headerMetadata` for code and links.
- Controls: `DetailPanelControls` (share, full page where one exists, close).
- Sections: `DetailSection` (16px heading as a question, hairline above, `pt-8`). Fields: `DetailFields` / `DetailField`.
- Smaller panels (focal points): same shell, `sm:max-w-xl lg:max-w-2xl` is allowed.
- Delete `look/SidePanel.tsx` and `look/panel.module.css` after the move.

### 2.6 Pickers

No native `<select>` anywhere.

| Need | Component |
|---|---|
| Single choice, short list (< 10) | `SegmentedControl` (`@un-eosg/ui`) for 2-4 items; shadcn `Popover` + `Command` list for more |
| Single choice, long or grouped list | `HierarchicalSingleSelect` (`@un-eosg/ui`, already in `AgendaItemsView.tsx:254`) |
| Multi choice with counts | `FilterPopover` (`@un-eosg/ui`) |
| Multi choice, grouped | `HierarchicalMultiSelect` (`@un-eosg/ui`) |
| Search and select (symbol, entity) | shadcn `Popover` + `Command` with `CommandInput`; `compare/SymbolPicker` as the model |
| Free text | `SearchInput` (`@un-eosg/ui`) |

- In the filter sentence, the trigger is the word: `font-semibold`, thin underline, chevron. Chosen: `text-un-blue-text`, 2px underline. Keep the look of `familiar.module.css:229-260`; change the element to a `PopoverTrigger`.
- Filters apply at once. No Search button.

### 2.7 Buttons and links

- "More" link: `familiar.module.css .more` (14px, 600, `--link`, `ArrowRight size-4`). Text: "All 2,754 documents", not "See more".
- External link: same, with `ArrowUpRight size-3.5`.
- Primary button: shadcn `Button` default. Secondary: `variant="outline"`. One primary button per view at most.
- No yellow, no black filled buttons.

### 2.8 Figures

- `dl` grid; `dd` 36px light 300 `tabular-nums` (`familiar.module.css:152-158`); `dt` 14px muted below.
- At most four figures in one row. Only on the landing page and section overviews.

### 2.9 Chips and pills

- Use `Chip` from `@un-eosg/ui` only. `dense` in tables, `comfortable` elsewhere.
- Tone `neutral` for labels; `selected` only for an active filter; `ghost` for "add filter".
- Document symbols are not chips: use `DocumentSymbol`.

### 2.10 Photos

- Landing page: allowed, small. Max 64 x 64px thumbnail (`rounded-md object-cover`) at the start of a list row, or one band 160px high. No text on photos. No zoom on hover.
- Content pages (Bodies, body detail, Entities, Reports, System, Focal points): no photos. Exception: none.
- Panels: no photos.

### 2.11 Colour

- UN blue (`un-blue-text`) only for links, selection, focus and the active tab.
- Text: `foreground`, `muted-foreground`. Surfaces: white and `bg-muted`. Do not use `--surface-warm` for new work.
- Area colours: yes in a chart bar or a 8px dot in a legend. No in panel headers, eyebrows, row backgrounds, borders or text.
- Body colours (`body-colors.ts`): only in charts.
- No dark bands.

### 2.12 Spacing scale

Use the Tailwind 4px scale. Allowed steps: 1, 2, 3, 4, 6, 8, 10, 14 (= 4, 8, 12, 16, 24, 32, 40, 56px).

- Page container: `mx-auto max-w-6xl px-6 md:px-12 lg:px-16` (equal to `questions.module.css .container`).
- Header to first section: `mt-10`. Between sections: `mt-14`. Heading to content: `mt-6`. Inside a row: `py-3`. Table cell: `px-3 py-2`.
- Radius: `rounded-lg` (8px) for frames and inputs, `rounded` (4px) for symbols. No 16px or 24px radius. No shadows on static blocks.

## 3. Changes per page type

**Landing (`familiar/landing/LandingPage.tsx`).** Keep `Hero` h1 (`text-4xl font-bold`). Replace `HeroEntries` entry cards (`landing.module.css .entry`) with list rows (2.4); remove the dark primary entry. Replace `DocumentsTable` (`parts.tsx:90`, `.docTable`) with the table style (2.3), 5 rows. Replace `AreaMosaic` with an area list: one row per area, columns "Area", "Entities", "Documents", optional 48px thumbnail. `landing-data.ts` has `entities` per area but no document count; add a distinct cited-document count per area (one new query in `lib/data/`). Replace the `.band` focal block with a plain section. Remove `SisterSites` card shadows; use list rows.

**Documents (`/secretariat`, `FamiliarView` + `SentenceFilter`).** Keep the table. Change each `<select>` in `SentenceFilter.tsx:100` to `Popover` + `Command` (bodies, subjects: grouped with `CommandGroup`), `SegmentedControl` is not suitable in a sentence. Remove `hidden={landing}` duplicate intros (`FamiliarView.tsx:337-343`).

**Bodies (`/secretariat/who-asks`, `/secretariat/agenda-items`).** Replace `ChamberCards` photo tiles with a table: Body, Documents, Agenda items, Latest session. Change `AgendaItemsView.tsx:296-330` to the table style: add frame, `bg-muted` header, remove inline `style`, `h-10 px-3`. Give the two views different h1: "Bodies" and "Agenda items".

**Body detail (`app/bodies/[body]/page.tsx`).** Remove the banner `figure` (lines 199-217). Remove `Eyebrow` and `DisplayTitle hero` (231-232); use `<h1 className={familiar.h1}>`. Put the facts `dl` in the figures style (2.8). `AgendaTable` to the table style. "Other chambers" h2 to `text-2xl font-bold`, as a list, not photo cards.

**Entities, by priority area (`/secretariat/who-implements`).** Keep `<details>` per area, but remove `areaDot` and use `font-semibold` names. Change `OfficeRows` (`redesign.module.css:269-310`) to the table style inside each area: Code, Entity, Documents (bar optional, neutral ink), Expenditure. Row click opens the entity panel.

**Entities, by budget structure (`EntitiesProgrammesTable.tsx:148`).** Add the frame and `bg-muted` header. Add paging or collapsed parts (188-204 rows now). Distinct h1: "Budget structure".

**Entity panel (`redesign/OfficePanel.tsx`).** Move from `SidePanel` to `Sheet` + `DetailPanel`. Eyebrow "Entity · <area>", in muted grey. Title = entity name; `headerMetadata` = code + "Show N documents" link. Each block ("Mandates", "Who asks", "Cross-citations", "Resources", "Results", "Contacts", "Subprogrammes") becomes a `DetailSection` with a question heading. Remove `text-[var(--area-ink)]` (`OfficePanel.tsx:333`). Bars: neutral `--data-ink`.

**Reports (`app/secretariat/reports/page.tsx`).** Replace the GET `FilterForm` and its selects (230-260) with `HierarchicalSingleSelect` (body, entity) and `Popover` + `Command` (year, series); live filter. Replace the `<ol>` of `body.reportRow` with the table style: Symbol, Title, Date, Mandates. Use `PaginationControls`. Active filters: `Chip tone="selected"` with remove icon.

**Compare (`/secretariat/compare-versions`, `redesign/CompareBand.tsx`).** Remove the dark band: white page, no `.compare` class. Example pairs as list rows with two `DocumentSymbol` and an arrow. The two inputs become the `SymbolPicker` combobox from `/compare`. Remove the h2 that repeats the h1.

**UN System (`system-directory/*`).** Replace card grid (`directory.module.css:166-191`) with the table style per group: Organization, Type, Links. Remove shadow and lift. Org panel: `Sheet` + `DetailPanel` as above.

**Focal points (`app/focal-points/directory/page.tsx`, `DirectorySummaryTable.tsx`).** h1 "Focal points" with `familiar.h1`; the sentence goes in the intro. Header row: change `bg-un-blue-tint-50 border-b-2 border-un-blue ... tableHeader` to `bg-muted` + `text-sm font-medium text-muted-foreground`. Panel: keep `DetailPanel`; remove the uppercase eyebrow text "Focal point designation" or shorten it to "Focal point".

## 4. Ideal landing page (outline)

Same order and tone as the scrolling home (`FamiliarView` layout=scroll), but each question has one short answer and one link.

```
[Site header]
------------------------------------------------------------------
See what the UN is asked to do                       <- h1, 36px bold, no eyebrow
Member States give the UN its tasks in resolutions   <- intro, 2 lines
and decisions. Find them, who adopted them, ...
[ Search documents, bodies, entities ...      (/) ]  <- HomeSearchField

2,754 documents   41 bodies   107 entities   350 focal points   <- figures, 36px light
------------------------------------------------------------------
What is the UN asked to do?                          <- h2 24px
The documents cited most in the 2027 budget.
+-------------------------------------------------------------+
| Symbol        | Title                       | Body | Year | > |  <- table style, 5 rows
| A/RES/79/1    | ...                         | GA   | 2024 | > |
+-------------------------------------------------------------+
All 2,754 documents ->

Who asks?
The four main bodies adopt most documents.
 General Assembly            1,412 documents   ->     <- list rows, no photo
 Security Council              388 documents   ->     (48px thumbnail allowed)
 Economic and Social Council   210 documents   ->
 Human Rights Council          301 documents   ->
All bodies ->

Who implements?
107 Secretariat entities, in nine priority areas.
 Area                               Entities   Documents
 Peace and security                    24        812    ->   <- list rows,
 Development                           31        954    ->      8px area dot
 ...                                                            in legend only
All 107 entities ->

How is it implemented?
The Secretary-General reports on the work.
 A/80/123  Title of the latest report       3 Dec 2026  ->   <- 3 rows
All 1,204 reports ->

Whom to contact?
350 focal points in 62 entities.
[ Entity name or code ...  ]  [Search]                <- one input, outline button
All focal points ->

Compare versions
See what changed between two versions of a resolution.
[ Older symbol v ] -> [ Newer symbol v ]  [Compare]   <- SymbolPicker
------------------------------------------------------------------
One entity, three views:  Mandate Registry · UN Results · Open UN  <- one text line
What is a mandate?  (2 sentences)  How the registry is made ->
[Footer]
```

Notes:

- All numbers, symbols and area names in the sketch are placeholders. They are not data. Only 2,754 (documents) and 107 (entities) come from the audit and the inventory.
- Sections are separated by `mt-14`, with no bands, no cards and no shadows.
- Each section has a heading (question), one lead line, at most 5 rows, and one "All N ..." link.
- The only colour is UN blue for links and the area dot in the legend.
- The per-area "Documents" count needs a new data field (see section 3, Landing).
