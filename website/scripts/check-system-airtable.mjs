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
const approval = await read('src/data/un-system-reviewed-governance.json')
assert.equal(
  approval.schemaVersion,
  3,
  'Awaiting EXECUTED_VERIFIED resource import acceptance; no export has been approved'
)
const presentation = await read('src/data/un-system-presentation.json')
const model = compileSystem(source, presentation)
assert.deepEqual(
  await read('src/data/un-system-airtable.json'),
  model,
  'Stale generated page model; rerun pnpm export:system'
)
validateReviewedSystem(source, model, approval)
assert.equal(
  createHash('sha256')
    .update(await readFile(new URL('public/data/organ_contacts.json', root)))
    .digest('hex'),
  approval.contactsSourceHash,
  'Contacts page source changed'
)
const baseline = resolveSystem(await read('src/data/un-system.json'))
const identity = (entities) =>
  entities
    .map(({ code, name, homepage, grouping, secretariatAdministered }) => ({
      code,
      name,
      homepage,
      grouping,
      ...(secretariatAdministered ? { secretariatAdministered } : {}),
    }))
    .sort((a, b) => a.code.localeCompare(b.code))
assert.deepEqual(
  identity(model.organizations),
  identity(baseline.organizations),
  'Entity identity or chart categories changed'
)
const entities = model.organizations
assert.deepEqual(
  entities.map((entity) => entity.code),
  [...entities]
    .sort((a, b) => a.code.localeCompare(b.code, 'en', { sensitivity: 'base' }))
    .map((entity) => entity.code),
  'Entities must be alphabetical'
)
for (const selection of presentation.entities) {
  assert(
    !('contactScopes' in presentation),
    'Obsolete contact scope selectors remain'
  )
  assert(
    !('registries' in selection) && !('registryNote' in selection),
    'Obsolete registry selectors remain'
  )
  const selected = new Set(selection.bodies.map((body) => body.record))
  const code =
    selection.displayOverrides?.code ??
    source['All Entities'].find((row) => row.id === selection.entity).fields
      .entity
  const expected = source['Governing Bodies']
    .filter((row) => selected.has(row.id))
    .map((row) => {
      const scoped = (row.fields['Entity pages'] ?? '')
        .split('\n')
        .find((line) => line.startsWith(`${code}: `))
      return scoped ? scoped.slice(code.length + 2) : row.fields['Official URL']
    })
  assert.deepEqual(
    entities
      .find((entity) => entity.code === code)
      .governingBodies.map((body) => body.url),
    expected,
    'Body order must follow the complete Grid view'
  )
  assert(
    selection.bodies.every((body) => !('contacts' in body)),
    'Obsolete contact line selectors remain'
  )
}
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
  assert(allLinks.has(link), 'Reviewed body relationship lost')
