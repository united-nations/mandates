# Landing D: UI review against the visual rules (11 Dec 2026)

Scope: the built "Landing D" prototype (`?home=landing-d`), worktree `mandates-redesign-familiar`. Rules: `06-visual-rules.md`, plus the decided change (on tab pages the h1 is the question, the tab label is the noun) and the owner direction. Evidence: code, and SSR HTML from `localhost:3017`. No browser test was done. Paths are relative to `website/src/`.

Not in scope: `PrototypeBar` / `LayoutBand` (dark band, uppercase "Prototype"). They are tooling.

## 1. Findings per page

### / (Landing D)

Correct: one h1 (36px bold), no eyebrow, h2 24px, `mt-14` between sections, chamber thumbnails 48x32px with no text and no zoom, no native `<select>`.

| # | Place | Problem | Fix |
|---|---|---|---|
| L1 | `LandingD.tsx:446-448` → `ResourceLink.tsx:19`, `app/secretariat/FurtherResources.tsx:56-61` | "Further resources": cards with `rounded-2xl`, two shadows, lift on hover. h2 has a decorative rule after it. Rules 2.12, section 1 #9. | Replace the card grid with list rows: `<ul className="border-t">`, `<li className="border-b py-3">`, title `font-medium`, URL `text-sm text-muted-foreground`, `ArrowUpRight size-3.5`. Remove `after:h-px …` on line 56. |
| L2 | `landing/parts.tsx:261-266` (`FocalSearch`) | Black filled button `bg-[#1a1a1a] text-white`. Rule 2.7. | `<Button type="submit" variant="outline" className="h-10">Search</Button>`. |
| L3 | `LandingD.tsx:66-69`, rendered by `QuestionNav.tsx:36-38`, `familiar.module.css:207-219` | Black number circles in the "On this page" bar. Rule 2.2. | Set `number: ''` for all items, or drop `.navNumber` rendering. |
| L4 | `LandingD.tsx:174,248,262,373,395,407` | "More" texts are not the same: "All bodies", "All focal points" (no number), "All 43,092 documents, with filters", "All UN System organizations", "Compare any two versions". Rule 2.7. | `All ${mandating.length} bodies`, `All ${n(focal.designations.length)} focal points`, `All ${n(figures.documents)} documents`, `All ${system.organizations} organizations`. |
| L5 | `LandingD.tsx:246-250` vs `:481` | The documents link is under the table; all other links are in the heading column. | Put the documents link in the heading block (`mt-6`) as the others, or put all links under their rows. One position. |
| L6 | `LandingD.tsx:315-320` | 8px area dot in each area row. Rule 2.11: dot only in a legend. | Remove `lead`, or accept it as a deliberate legend (owner decision). |
| L7 | `ExampleCarousel.tsx:50` | Preview panel has a shadow and a stronger shadow on hover. Rule 2.12. | `className="group relative mt-3 block rounded-lg border bg-white hover:border-un-blue …"`; remove both `shadow-[…]`. |
| L8 | `LandingD.tsx:224,480` | Lead under h2 is `mt-3`. Rule 2.2: `mt-2`. | `mt-2`. |
| L9 | `familiar.module.css:135` | `.figuresRow` gap `1.25rem` (step 5, not allowed). | `gap: 1.5rem 2rem`. |

### Row tables on / compared with the documents table (`RowTable.tsx`)

Same: frame `rounded-lg border`, header `h-10 bg-muted px-3 text-sm font-medium text-muted-foreground`, `hover:bg-muted`, hairlines, `text-sm`, numbers `text-right tabular-nums`.

Different:

1. Row height. `RowTable.tsx:52` `min-h-12` (48px). Documents rows are 40px (`py-2` + `min-h-6`). Fix: `min-h-10`.
2. Two lines per row (`sub`, line 57-61). Documents rows are one line (`line-clamp-1`). On `/secretariat/who-asks` the same `sub` repeats four times (`FamiliarView.tsx:483`). Fix: remove that `sub`; keep `sub` only where it has data (reports, compare).
3. Title weight. Line 56 `font-medium`; documents title is normal weight. Rule 2.4 (list rows) asks `font-medium`. The component says "look of the documents table". Choose one: table look (`font-normal`) or list look (no header bar).
4. Row action. Line 69-72 plain `ChevronRight`, hover `text-foreground`. Documents table: chevron box. Fix: `<span className="inline-flex rounded border border-border bg-white p-1 text-muted-foreground group-hover:border-un-blue group-hover:text-un-blue-text"><ChevronRight className="size-3.5" /></span>`.
5. Header is a `div` with `aria-hidden` and `gap-4`, not `<th>` with `px-3`. Visually equal; semantically not a table.

