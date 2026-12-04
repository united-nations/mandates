import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { FIELDS, normalizeFields } from './system-airtable-fields.mjs'
import { validateReviewedSystem } from './system-airtable-validation.mjs'
import {
  BASE,
  TABLES,
  BODY_VIEW,
  CONTACT_VIEW,
  compileSystem,
} from './system-airtable-model.mjs'

const root = new URL('../', import.meta.url)
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), 'utf8'))
dotenv.config({
  path: [
    fileURLToPath(new URL('.env.local', root)),
    fileURLToPath(new URL('../.env', root)),
  ],
  quiet: true,
})
const approval = await read('src/data/un-system-reviewed-governance.json')
assert.equal(
  approval.schemaVersion,
  3,
  'Awaiting EXECUTED_VERIFIED resource import acceptance; no export written'
)
assert.equal(
  approval.resourceImport.state,
  'EXECUTED_VERIFIED',
  'Resource import has not been executed and verified; no export written'
)
const token = process.env.AIRTABLE_ACCESS_TOKEN
assert(token, 'Set AIRTABLE_ACCESS_TOKEN in the environment or local .env')
async function get(path) {
  await new Promise((resolve) => setTimeout(resolve, 220))
  const response = await fetch(`https://api.airtable.com/v0/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(30000),
  })
  assert(
    response.ok,
    `Airtable GET failed (${response.status}); no export written`
  )
  return response.json()
}
async function records(name, query = [], preserveOrder = false) {
  const table = TABLES[name]
  const selection = FIELDS[name]
  assert(table && selection, `Missing accepted ${name} table/field contract`)
  const rows = []
  let offset
  do {
    const params = new URLSearchParams([
      ['pageSize', '100'],
      ['returnFieldsByFieldId', 'true'],
      ...Object.values(selection).map((id) => ['fields[]', id]),
      ...query,
    ])
    if (offset) params.set('offset', offset)
    const page = await get(`${BASE}/${table}?${params}`)
    rows.push(
      ...page.records.map(({ id, fields }) => ({
        id,
        fields: normalizeFields(fields, selection),
      }))
    )
    offset = page.offset
  } while (offset)
  return preserveOrder ? rows : rows.sort((a, b) => a.id.localeCompare(b.id))
}
const schema = await get(`meta/bases/${BASE}/tables`)
for (const [name, id] of Object.entries(TABLES)) {
  assert(
    schema.tables.some((table) => table.id === id),
    `Unexpected ${name} table`
  )
  const table = schema.tables.find((table) => table.id === id)
  assert(FIELDS[name], `Missing accepted ${name} field contract`)
  for (const field of Object.values(FIELDS[name]))
    assert(
      table.fields.some((entry) => entry.id === field),
      `Missing required ${name} field`
    )
}
const resourceSchema = schema.tables.find(
  (table) => table.id === TABLES.Resources
)
for (const [name, type] of [
  ['Is displayed', 'checkbox'],
  ['Reviewed by', 'multipleSelects'],
])
  assert.equal(
    resourceSchema.fields.find((field) => field.id === FIELDS.Resources[name])
      ?.type,
    type,
    `Unexpected Resources ${name} field type`
  )
assert(
  TABLES.Contacts && FIELDS.Contacts,
  'Awaiting accepted normalized Contacts contract'
)
async function completeView(name, viewId) {
  const table = schema.tables.find((table) => table.id === TABLES[name])
  assert(
    viewId && table.views.some((view) => view.id === viewId),
    `Missing approved ${name} view`
  )
  const all = await records(name)
  const ordered = await records(name, [['view', viewId]], true)
  assert.deepEqual(
    ordered.map((row) => row.id).sort(),
    all.map((row) => row.id).sort(),
    `${name} view omits records; remove its filters before exporting`
  )
  return ordered
}
const snapshot = {
  'Governing Bodies': await completeView('Governing Bodies', BODY_VIEW),
  Resources: await records('Resources'),
  Contacts: await completeView('Contacts', CONTACT_VIEW),
}
const linked = [
  ...new Set(
    Object.values(snapshot).flatMap((rows) =>
      rows.flatMap((row) => row.fields.Entities ?? [])
    )
  ),
].sort()
// Read only linked entities and the three identity/homepage fields. Display flags are intentionally irrelevant.
snapshot['All Entities'] = []
for (let index = 0; index < linked.length; index += 20) {
  const ids = linked.slice(index, index + 20)
  assert(
    ids.every((id) => /^rec[a-zA-Z0-9]+$/.test(id)),
    'Invalid linked record ID'
  )
  const formula = `OR(${ids.map((id) => `RECORD_ID()="${id}"`).join(',')})`
  snapshot['All Entities'].push(
    ...(await records('All Entities', [['filterByFormula', formula]]))
  )
}
snapshot['All Entities'].sort((a, b) => a.id.localeCompare(b.id))
assert.deepEqual(
  snapshot['All Entities'].map((row) => row.id).sort(),
  linked,
  'Missing linked master entities'
)
const model = compileSystem(
  snapshot,
  await read('src/data/un-system-presentation.json')
)
validateReviewedSystem(snapshot, model, approval)
// Validate everything before touching either output. The checker catches interrupted/stale output pairs.
await writeFile(
  new URL('data/system-airtable.json', root),
  `${JSON.stringify(snapshot, null, 2)}\n`
)
await writeFile(
  new URL('src/data/un-system-airtable.json', root),
  `${JSON.stringify(model, null, 2)}\n`
)
process.stdout.write(
  `Exported ${model.organizations.length} entities, ${snapshot['Governing Bodies'].length} bodies, ${snapshot.Resources.length} resources, ${snapshot.Contacts.length} normalized contacts (GET only). Run pnpm check:system before publishing.\n`
)