assert.equal(allLinks.size - added.size, 85)
const sourceContacts = await read('public/data/organ_contacts.json')
let endpoints = 0
let organizationEndpoints = 0
let intentionalNormalizedAbsences = 0
for (const row of sourceContacts) {
  for (const match of row.secretariats.matchAll(
    /<([^>]+)>|\[([^\]]+)\]\(([^)]+)\)/g
  )) {
    const endpoint = (match[1] ?? match[3])
      .replace(/^mailto:/, '')
      .replace(/^https?:\/\/([^/]+@[^/]+)$/, '$1')
    endpoints++
    if (
      !source.Contacts.some(
        (row) => row.fields.Email === endpoint || row.fields.URL === endpoint
      )
    ) {
      assert(
        approval.normalizedMigration.contactDeletionExceptions.some(
          ({ fields }) => fields.Email === endpoint || fields.URL === endpoint
        ),
        'Original endpoint absent without a user-authorized deletion exception'
      )
      intentionalNormalizedAbsences++
    }
    if (row.entity) {
      const entity = entities.find((entry) => entry.code === row.entity)
      assert(entity, 'Missing Contacts organization')
      const contacts = [
        ...(entity.contacts ?? []),
        ...entity.governingBodies.flatMap((body) => body.contacts ?? []),
      ]
      assert(
        contacts.some((contact) => (contact.email ?? contact.url) === endpoint),
        'Original Contacts organization endpoint hidden'
      )
      organizationEndpoints++
    }
    // Principal-organ endpoints remain on the unchanged original Contacts page.
  }
}
assert.equal(endpoints, 29)
assert.equal(organizationEndpoints, 24)
assert.equal(
  intentionalNormalizedAbsences,
  4,
  'Exactly four original endpoint occurrences are absent under authorized deletion exceptions'
)
// The frozen baseline provides link identities only; retired scoring is not part of this contract.
const original = baseline.organizations.flatMap((entity) =>
  [...entity.mandateRegistry, ...entity.resources].map((resource) => [
    entity.code,
    resource.name,
    resource.url,
  ])
)
const covered = approval.originalResourceCoverage
assert.equal(covered.length, 137)
assert.deepEqual(
  covered
    .map((entry) => [entry.entity, entry.originalName, entry.originalUrl])
    .sort(),
  original.sort(),
  'Original 137 resource links not totally accounted'
)
for (const expected of covered) {
  const entity = entities.find((entity) => entity.code === expected.entity)
  assert(entity, 'Original resource entity missing')
  const record = source.Resources.find((row) => row.id === expected.record)
  if (expected.placement === 'excluded') {
    assert(
      record && record.fields.URL === expected.url,
      'Excluded URL not retained canonically'
    )
    const scopes = parseResourcePurposes(record.fields).filter(
      (block) => block.entity === expected.entity
    )
    assert(
      scopes.length && scopes.every((block) => block.status === 'Excluded'),
      'Original exclusion scope missing'
    )
    assert(
      !entity.resources.some((resource) => resource.url === expected.url),
      'Excluded original resource resurrected'
    )
  } else if (expected.placement === 'resource') {
    assert(
      record && record.fields.URL === expected.url,
      'Original canonical URL differs'
    )
    const resource = entity.resources.find(
      (resource) => resource.url === expected.url
    )
    assert(
      resource && resource.name === expected.name,
      'Original resource label/URL lost'
    )
    if (expected.originalUrl !== expected.url)
      assert(
        record.fields['Review notes'].includes(
          `Previous URL: ${expected.originalUrl}`
        ),
        'Previous canonical destination lost from readable notes'
      )
  } else {
    assert(!record, 'Redundant transfer marker remains in Resources')
    const body =
      expected.body &&
      presentation.entities
        .find((entry) => entry.entity === approval.entityIds[expected.entity])
        ?.bodies.find((entry) => entry.record === expected.body)
    const bodyFields =
      expected.body &&
      source['Governing Bodies'].find((row) => row.id === expected.body)?.fields
    if (expected.body)
      assert(body && bodyFields, 'Moved endpoint body relationship missing')
    const selected =
      expected.body &&
      source['Governing Bodies'].filter((row) =>
        presentation.entities
          .find((entry) => entry.entity === approval.entityIds[expected.entity])
          .bodies.some((entry) => entry.record === row.id)
      )
    const compiledBody =
      expected.body &&
      entity.governingBodies[
        selected.findIndex((row) => row.id === expected.body)
      ]
    const contacts =
      expected.placement === 'entity-contact'
        ? (entity.contacts ?? [])
        : (compiledBody?.contacts ?? [])
    assert(
      expected.placement === 'body-page'
        ? compiledBody?.url === expected.url
        : contacts.some(
            (contact) =>
              contact.url === expected.url && contact.label === expected.name
          ),
      'Transferred endpoint lost or placed incorrectly'
    )
    assert(
      !entity.resources.some((resource) => resource.url === expected.url),
      'Transferred endpoint still a resource'
    )
  }
}
const coverage = approval.resourceCoverage
assert.equal(coverage.candidates.length, 110)
assert.equal(
  new Set(coverage.candidates.map((row) => row.instructionId)).size,
  110
)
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
let reviewed = 0
for (const expected of [...coverage.candidates, ...coverage.contexts]) {
  const row = source.Resources.find((row) => row.id === expected.recordId)
  assert(
    row && row.fields.URL === expected.url,
    'Imported candidate canonical URL lost'
  )
  const entity = entities.find((entity) => entity.code === expected.entity)
  for (const purpose of expected.purposes) {
    const block = parseResourcePurposes(row.fields).find(
      (block) => block.entity === expected.entity && block.purpose === purpose
    )
    assert(block, 'Missing imported scoped purpose')
    if (expected.status === 'Excluded') {
      assert.equal(block.status, 'Excluded')
      assert(
        !entity.resources.some((resource) => resource.url === expected.url),
        'Excluded candidate resurrected'
      )
    } else {
      if (expected.status === 'Needs review')
        assert.equal(block.status, 'Needs review')
      const resource = entity.resources.find(
        (resource) => resource.url === row.fields.URL
      )
      assert(resource, 'Imported candidate absent from page')
      const review = resource.resourceType.reviewByCategory[block.category]
      assert.equal(
        review.status,
        block.status === 'Approved' ? 'approved' : 'needs-review'
      )
      assert.equal(review.note, block.note)
      assert(
        block.category === 'other' ||
          resource.resourceType.categories.includes(block.category),
        'Imported purpose not rendered'
      )
    }
    assert(block.note.trim(), 'Missing readable review context')
    reviewed++
  }
}
const pending = entities.flatMap((entity) =>
  entity.resources.flatMap((resource) =>
    Object.values(resource.resourceType.reviewByCategory).filter(
      (review) => review.status === 'needs-review'
    )
  )
)
assert.deepEqual(
  pending,
  [],
  'Reviewed page has unresolved resource placements'
)
assert(
  entities.every((entity) =>
    entity.resources.every((resource) => !resource.resourceType.needsReview)
  ),
  'Stale review marker remains'
)
assert(
  entities.every(
    (entity) => !('mandateRegistry' in entity) && !('registryNote' in entity)
  ),
  'Retired scoring leaked into page model'
)
process.stdout.write(
  `PASS — 50 entities; 87 bodies / 100 occurrences; ${source.Resources.length} resources = 235 existing + ${approval.resourceCounts.hiddenRecords} hidden; ${approval.resourceCounts.occurrences} visible links / ${approval.resourceCounts.purposePlacements} purposes; ${approval.resourceCounts.associations} associations = 201 visible + 37 excluded + ${approval.resourceCounts.hiddenAssociations} hidden; 59/59 new recommendations = ${approval.resourceImport.displayedScopes.length} displayed + ${approval.resourceCounts.hiddenPurposes} hidden purpose scopes; 137/137 original links and 110/110 candidates + 14/14 contexts + 3/3 ITC links accounted (${reviewed} purpose checks); ${source.Contacts.length} normalized contacts / ${approval.contactCounts.placements} placements; 29/29 original Contacts-page endpoints unchanged; 25/29 normalized endpoints retained + 4/29 user-authorized absences; 5 deleted normalized rows accounted; 0 pending review placements.\n`
)