### /secretariat (documents)

Correct: h1 is the question, tabs above, intro, `SentenceFilter` uses `ChoicePicker` (Popover + Command), page size is Radix Select (not native). No problems found in the visible page.

- `LandingSectionNav.tsx:158-179`: the view switch is a home-made pill (`rounded-full`, `bg-un-blue-surface`). Rule 2.6: `SegmentedControl` from `@un-eosg/ui`. Shows on Who implements / Entities and programmes.

### /secretariat/who-asks

- `FamiliarView.tsx:491,509`: h2 has `styles.h3` (18px). Rule: h2 24px. Fix: `styles.h2`, and add an h2 "The four main bodies" above the first `Rows` (line 477), so all three groups have a heading.

### /secretariat/who-implements

- `FamiliarView.tsx:601` + `questions.module.css:416-420`: two figures stack in one column; `gap 1.25rem`, `margin-top 1.75rem` are not on the scale. Fix: use `styles.figuresRow` (2 columns).
- `questions.module.css:701`: area row padding `0.875rem` → `0.75rem 0.25rem`. `:709` hover `--surface-warm` → `var(--muted)`. `:716-717` dot 12px → `0.5rem`.
- `FamiliarView.tsx:663`: h4 with no h3 above. Fix: `h3 className={styles.h3}`.
- `OfficeRows` (`redesign.module.css:268-355`) is close to the table look. Differences: no chevron box; name underlines on hover (`:316-319`). Fix: add the chevron box column; remove the underline.

### Entity panel (`OfficePanel.tsx`, `look/SidePanel.tsx`)

`SidePanel` now uses `Sheet` + `DetailPanel`, same shell as `MandateDetailSheet`. Correct. Callers break it:

- `OfficePanel.tsx:125`: eyebrow is the area name. Rule 2.5: kind of record. Fix: `eyebrow="Entity"`; put the area in `meta`.
- `OfficePanel.tsx:148` `style={areaStyle(...)}` and `:369` `text-[var(--area-ink)]`: area colour in text. Fix: remove the style; `text-muted-foreground`.
- `OfficePanel.tsx:190-198…`: sections are `<section>` + `h3 text-base` in `grid gap-10`, nouns ("Mandates", "Reports"). Document sidebar uses `DetailSection` (hairline, `pt-8`, question heading). Fix: use `DetailSection`.
- `system-directory/OrgPanel.tsx:37-41`: eyebrow is group name. Fix: `eyebrow="Organization"`.

### /secretariat/entities-and-programs (`components/EntitiesProgrammesTable.tsx`)

- `:156,:162` header cells `px-1 sm:px-2`, `pr-1 pl-3`. Fix: `h-10 px-3 text-sm font-medium text-muted-foreground`.
- `:196,:262,:291` body cells `px-1 py-1` (rows about 28px). Fix: `px-3 py-2 align-middle text-sm`.
- `:193` `<TableRow>` has the default `hover:bg-muted/50`. Fix: `className="group border-b border-border hover:bg-muted"`.
- `:269,:300` bars `bg-un-blue`. Rule 2.11. Fix: `bg-foreground/35` (as `.officeBar`).
- `:284-286` blue `CircleArrowRight`. Fix: the chevron box.

### /secretariat/reports

h1 "How is it implemented?", `ReportFilters` uses `ChoicePicker` and no Search button. Correct. The list is not the table look:

- `body.module.css:315-320` row padding `0.75rem` all round. Fix: `0.5rem 0.75rem`.
- `:357-362` date 13px; `:392` series 12px; `:369-371` mandates 13px. Fix: all `0.875rem`, meta `text-muted-foreground`.
- `:345-356` symbol is a blue underlined link. Fix: `DocumentSymbol`.
- Row has hover but is not one link and has no chevron box. Fix: make the row the link, or remove the hover.
- `page.tsx:245` + `body.module.css:290-299` chips black filled (`--data-ink`). Fix: `Chip tone="selected"`.
- `page.tsx:367` + `body.module.css:405-410` pager pills on `--surface-warm-strong`. Fix: `PaginationControls`.

### /bodies/GA

No photo banner in Landing D. Correct.

