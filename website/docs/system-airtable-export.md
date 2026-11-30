# Resources static Airtable export

Run from `website/`:

```sh
pnpm export:system
pnpm check:system
```

The exporter uses `AIRTABLE_ACCESS_TOKEN` from the environment, `website/.env.local`
or the repository `.env`. It only makes GET requests. It fetches all records from
**Governing Bodies** and **Resources** in **UN System Chart**
(`appJtP9H7xvsl3yAN`), then only the linked **All Entities** records and their
`entity`, `entity_long`, and `entity_link` fields. Master display flags and master
categories belong to another application and are not used. No Airtable records,
fields, links, or views are changed. No runtime API call or continuous sync exists.

## Files and authority

- `data/system-airtable.json` is the static source export. It retains all new-table
  fields, including contact-attribution notes, but is not imported by the app.
  It is not a base backup or snapshot. There are 80 bodies (five are standalone
  contact-only organs), 134 resources, and 50 linked entities.
- `src/data/un-system-presentation.json` holds the approved 50-entity roster,
  chart grouping, per-entity resource relationships/order, contextual label trimming,
  overview flags, and explicit selectors for existing visible contacts and notes.
  Shared bodies/resources remain shared Airtable records. Resource ordering is
  per entity; a single ranking on a shared resource cannot represent that.
  Entities sort alphabetically by their displayed code within each category.
  Category order is Secretariat, Specialized Agencies, Funds and Programmes,
  Related Organizations, Research and Training, Other Entities, Regional
  Commissions, Other ECOSOC Bodies.
  Governing bodies follow the **Grid view** (`viw5DKoTQWqdl2on3`) global order:
  the exporter passes `view` and no overriding `sort`, preserves the API order,
  and verifies all body IDs against a separate unfiltered fetch. A filtered
  view cannot silently omit a record. The per-entity mapping selects membership,
  not body order.
- `src/data/un-system-airtable.json` is the compiled page model. **This is the
  Resources page's sole data import.** Bodies are resolved inline, preserving all
  85 original body occurrences and 137 resource occurrences (54 registry, 83 other).
- `src/data/un-system.json` is retained solely as the frozen pre-export parity
  baseline. Neither the exporter nor the page reads it as a data fallback.

The adapter takes body names, official URLs, selected structured contacts,
resource names/URLs/types and registry assessments from the new tables.
Registry assessment headings (`Documents`, `Mandates`, `Budget`, `Implementation`,
`Results`, `Interoperability`, optional `Scope`) are parsed strictly, including
entity-specific assessment sections on the shared UNDP/UNCDF/UNV tracking resource.
Unsupported formats fail the export instead of silently dropping evidence.

## Explicit presentation exceptions

Master metadata differs from the established page. Twelve overrides preserve
existing presentation without changing All Entities: World Bank and UN Women
codes; ILO, World Bank, UNV and UNAIDS long names; WMO, ITC, UNIDIR, ISA, ECLAC and
UNAIDS homepages. These are narrow intentional overrides, not a second master
catalogue. UNDP and UNV retain their contextual “Decision Tracking Tables” label,
which is also retained in the shared resource's readable assessment field.

The new body `Notes` field mixes substantive governance notes with contact
administration. The explicit approved paragraph selectors distinguish them;
there is no heuristic that publishes arbitrary notes. Registry/entity-note
selectors validate their section prefixes. The HRC's approved visible governance
note has its own guard. Newly imported legacy contacts are retained in the raw
export but are not automatically rolled out on Resources. Existing visible
contacts are selected by structured field/line, including explicit null labels;
adding/reordering contact lines or note paragraphs requires reviewing selectors.
No Contacts page or data source is changed.

## Verification and editing

`pnpm check:system` recompiles the saved source and compares the generated output,
then compares **every field and occurrence** against the resolved baseline:
50 entities, 85 body occurrences, 137 resource occurrences, every name, URL,
grouping, note, contact, overview flag, registry scope and assessment. Only the
explicitly approved entity/body order changes are excluded from content parity;
resource order still must match. The checker separately verifies alphabetical
entity order and governing-body view order. A changed
Airtable value can therefore export successfully but fails baseline parity until
its intended effect has been reviewed. Review the diff before publishing; do not
blindly replace the baseline to silence a failure. New page relationships,
roster/category changes and contact rollout require an explicit presentation
mapping change. Unmapped linked bodies/resources, new entity-to-body/resource relationships,
or unrelated master entities fail loudly. The exporter validates the complete model before writing either
output; the checker detects an interrupted or stale pair of files.

The view-order behavior is documented by
[Airtable](https://support.airtable.com/articles/1941464361-airtable-web-api-using-filterbyformula-or-sort-parameters).
