# Resources static Airtable export

Run from `website/`:

```sh
pnpm export:system
pnpm check:system
```

The exporter uses `AIRTABLE_ACCESS_TOKEN` from the environment,
`website/.env.local` or the repository `.env`. It makes GET requests only to
**UN System Chart** (`appJtP9H7xvsl3yAN`). It reads Governing Bodies, Resources and
the normalized Contacts table, then only linked All Entities records and their
three identity fields. Master display flags and categories belong to another
application and never filter this roster. The export changes no Airtable records,
fields, links or views. There is no runtime API call or continuous sync.

The resource import must have an exact `EXECUTED_VERIFIED` manifest and schema
version 3 acceptance before the exporter can run. It refuses a pending or
half-migrated source before making API requests or writing output.

## Authority and files

- `scripts/system-airtable-fields.mjs` selects current fields by stable Airtable
  field IDs and normalizes them to documented JSON keys. A column rename does not
  change its meaning. Deleted required fields fail clearly. Retired contact text,
  `Type`, and `Registry Assessment` are not fetched or parsed.
- `data/system-airtable.json` is the static source export, not a full base backup.
  It preserves all retained normalized contacts, every visible and hidden resource,
  checkbox/reviewer metadata, and complete scoped review notes. No unrelated master fields are copied into the repository.
- `src/data/un-system-presentation.json` owns the approved 50-entity roster,
  chart grouping, body/resource relationships and resource order, contextual label
  trimming, body overview flags and the existing body note/role selectors. It
  contains no contact line selectors or `contactScopes`.
- `src/data/un-system-airtable.json` is the Resources page's sole data import.
  It has one plain `resources` list per entity; resource categories come from
  Purposes and scoped Review notes. It has no registry scoring, registry split
  or registry-note field.
- `src/data/un-system-reviewed-governance.json` is the reviewed acceptance fixture,
  not a competing editable catalogue. Source hashes, the pre-migration contact
  projection, original-link coverage and reviewed candidate scopes catch
  unexplained changes. Never regenerate acceptance values simply to make an
  unexplained delta pass.
- `src/data/un-system.json` remains the frozen pre-export link/identity baseline.
  The exporter and page never read it as a fallback. Its old scoring metadata is
  not part of the normalized validation contract.

The source must be fresh GET readback of the saved migration, not an import
payload or research sidecar. All validation runs before either exported JSON is
written; the checker also detects stale or interrupted source/model pairs.

## Normalized contacts

Contacts has editable `Name`, `Entities`, `Governing Bodies`, `Email`, `URL` and
`Scope` fields. The user deleted the five hidden rows and `Show on resources`
column. The exporter never fetches or restores that column or those rows. All
**51 retained rows** publish through their explicit entity/body links; there are
no per-row visibility selectors. Name is the contact office/label and scope is
human context. Entity scope is never inferred from a body's memberships. An
entity-wide contact has no body link; a body contact has explicit body and entity
links. Missing entity scope fails. A paired email and page produces two endpoints
without creating two editable source copies.

The unchanged public bar is **55 contact placements: 45 body and 10 entity**.
`normalizedMigration.contactDeletionExceptions` records the five exact deleted
record IDs, their previous fields and source hashes. Four of those deleted endpoints occur in the original 29-endpoint ledger; the
fifth deleted row is UNCITRAL, outside that ledger. Exactly 25 of 29 original
endpoint occurrences remain in normalized Contacts (24 organization endpoints
plus ECOSOC), with four authorized absences. All 29 remain on the unchanged
original Contacts page.
A frozen projection checks every label, endpoint, scope, entity and body, not just
counts or the older Contacts-page subset.

The joint Board web contact applies to UNCDF, UNDP and UNFPA, not UNOPS or UNV.
WTO's entity-wide contact does not appear for ITC. IFAD keeps two qualified entity
contacts and ILO four November 2026 session contacts. All 29 original Contacts
endpoint occurrences remain accounted for: 24 organization endpoints are
reachable. ECOSOC’s principal-organ endpoint also remains normalized; the other
four principal-organ occurrences remain on the unchanged separate Contacts page,
independently of the deleted normalized rows.
The malformed UPU `http://` mailbox is compared by email identity. The separate
Contacts page and `public/data/organ_contacts.json` remain untouched.

