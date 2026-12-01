import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { validateReviewedSystem } from './system-airtable-validation.mjs'
import { compileSystem, resolveSystem } from './system-airtable-model.mjs'
import { parseResourcePurposes } from './system-resource-purposes.mjs'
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
const approval = await read('src/data/un-system-reviewed-governance.json')
validateReviewedSystem(source, model, approval)
assert.equal(
  createHash('sha256')
    .update(await readFile(new URL('public/data/organ_contacts.json', root)))
    .digest('hex'),
  approval.contactsSourceHash,
  'Contacts source changed'
)
const baseline = resolveSystem(await read('src/data/un-system.json'))
function originalResource(resource) {
  const original = { ...resource }
  delete original.resourceType
  return original
}
function contentOnly(data) {
  return {
    bodies: {},
    organizations: data.organizations
      .map((entity) => {
        const unchanged = Object.fromEntries(
          Object.entries(entity).filter(
            ([key]) =>
              ![
                'governingBodies',
                'contacts',
                'note',
                'registryNote',
                'mandateRegistry',
                'resources',
              ].includes(key)
          )
        )
        return {
          ...unchanged,
        }
      })
      .sort((a, b) => a.code.localeCompare(b.code)),
  }
}
// Identity and chart categories cannot drift during a resource import.
assert.deepEqual(
  contentOnly(model),
  contentOnly(baseline),
  'Entity identity or grouping differs from the pre-export baseline'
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
    .map((row) => {
      const code =
        selection.displayOverrides?.code ??
        source['All Entities'].find((item) => item.id === selection.entity)
          .fields.entity
      const scoped = (row.fields['Entity pages'] ?? '')
        .split('\n')
        .find((line) => line.startsWith(`${code}: `))
      return scoped ? scoped.slice(code.length + 2) : row.fields['Official URL']
    })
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
  100
)
assert.equal(
  entities.reduce(
    (n, entity) => n + entity.resources.length + entity.mandateRegistry.length,
    0
  ),
  approval.resourceCounts.occurrences
)
const allLinks = new Set(
  presentation.entities.flatMap((entity) =>
    entity.bodies.map((body) => `${entity.entity}/${body.record}`)
  )
)
const added = new Set(
  approval.addedRelationships.map((entry) => `${entry.entity}/${entry.body}`)
)
assert.equal(added.size, 15)
for (const link of added)
  assert(allLinks.has(link), `Missing reviewed added relationship ${link}`)
