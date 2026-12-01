import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { validateReviewedSystem } from './system-airtable-validation.mjs'
import {
  BASE,
  TABLES,
  BODY_VIEW,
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
async function records(table, query = [], preserveOrder = false) {
  const rows = []
  let offset
  do {
    const params = new URLSearchParams([['pageSize', '100'], ...query])
    if (offset) params.set('offset', offset)
    const page = await get(`${BASE}/${table}?${params}`)
    rows.push(...page.records.map(({ id, fields }) => ({ id, fields })))
    offset = page.offset
  } while (offset)
  return preserveOrder ? rows : rows.sort((a, b) => a.id.localeCompare(b.id))
}
const schema = await get(`meta/bases/${BASE}/tables`)
for (const [name, id] of Object.entries(TABLES)) {
  assert(
    schema.tables.some((table) => table.id === id && table.name === name),
    `Unexpected ${name} table`
  )
}
const bodyTable = schema.tables.find(
  (table) => table.id === TABLES['Governing Bodies']
)
assert(
  bodyTable.views.some(
    (view) => view.id === BODY_VIEW && view.name === 'Grid view'
  ),
  'Missing approved governing-body Grid view'
)
const allBodies = await records(TABLES['Governing Bodies'])
const snapshot = {
  'Governing Bodies': await records(
    TABLES['Governing Bodies'],
    [['view', BODY_VIEW]],
    true
  ),
  Resources: await records(TABLES.Resources),
}
assert.deepEqual(
  snapshot['Governing Bodies'].map((row) => row.id).sort(),
  allBodies.map((row) => row.id).sort(),
  'Governing Bodies Grid view omits records; remove its filters before exporting'
)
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
    ...(await records(TABLES['All Entities'], [
      ['filterByFormula', formula],
      ['fields[]', 'entity'],
      ['fields[]', 'entity_long'],
      ['fields[]', 'entity_link'],
    ]))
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
validateReviewedSystem(
  snapshot,
  model,
  await read('src/data/un-system-reviewed-governance.json')
)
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
  `Exported ${model.organizations.length} entities, ${snapshot['Governing Bodies'].length} bodies, ${snapshot.Resources.length} resources (GET only). Run pnpm check:system before publishing.\n`
)