## Purposes and review scopes

Resources uses **Purposes** and **Review notes** for classification, plus a
record-level **Is displayed** checkbox and **Reviewed by** text metadata:

- The seven normal purposes, in page order, are Treaties and conventions,
  Mandate sources, Strategic plan, Finances, Results framework, Results, Annual report.
- Additional resources is an explicit fallback purpose, not a guessed document
  or mandate registry category.
- Each readable review block has `Entity`, `Purpose`, `Status` and `Note`.
  Status is Approved, Needs review or Excluded for that exact association.
- The multiselect equals the union of the actual review-block purposes. The
  adapter never expands entity links and purposes into a cross product.
- A canonical resource can appear under several applicable purposes. A held
  association does not mark a different approved association as uncertain.
- `Is displayed` uses stable ID `fldbU0j232tw3LmEd` (checkbox); `Reviewed by`
  uses `fldPHWfMbgg9IJu6W` (multipleSelects, converted by the user from
  singleLineText after import). Reviewer metadata stays in the source
  and never enters the UI.
- All 235 existing resources retain `Is displayed=true`, including the 35
  canonical excluded records; their reviewer is blank. Existing exclusions still
  apply independently of this checkbox. Fifteen approved purpose scopes append to
  ten existing rows, preserving the old purpose-array prefix and old review text.
- New imported records are unchecked with `Reviewed by: ["Codex"]`. Empty or
  omitted reviewer arrays mean no tags on existing records. Comparisons use exact
  tag-name arrays; no tag is split, coerced or dropped. The acceptance records the
  user-authorized field type/value conversion and checks every other field exactly. Airtable may omit
  unchecked values from readback; both absence and boolean `false` mean hidden.
  Strings, numbers and null are invalid checkbox values.
- Hidden records are validated for exact entity links, purpose union and readable
  per-entity/purpose Approved blocks, then omitted before presentation-link
  comparison. They need no new presentation selectors and produce no visible
  review warnings. Visibility is per record, including proposals sharing an old URL.
- Excluded records and their reasons stay canonical and off-page. Exclusions are
  per entity/purpose, not global deletions of a shared link.

There is no replacement Kind or scoring taxonomy. Source Type and the retired
five-point Registry Assessment are unnecessary even if obsolete empty columns
remain in Airtable. Deleted assessments are not restored or embedded elsewhere.
The compiled `resourceType` object is only the purpose/review projection; it does
not reflect the retired source Type column.

## Removing redundant transfer records

The normalized migration removes exactly four Resources records, leaving **235**
from the previous 239. Ordinary and excluded resources remain. The four endpoints
stay canonical in their proper places:

- ITU Council: the Council's Official URL.
- UNOPS Executive Board: the UNOPS-specific line in the shared Board's Entity
  pages, without replacing the default UNDP URL or UNFPA's scoped URL.
- UNESCO Executive Board Secretariat: normalized body contact.
- ICAO Assembly and Council Secretariat: normalized entity-wide contact; the
  two body-email associations and separate Languages, Publications and Conference
  Management contact stay distinct.

No blank-URL transfer marker or contact/service Resource row is required to keep
these endpoints reachable. The original-link ledger explicitly accounts for the
moves and checks that the marker IDs do not reappear in Resources.

The public resource bar is **201 entity-resource occurrences and 228
purpose placements** (213 previous plus 15 authorized additions), all approved. There are **238** remaining entity-resource
associations: 201 displayed and 37 excluded. All **137** original link occurrences,
**110** researched candidates, **14** original contexts and **3** user-selected ITC
links remain accounted for. Canonical URL updates retain prior destinations in
readable source notes. The later import covers 59 recommended purpose proposals (58 recommended and one
same-edition link upgrade); four optional recommendations stay outside scope.
The user chose to merge 15 new purposes into 10 existing displayed links and add
42 new canonical URL rows unchecked. No duplicate proposal rows are created. All
59 added review blocks are Approved; 44 scopes belong to the hidden new rows. The
executed manifest must confirm the exact IDs and scopes before acceptance.

## Import acceptance and total conservation

