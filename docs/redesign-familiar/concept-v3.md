# Familiar home, round 3: one type scale, one navigation idea

Owner feedback (10 Dec 2026) and my review of the current home
(`website/src/components/familiar/FamiliarView.tsx`).

## Findings

1. **Type.** The page uses the scale h1 2.25 / h2 1.5 / h3 1.125 / body 1 /
   small 0.875 rem. Two parts break it: the filter sentence (1.125 rem,
   weight 300, bold blue selects) and the order links (0.875 rem, grey
   "Order:" label). They sit on one wrapping row, so the order often drops to
   its own line. The "Table options" button takes a third row above the
   table.
2. **Question 1 has no heading.** Questions 2–4 have a heading and an
   intro; question 1 has only the sticky bar above it. The bar does two jobs:
   it is the page's contents and the heading of question 1.
3. **One nav, two meanings.** On the home the numbered links scroll to
   sections (scroll spy). On the subpages the same numbered links go to
   other pages and mark "2 Who asks?" as current on the agenda page. A reader
   cannot tell whether a click scrolls or leaves the page.
4. **Sidebar example.** It shows the top of one sidebar, cut off. The reader
   does not see what else the sidebar holds.
5. **Chamber photos.** Wikimedia photos, credit under the photo, a plain
   black gradient.
6. **"Also cited, but not bodies".** The notes ("an organization outside
   the UN", …) make legal statements that we do not need.
7. **Who implements.** Long entity names wrap to two or three lines; the
   rows are uneven. The area rows add up the expenditure of their entities,
   so an area with large entities outside the Secretariat looks biggest.
8. **Compare.** "Or compare any two:" is centred against the inputs and
   their labels, so it does not line up.
9. **Further resources.** An older card style.
10. **Charts.** The analytics page and its link are not wanted.

## Patterns

- **Long pages with sections** (GOV.UK guides, Stripe and MDN docs, long
  reads with a "progress" contents bar): each section has its own visible
  heading, always, including the first. The contents list is a separate
  aid. A sticky contents bar appears **only after the reader scrolls past
  the start of the content**, so it is never directly on top of the first
  heading. It marks the section in view.
- **Sites with sub-pages** (GOV.UK, Apple local nav): page-to-page
  navigation is the site header and the breadcrumbs. A page does not reuse
  the in-page contents bar of another page.

## Concept

### Navigation

- **Home:** the sticky bar is "On this page" contents only. It stays hidden
  until the heading of question 1 has scrolled under the site header; then
  it slides in and marks the section in view. Short labels: "1 What",
  "2 Who asks", "3 Who implements", "4 How", "Compare". (The full questions
  are the headings.)
- **Every question has the same head:** number, question, one or two lines
  of intro. Question 1: "What is the UN asked to do?" — "All documents in
  the registry. Choose a body, entity, subject or year, or search; open a
  document to see who adopted it, who cites it and what it says."
- **Subpages** (agenda items, entities and programmes, reports): no
  question bar. Breadcrumbs ("UN Mandate Registry › Agenda items"), title,
  one-line intro. The home link of the breadcrumb goes back to the section
  the page belongs to (`/secretariat#who-asks`, `#who-implements`, `#how`).

### Question 1: one control row, then the table

- One row above the table, in the body size (1 rem, regular):
  `Show documents from [any body ▾] for [any entity ▾] about [any subject ▾]
  [in any year ▾], [cited or not ▾]` — the choices are 1 rem medium with a
  thin underline and a small chevron (not bold, not 1.125 rem, not light).
- At the right end of the same row (it wraps to the end of the last line):
  the order as a small segmented control ("Most cited | Most recent",
  0.875 rem) and an icon button "Table options" (sliders icon, label for
  screen readers and a tooltip) that opens a popover with versions, budget
  and columns. No extra row before the table.
- Charts: the link under the table and the `/secretariat/analytics` page go
  (redirect to `/secretariat`).

### What is a mandate: the sidebar as an outline

- The example shows **all sections of the sidebar** in order: details,
  other versions, who cites it, reports, subjects, text. Each section shows
  its heading and the first few lines (about 4.5 rem), then a fade. So the
  reader sees the whole outline of a sidebar and a sample of each part.
- Arrows and "Example i of n" stay; a click opens the real sidebar.

### Who asks

- Chamber cards in the Results tile style: the photo, a gradient in the
  colour of the body (GA green, SC orange, ECOSOC blue, HRC purple: the
  colours of the bars), the credit as small white text in the top right
  corner of the photo. Photos from UN Photo where we can get them.
- "Also cited, but not bodies": names and counts only, no notes.

### Who implements

- Area rows: name and number of entities. No added-up money.
- Entity rows, one line each, aligned columns:
  `code | name (one line, cut with … , full name as tooltip and in the
  panel) | documents cited (number + bar) | 2025 expenditure (amount)`.
  A small header row names the two number columns. Body colours stay in the
  bar (legend above). On a phone: code and name on one line, the numbers
  under it.
- The note under the list says where the expenditure comes from (A/81/6),
  for the entities we could match; nothing about other organizations.

### Compare

- The form row: "Or compare any two" as a small label above the inputs, the
  inputs and the button on one baseline.

### Further resources

- Results' ResourceCard: white, hairline border, title with an outward
  arrow, one muted line, the host name; three per row. Section title with a
  rule, as on Results.

## Not in this round

- Logos on the system cards; the `/bodies` and `/programme` prototypes.