assert.equal(allLinks.size - added.size, 85)
const sourceContacts = await read('public/data/organ_contacts.json')
let endpoints = 0
let organizationEndpoints = 0
for (const row of sourceContacts) {
  for (const match of row.secretariats.matchAll(
    /<([^>]+)>|\[([^\]]+)\]\(([^)]+)\)/g
  )) {
    // Contacts encodes one UPU mailbox as an http:// link; compare its mailbox identity.
    const endpoint = (match[1] ?? match[3])
      .replace(/^mailto:/, '')
      .replace(/^https?:\/\/([^/]+@[^/]+)$/, '$1')
    endpoints++
    if (row.entity) {
      const entity = entities.find((entry) => entry.code === row.entity)
      assert(entity, `Missing Contacts organization ${row.entity}`)
      const contacts = [
        ...(entity.contacts ?? []),
        ...entity.governingBodies.flatMap((body) => body.contacts ?? []),
      ]
      assert(
        contacts.some((contact) => (contact.email ?? contact.url) === endpoint),
        `Hidden Contacts endpoint for ${row.entity}`
      )
      organizationEndpoints++
    } else {
      assert(
        source['Governing Bodies'].some((body) =>
          ['Contact Pages', 'Emails'].some((field) =>
            body.fields[field]?.split('\n').includes(endpoint)
          )
        ),
        'Principal-organ endpoint lost from raw export'
      )
    }
  }
}
assert.equal(endpoints, 29)
assert.equal(organizationEndpoints, 24)
// All original registry assessments, flags, ordered relationships and labels/URLs survive,
// except the individually reviewed canonical destination updates.
const changes = new Map(
  approval.legacyResourceUpdates.map((row) => [row.id, row])
)
let retained = 0
for (const old of baseline.organizations) {
  const entity = entities.find((row) => row.code === old.code)
  const selection = presentation.entities.find(
    (row) =>
      (row.displayOverrides?.code ??
        source['All Entities'].find((master) => master.id === row.entity).fields
          .entity) === old.code
  )
  for (const [field, selectors] of [
    ['mandateRegistry', selection.registries],
    ['resources', selection.resources],
  ]) {
    for (let index = 0; index < old[field].length; index++) {
      const expected = { ...old[field][index] }
      const change = changes.get(selectors[index].record)
      if (change?.name) expected.name = change.name
      if (change?.url) expected.url = change.url
      const bodyMove = (approval.resourceBodyMoves ?? []).find(
        (move) =>
          move.record === selectors[index].record && move.entity === old.code
      )
      if (bodyMove) {
        const record = source.Resources.find(
          (record) => record.id === bodyMove.record
        )
        const body = source['Governing Bodies'].find(
          (body) => body.id === bodyMove.body
        )
        assert(record.fields['Governing Bodies'].includes(bodyMove.body))
        assert(!record.fields.URL, 'Transferred URL duplicated in Resources')
        assert(
          body.fields[bodyMove.field]
            .split('\n')
            .includes(
              bodyMove.field === 'Entity pages'
                ? `${old.code}: ${expected.url}`
                : expected.url
            ),
          'Canonical transferred URL lost'
        )
        const visible = entity.governingBodies.some((body) =>
          ['Official URL', 'Entity pages'].includes(bodyMove.field)
            ? body.url === expected.url
            : body.contacts?.some((contact) => contact.url === expected.url)
        )
        assert(
          visible,
          'Transferred endpoint absent from governing-body display'
        )
        assert(
          !entity.resources.some((resource) => resource.url === expected.url),
          'Transferred endpoint still a resource'
        )
        retained++
        continue
      }
      const exclusion = (approval.legacyResourceExclusions ?? []).find(
        (entry) =>
          entry.record === selectors[index].record && entry.entity === old.code
      )
      if (exclusion) {
        const record = source.Resources.find(
          (record) => record.id === exclusion.record
        )
        assert.equal(
          record.fields.URL,
          expected.url,
          'Excluded original URL not retained canonically'
        )
        const scopes = parseResourcePurposes(record.fields).filter(
          (block) => block.entity === old.code
        )
        assert(
          scopes.length && scopes.every((block) => block.status === 'Excluded'),
          'Original exclusion scope not explicit'
        )
        assert(
          ![...entity.resources, ...entity.mandateRegistry].some(
            (resource) => resource.url === expected.url
          ),
          'Excluded original resource resurrected'
        )
        retained++
        continue
      }
      const move = (approval.resourceContactMoves ?? []).find(
        (move) =>
          move.record === selectors[index].record && move.entity === old.code
      )
      if (move) {
        const contact = (entity.contacts ?? []).find(
          (contact) => contact.url === expected.url
        )
        assert(contact, 'Approved resource-to-contact URL lost')
        assert.equal(contact.label, expected.name)
        assert(
          !entity.resources.some((resource) => resource.url === expected.url),
          'Contact page still displayed as resource'
        )
        retained++
        continue
      }
      // Preserve order while accounting explicitly for relocated contact slots.
      const resourceIndex = selectors
        .slice(0, index)
        .filter(
          (selector) =>
            ![
              ...(approval.resourceContactMoves ?? []),
              ...(approval.resourceBodyMoves ?? []),
              ...(approval.legacyResourceExclusions ?? []),
            ].some(
              (move) =>
                move.record === selector.record && move.entity === old.code
            )
        ).length
      const original = entity[field][resourceIndex]
      assert.deepEqual(
        originalResource(original),
        expected,
        `Original resource changed unexpectedly: ${old.code}/${index}`
      )
      if (change?.url) {
        const row = source.Resources.find((row) => row.id === change.id)
        assert(
          row.fields['Review notes'].includes(
            `Previous URL: ${old[field][index].url}`
          ),
          'Historical URL no longer reachable in review notes'
        )
      }
      retained++
    }
  }
}
assert.equal(retained, 137)
for (const move of approval.resourceContactMoves ?? []) {
  const entity = entities.find((entity) => entity.code === move.entity)
  const record = source.Resources.find((record) => record.id === move.record)
  assert.equal(record.fields.Type, 'Contact / service')
  assert.equal(record.fields.URL, move.url)
  const contacts = entity.contacts.filter((contact) => contact.url === move.url)
  assert.equal(contacts.length, 1, 'Moved office page duplicated or missing')
  assert.equal(contacts[0].label, move.name)
  assert(
    ![...entity.resources, ...entity.mandateRegistry].some(
      (resource) => resource.url === move.url
    ),
    'Moved contact still displayed in Resources'
  )
}
const coverage = approval.resourceCoverage
assert.equal(coverage.candidates.length, 110)
assert.equal(
  coverage.contexts.filter((row) => !row.instructionId.startsWith('user:ITC:'))
    .length,
  14
)
assert.deepEqual(
  coverage.contexts
    .filter((row) => row.instructionId.startsWith('user:ITC:'))
    .map((row) => row.purposes[0])
    .sort(),
  ['Finances', 'Results framework', 'Strategic plan']
)
assert.equal(
  new Set(coverage.candidates.map((row) => row.instructionId)).size,
  110
)
let reviewed = 0
for (const expected of [...coverage.candidates, ...coverage.contexts]) {
  const row = source.Resources.find((row) => row.id === expected.recordId)
  assert(row, `Missing imported candidate ${expected.instructionId}`)
  assert.equal(row.fields.URL, expected.url, 'Imported canonical URL differs')
  const blocks = parseResourcePurposes(row.fields)
  for (const purpose of expected.purposes) {
    const block = blocks.find(
      (block) => block.entity === expected.entity && block.purpose === purpose
    )
    assert(block, `Missing purpose: ${expected.instructionId}/${purpose}`)
    if (expected.status === 'Excluded') {
      assert.equal(block.status, 'Excluded')
      const entity = entities.find((entity) => entity.code === expected.entity)
      assert(
        ![...entity.mandateRegistry, ...entity.resources].some(
          (resource) => resource.url === row.fields.URL
        ),
        'Explicitly excluded candidate resurrected in page'
      )
      assert(block.note.trim(), 'Exclusion lacks readable reason')
      reviewed++
      continue
    }
    // A merged candidate can strengthen caution; it may never hide a held finding.
    if (expected.status === 'Needs review')
      assert.equal(block.status, 'Needs review')
    const entity = entities.find((entity) => entity.code === expected.entity)
    const resource = [...entity.mandateRegistry, ...entity.resources].find(
      (resource) => resource.url === row.fields.URL
    )
    assert(resource, 'Imported link is not in page model')
    const review = resource.resourceType.reviewByCategory[block.category]
    assert.equal(
      review.status,
      block.status === 'Approved' ? 'approved' : 'needs-review'
    )
    assert.equal(review.note, block.note)
    assert(
      resource.resourceType.categories.includes(block.category),
      'Imported purpose not rendered'
    )
    if (block.status === 'Needs review')
      assert(block.note.trim(), 'Held resource lacks explanatory note')
    reviewed++
  }
}
// Whole-page review is complete: future imports must not silently restore warning states.
const pendingPlacements = entities.flatMap((entity) =>
  [...entity.resources, ...entity.mandateRegistry].flatMap((resource) =>
    Object.entries(resource.resourceType.reviewByCategory ?? {})
      .filter(([, review]) => review.status === 'needs-review')
      .map(([category]) => `${entity.code}: ${resource.name} (${category})`)
  )
)
assert.deepEqual(
  pendingPlacements,
  [],
  'Reviewed page has unresolved resource placements'
)
assert(
  entities.every((entity) =>
    [...entity.resources, ...entity.mandateRegistry].every(
      (resource) => !resource.resourceType.needsReview
    )
  ),
  'Stale aggregate review flag remains'
)
process.stdout.write(
  `PASS — 50 entities; 87 bodies / 100 occurrences; ${source.Resources.length} resources / ${approval.resourceCounts.occurrences} occurrences; 137/137 original occurrences accounted (including explicit relocations/exclusions); 110/110 candidates + 14/14 original contexts + 3/3 user ITC links (${reviewed} purpose checks; ${coverage.candidates.filter((row) => row.status === 'Excluded').length} explicit user exclusion); 29/29 Contacts endpoints conserved; 0 pending review placements.\n`
)