Do not export until the coordinator publishes `import-manifest.json` with state
`EXECUTED_VERIFIED`. The coordinator owns API writes and staging files. Acceptance
changes only after that exact manifest is available; generated source must come
from a fresh GET readback. Preserve existing resource fields, statuses and all
public content when accepting checkbox additions and the user-deleted contacts.

Acceptance schema version 3 adds `resourceImport.state`, the exact file's
`manifestSha256`, `newResourceIds`, `hiddenScopes`, `displayedScopes`,
`existingResourceHashes` and `previousResourcePresentationHashes`. Each hidden scope contains
`recordId` plus the parsed `entity`, `purpose`, `category`, `status` and full `note`.
Existing per-record source hashes still pin every selected field. The contact baseline hash stays unchanged. Reconstructing each existing source
record by removing only the authorized appendices must recover its previous hash.
Removing the 15 added categories from the new public projection must recover all
previous resource presentation hashes; new hashes alone cannot approve a delta.

The former Documents purpose is now named Mandate sources in Airtable and on the
page; its internal category ID remains `mandates`. Only selected purpose names
and exact `Purpose:` headers changed. Import proofs reconstruct the former label
at the frozen-hash boundary, preserving the original evidence and all review
prose. The API cannot rename the select option in place: its unused Documents
choice remains in Airtable field settings, with no assigned records.

`resourceCounts` records `records`, `displayedRecords`, `hiddenRecords`,
`excludedRecords`, `occurrences`, `excludedOccurrences`, `hiddenAssociations`,
`associations`, `hiddenPurposes` and `purposePlacements`. Every actual entity/resource association is
counted exactly once as visible, excluded or hidden; no entity × purpose cross
product is inferred. The fixed bars are 235 displayed source records, 35 fully
excluded records, 201 visible links, 37 excluded associations, 228 visible purpose
placements (213 + 15) and 55 contact placements. Total source rows are 235 plus the manifest's
42 new hidden rows (277 total), and total associations are 238 plus 42 hidden
associations (280 total). Hidden scope counts (44) and all 59 added review notes
must match the exact manifest per record.

## Presentation retained

The page defaults to Overview, with a shared Overview/Details toggle beside the
underline search. Overview uses exact count dots, ten desktop columns and two
compact columns (entity plus expansion control). Additional resources has no
summary column but stays in every expanded and Details card. Rows expand in place,
with keyboard controls, inert closed content and reduced-motion support. Column
and current-group headers dock below the measured site headers without shadows.
Details alone has the compact vertical Jump to section disclosure below the
search toolbar. The top muted disclaimer is unchanged.

Entity search matches only codes, full names and governing-body names. Matching
cards retain all bodies/resources; hidden groups disappear from navigation.
Clearing restores all 50 entities. Search does not index resource titles, URLs,
contact details or notes and makes no API request.

System groups stay Secretariat, Specialized Agencies, Funds and Programmes,
Related Organizations, Research and Training, Other Entities, Regional Commissions,
Other ECOSOC Bodies. Entities remain alphabetical except UNCDF and UNV follow UNDP,
with their distinct affiliation/administration labels. Search can match either
without requiring UNDP to match.

Bodies follow the approved unfiltered Grid view (`viw5DKoTQWqdl2on3`) order. The
exporter passes the view and no overriding sort, then compares every ID against
an independent unfiltered fetch so filters cannot silently drop bodies. Twelve
existing master presentation overrides remain; All Entities values are unchanged.
Scoped body notes and roles remain stored, as do resource/context notes. Internal
Info controls are not published in either Resources view; actual contact and
resource endpoints remain reachable.

## Checks and intentional edits

`pnpm check:system` recompiles and compares the complete generated model, verifies
50 entity identities/categories, 87 canonical bodies / 100 relationships (85
original plus 15 approved additions), exact body order, all original link moves
and exclusions, candidate purpose/review notes, complete contact placement and
source coverage, and zero visible Needs review markers. Wrong-scope contacts,
unsupported links, duplicate placements, unexpected fields and unexplained
content deltas fail before export.

Future intentional Airtable edits need a reviewed acceptance update. Successful
GET requests alone do not approve new content. Freshness is the time of the manual
export; neither mailbox/site availability nor visual rendering is verified by the
exporter. No browser testing is implied.