- `page.tsx:301-306`: breadcrumbs above the h1. Owner: "no small line above". Open decision (see section 3).
- `page.tsx:408` `SectionTitle` (h2, `--type-section` 26-36px, light suffix). Fix: `<h2 className={familiar.h2}>`.
- `page.tsx:523-525` h2 `text-lg` (18px). Fix: `familiar.h2`.
- `page.tsx:407` `mt-16 sm:mt-20`, `:521` `mt-20`, `:529` `mt-5`. Fix: `mt-14`, `mt-14`, `mt-6`.
- `body.module.css:55-79` facts: `dd` clamp 28-40px, `dt` 13px, gap `1.25rem`. Fix: `styles.figuresRow` values (36px, 14px).
- `body.module.css:87-111` session pills: warm ground, black current. Fix: `SegmentedControl`, or text links with the active-tab underline.
- `AgendaTable.tsx` + `body.module.css:118-218`: no frame, header 12px 600 with a dark rule (`:141`), titles 15px (`:166`), counts 17px light (`:172`), `:target` yellow (`:159`), group hover warm (`:210`). Fix: frame `rounded-lg border`; header `h-10 bg-muted px-3 text-sm font-medium text-muted-foreground`; cells `px-3 py-2 text-sm`; `:target` `bg-muted`; hover `bg-muted`.

### /compare

- `compare.module.css:64-84` uppercase tag with black number circle. Fix: `text-sm font-medium text-muted-foreground`, "Older version" / "Newer version", no circle.
- `compare.module.css:652-663` example cards with shadow and lift. Fix: table or list rows (as Landing D Compare rows).
- `page.tsx:180-183` `SectionTitle` with `mb-4 text-2xl!`. Fix: `<h2 className={`${familiar.h2} mt-14`}>`, content `mt-6`.
- `compare.module.css:42-47` lead 17px. Fix: `familiar.intro`.
- `look.module.css:197-207` `.action` is a pill button. Fix: shadcn `Button`.

### /system/resources

- `directory.module.css:166-191` cards: 16px radius, shadow, lift. Fix: table look per group.
- `:124-131` 4px group colour bar on the h2. Fix: remove `border-inline-start`.
- `:103-113` jump list pills; `:305-315` warm doc pills; `:346-356` warm logo box. Fix: text links; `Chip` neutral; no logo box.

### /focal-points/directory

- `app/focal-points/directory/page.tsx:50`: h1 is a sentence with own classes and `mb-4`. Fix: `<h1 className={familiar.h1}>Focal points</h1>`, sentence into the intro.
- `DirectorySummaryTable.tsx:243,256,258`: blue header, 2px blue rule, uppercase 12px. Fix: `bg-muted hover:bg-muted`; `h-10 px-3 text-sm font-medium text-muted-foreground`.
- `DirectorySummaryPanel.tsx:97`: eyebrow "Focal point designation". Fix: "Focal point".

## 2. Top 12 fixes, ranked by visibility

1. Body page agenda table to the table look (`AgendaTable.tsx`, `body.module.css:118-218`). Large.
2. Reports list to the table look; black chips to `Chip`; pager to `PaginationControls`. Large.
3. Landing "Further resources" cards to list rows; no shadow, no lift. Small.
4. UN System cards: remove shadow, lift, colour bar; then table look. Small (CSS) / Large (table).
5. Body page headings and spacing (`SectionTitle` → `familiar.h2`, 18px h2, `mt-16/20/5`, facts sizes). Small.
6. Compare page: example cards, uppercase tags with circles, pill button, h2 override. Large.
7. Landing black fills: `FocalSearch` button to outline; remove nav number circles. Small.
8. Landing "More" links: one text pattern ("All N …") and one position. Small.
9. Entities and programmes table: cell padding, hover, grey bars, chevron box. Small.
10. Focal points: h1 "Focal points", header row `bg-muted` sentence case. Small.
11. Who implements: area rows (muted hover, 8px dot, `py-3`), figures in two columns; panel eyebrow "Entity", no area colour. Small.
12. `RowTable`: 40px rows, chevron box, one title weight, drop repeated `sub`. Small.

## 3. Open decisions for the owner

- Breadcrumbs above the h1 on `/bodies/GA`: keep as navigation (as the tabs), or move to a "Back to bodies" link below the content?
- `RowTable`: table look (header bar, normal weight) or list-row look (rule 2.4, no header bar)? Now it mixes both.
- Area dot in the landing area rows: allowed as legend, or remove?
