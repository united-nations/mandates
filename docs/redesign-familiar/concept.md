# Redesign "Familiar": concept draft v1

Note: all numbers in this draft are placeholders; the page reads them from the data.

Goal: keep the UX gains of the "Questions" prototype, but make the page feel
like the site people already use. A user of the current site must find
everything they use today (title, intro, the full table with its filters, the
agenda view, the budget-structure view, the reports), and it must explain
itself better.

Base: branch `redesign/versions` (Questions view). New version id
`familiar`, default of `/secretariat`. The other prototype versions stay
reachable in the prototype bar for comparison.

## 0. Style rules (whole page)

- Page title: the current one, unchanged — h1 "See what the UN is asked to
  do." with `text-4xl font-bold tracking-tight` (same as `/system`,
  `/focal-points`). No thin second part, no eyebrow above it.
- Intro paragraph directly under the title, with the current `ExplainerText`
  style (`text-base leading-relaxed md:text-lg`, "Learn more" to `/about`).
  This is the shared pattern of all pages.
- No all-caps labels or eyebrows anywhere on the page (no `Eyebrow`, no
  `uppercase tracking-*`). Labels are sentence case.
- Section headings: h2 `text-2xl font-bold tracking-tight` (as "Further
  resources" today); h3 `text-base font-semibold`; notes `text-sm
  text-muted-foreground`. Use `lib/typography.ts` tokens where they fit.
- Site container `max-w-6xl px-6 md:px-12 lg:px-16`, left-aligned, as today.
- Colours: shadcn tokens and `un-blue`. Drop the warm "paper" surfaces and the
  dark bands of the prototype.

## 1. Page order

1. Title + intro (what a mandate is)
2. Search (OpenUN-style) with example queries
3. Example: "What you see when you open a document" (preview of the side panel)
4. On this page (contents, plain text links, not pills)
5. Question 1 — What is the UN asked to do? → **the full registry table**
6. Question 2 — Who asks? → bodies and their agendas
7. Question 3 — Who implements? → offices by priority area, with money;
   budget-structure view for power users
8. Question 4 — How is it implemented? → reports
9. Compare two versions of a resolution
10. Further resources (as today)

The four tab cards of today go away. The four questions replace them one to
one, and every tab target stays reachable:

| Tab today | Count today | Now |
|---|---|---|
| Documents (`/secretariat`) | cited / total | Question 1, the table, on the home itself |
| Mandating bodies (`/secretariat/agenda-items`) | bodies | Question 2; "All agenda items" link keeps the page |
| Entities (`/secretariat/entities-and-programs`) | entities | Question 3; "Browse by budget structure" link keeps the page |
| Reports (`/secretariat/reports`) | reports | Question 4; `/reports` |

Old URLs keep working (subpages stay; `/secretariat?organ=…` etc. render the
new page with the table filtered — no more forced switch to "current").

## 2. Title and intro

> **See what the UN is asked to do.**
>
> A mandate is a decision of a UN body — the General Assembly, the Security
> Council and others — that asks the UN to do something: hold a meeting, write
> a report, run a mission, help countries. Each year the offices of the
> Secretariat list the mandates behind their work in the proposed programme
> budget. This registry collects these decisions, who adopted them, which
> offices cite them, and the reports on what was done. Learn more

(Merges dev's intro with "What is a mandate, in plain words" from the
priority-area version. Max ~3 sentences; the rest is in the example.)

A one-line facts row under the intro, plain text: "43,012 documents ·
from 23 bodies · 1946–2026 · 1,204 linked reports". Numbers link to the
matching section.

## 3. Search

Port the OpenUN search UI onto our existing `/api/suggest` index:

- A large search field in the hero (looks like an input, opens the
  dialog), plus a search button in the site header; `/` and Ctrl/Cmd+K open it
  from anywhere.
- Dialog: shadcn `Dialog` + `Command` (cmdk, already installed), grouped
  results (Documents, Bodies, Offices, Agenda items, Subjects, Reports), five
  per group + "Show all N", group headings sentence case (not uppercase),
  year chips for earlier versions of a document, footer key hints, `aria-live`
  count, "Did you mean".
- Empty state: "Try:" example chips — A/RES/79/1, climate, Haiti, DESA,
  pattern of conferences. Example chips are text links styled differently from
  the contents navigation (see 5).
- Enter without a choice: "Search all documents for 'q'" → fills the
  keyword filter of the table in Question 1 and scrolls there.
- Documents open in the side panel (intercepted route), like the table.

## 4. Example: a preview of the side panel

The side panel is the core feature, so the home shows what it contains.

- Heading (h2, sentence case): "What you see when you open a document".
  One line: "Each document in the registry has a page like this. Here is one
  example." Small pager: "Example 1 of 4 ‹ ›" with 4 hand-picked documents
  (A/RES/80/137, a Security Council resolution, a Human Rights Council
  resolution, an ECOSOC resolution).
- The card copies the side panel's frame: title, symbol, "View PDF", then
  the same six questions as the panel, in the same order and wording, each
  with a one-line answer:
  1. Who adopted this document and its mandates? — "The General Assembly, 2025, agenda item 72"
  2. What other versions does this mandate have? — "6 versions since 2015 · compare with the previous"
  3. Who cites this mandate in the budget? — "9 offices: DESA, OHCHR, …"
  4. Which reports were submitted under this mandate? — "A/80/123, 2025"
  5. What subjects does this mandate have? — 2–3 subject chips
  6. What's in this document? — the first operative paragraph that asks the
     Secretary-General to act, quoted, with the verb highlighted
- Each answer links to that section of the real panel
  (`/mandate/<symbol>#section`). Primary action under the card: "Open this
  document" (opens the actual side panel).
- It is marked as example by the heading, the pager and a light dashed
  outline — not by an all-caps tag.

Layout on large screens: search left (7/12), example right (5/12), as in the
Questions prototype; on small screens the example comes after the contents.

## 5. Contents ("On this page")

Not pills. A plain numbered list of text links, like a table of contents:

    On this page
    1  What is the UN asked to do?      43,012 documents
    2  Who asks?                        23 bodies
    3  Who implements?                  128 offices
    4  How is it implemented?           1,204 reports
       Compare two versions

The right column carries the counts from today's tab cards, so the old card
numbers stay visible. Row hover = underline. On large screens the list also
appears as a thin sticky rail on the left while the reader scrolls the
sections (current section in `un-blue`); optional, decide after review.

## 6. Question 1 — What is the UN asked to do? (the table)

The heart of today's site stays, on the home page, with a better entry.

- h2 + one paragraph: "The registry holds 43,012 documents from 1946 to
  today. 4,980 of them are cited as mandates in the budget for 2027. Filter
  them with the sentence below, or add columns and filters to the table."
- **Sentence filter** (from Search first), bound to the same URL params as the
  table: "Show mandates from [any body] for [any office] about [any subject]
  adopted [in any year]" + keyword. Changing a value updates the table below
  in place (no separate results view).
- Then the **existing table**, unchanged in function: keyword search, "Cited as
  mandates only", "Group versions", budget year, "More columns and filters",
  column filters, active filter chips, "Filtered results" summary, pagination,
  download. Row click opens the side panel.
- Sort toggle in the table header area: **Most recent** (default, new) ·
  **Most cited** (today's default: most citing offices) · Relevance (only with a
  keyword). The sort stays in the URL (`sort_by`).
- Under the table, a small row of entry points from the Questions prototype:
  "By subject" bars (collapsed `<details>`, clicking a subject sets the filter)
  and "Newest" is now just the default sort, so it is dropped as a list.
- Link "Charts: documents over time and by entity" → the unlinked
  `/secretariat/analytics` page.

## 7. Question 2 — Who asks?

- h2 + paragraph: "Four bodies adopt 91 per cent of the documents…"
- The four main bodies as cards (photo optional; plain cards with name, count,
  and two links: "Its documents" → sets `organ` filter in Question 1;
  "Its agenda" → `/bodies/GA`).
- "Other bodies and commissions": compact two-column list with counts
  (filter links).
- **Agenda items, across bodies**: short paragraph + link "All agenda items
  of the four main bodies, with related items across bodies" →
  `/secretariat/agenda-items` (dev's view, with its "Related items"
  connections). Open question: merge `/bodies/X` agenda tables and the
  agenda-items page into one; see Open questions.
- The "By mandating body" prototype (offices each body tasks most, decades
  strip) becomes the body page `/bodies/X` content, not a home view.

## 8. Question 3 — Who implements?

- h2 + paragraph + figures as in Questions.
- Priority areas as collapsible rows (from Questions), now **with money**:
  per area and per office "2025 expenditure, all sources" (from the data
  behind the entities table; zero → "not reported"). Office opens its rows of
  subprogrammes; office name → `/programme?entity=`.
- Power-user line: "Browse by budget structure: parts, sections,
  programmes and subprogrammes, with their mandates and expenditure" →
  `/secretariat/entities-and-programs` (today's tree table, kept). Inspired by
  UN Results' budget drawer; a later step could make it a drawer.

## 9. Question 4 — How is it implemented?

As in Questions (figures, latest 5 linked reports with series strip, "Not
complete" note, link to `/reports`). The note becomes `text-sm
text-muted-foreground`, not a box.

## 10. Compare two versions

Moved to the bottom, light (no dark band): h2 "Compare two versions of a
resolution", one sentence, the three example pairs as plain rows, and the
"Older / Newer document" form.

## 11. Further resources

Today's section, unchanged.

## Open questions (for the owner)

1. Bodies: one page per body (`/bodies/X`: agenda + who it tasks + documents
   over time) and keep `/secretariat/agenda-items` only as the cross-body
   "Related items" view? Or fold "related items" into `/bodies/X`?
2. Default sort "Most recent": by adoption date or by publication date?
3. Sticky contents rail: yes or no.
4. Header search button on all pages, or only on the home.
5. Prototype bar: keep the other versions visible during review?
