import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { compileSystem, resolveSystem } from './system-airtable-model.mjs'
const root = new URL('../', import.meta.url)
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), 'utf8'))
const source = await read('data/system-airtable.json')
const presentation = await read('src/data/un-system-presentation.json')
const model = compileSystem(source, presentation)
assert.deepEqual(
  await read('src/data/un-system-airtable.json'),
  model,
  'Stale generated page model; rerun pnpm export:system'
)
const baseline = resolveSystem(await read('src/data/un-system.json'))
function contentOnly(data) {
  return {
    bodies: {},
    organizations: data.organizations
      .map((entity) => ({
        ...entity,
        governingBodies: [...entity.governingBodies].sort((a, b) =>
          JSON.stringify(a).localeCompare(JSON.stringify(b))
        ),
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),
  }
}
// Only the explicitly approved entity/body ordering differences are excluded.
// Resources remain ordered; every other value and every occurrence must match.
assert.deepEqual(
  contentOnly(model),
  contentOnly(baseline),
  'Content differs from the pre-export parity baseline; review intentional changes explicitly'
)
const entities = model.organizations
assert.equal(entities.length, 50)
assert.deepEqual(
  entities.map((entity) => entity.code),
  [...entities]
    .sort((a, b) => a.code.localeCompare(b.code, 'en', { sensitivity: 'base' }))
    .map((entity) => entity.code),
  'Entities must be alphabetical'
)
for (const selection of presentation.entities) {
  const selected = new Set(selection.bodies.map((body) => body.record))
  const expected = source['Governing Bodies']
    .filter((row) => selected.has(row.id))
    .map((row) => row.fields['Official URL'])
  const entity = entities.find(
    (entity) =>
      entity.code ===
      (selection.displayOverrides?.code ??
        source['All Entities'].find((row) => row.id === selection.entity).fields
          .entity)
  )
  assert.deepEqual(
    entity.governingBodies.map((body) => body.url),
    expected,
    'Body order must follow the saved Grid view order'
  )
}
assert.equal(
  entities.reduce((n, entity) => n + entity.governingBodies.length, 0),
  85
)
assert.equal(
  entities.reduce(
    (n, entity) => n + entity.resources.length + entity.mandateRegistry.length,
    0
  ),
  137
)
const changedBodies = entities
  .filter(
    (entity) =>
      JSON.stringify(entity.governingBodies) !==
      JSON.stringify(
        baseline.organizations.find((old) => old.code === entity.code)
          .governingBodies
      )
  )
  .map((entity) => entity.code)
process.stdout.write(
  `PASS — content parity: 50 entities, 85 body occurrences, 137 resources; all labels, URLs, notes, contacts, categories and assessments equal. Alphabetical entities; Grid view changes body order for ${changedBodies.length} entities: ${changedBodies.join(', ')}.\n`
)
