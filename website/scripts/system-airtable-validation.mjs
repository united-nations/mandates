import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  validateResourceImportDelta,
  validateResourcePresentationDelta,
} from './system-airtable-resource-import.mjs'
import { validateResourceConservation } from './system-airtable-resources.mjs'
import { compileContacts } from './system-airtable-contacts.mjs'

function stable(value) {
  if (Array.isArray(value)) return value.map(stable)
  return value && typeof value === 'object'
    ? Object.fromEntries(
        Object.entries(value)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, entry]) => [key, stable(entry)])
      )
    : value
}
export function reviewedHash(value) {
  return createHash('sha256')
    .update(JSON.stringify(stable(value)))
    .digest('hex')
}
// The approved Grid view may reorder bodies without changing reviewed content.
export function governanceProjection(entity) {
  return Object.fromEntries(
    ['governingBodies', 'contacts', 'note']
      .filter((key) => key in entity)
      .map((key) => [
        key,
        key === 'governingBodies'
          ? [...entity[key]].sort((a, b) => a.name.localeCompare(b.name))
          : entity[key],
      ])
  )
}
/** Frozen endpoint/label/scope projection, independent of new Contact row IDs. */
export function contactProjection(model) {
  return model.organizations
    .flatMap((entity) => [
      ...(entity.contacts ?? []).map((contact) => [entity.code, null, contact]),
      ...entity.governingBodies.flatMap((body) =>
        (body.contacts ?? []).map((contact) => [
          entity.code,
          body.name,
          contact,
        ])
      ),
    ])
    .sort((a, b) => {
      const left = JSON.stringify(stable(a))
      const right = JSON.stringify(stable(b))
      return left < right ? -1 : left > right ? 1 : 0
    })
}
export function validateReviewedSystem(source, model, approval) {
  assert.equal(
    approval.schemaVersion,
    3,
    'Awaiting EXECUTED_VERIFIED resource import acceptance (schemaVersion 3)'
  )
  assert.equal(
    approval.resourceImport.state,
    'EXECUTED_VERIFIED',
    'Unverified resource import'
  )
  assert.match(
    approval.resourceImport.manifestSha256,
    /^[a-f0-9]{64}$/,
    'Missing exact import manifest hash'
  )
  const hashes = (rows) =>
    Object.fromEntries(rows.map((row) => [row.id, reviewedHash(row.fields)]))
  for (const [table, expected] of [
    ['Governing Bodies', approval.bodySourceHashes],
    ['Resources', approval.resourceSourceHashes],
    ['Contacts', approval.contactSourceHashes],
  ]) {
    assert.deepEqual(
      hashes(source[table]),
      expected,
      `Unreviewed ${table} source change`
    )
  }
  assert.deepEqual(
    Object.fromEntries(
      model.organizations.map((entity) => [
        entity.code,
        reviewedHash(governanceProjection(entity)),
      ])
    ),
    approval.entityGovernanceHashes,
    'Unreviewed governance/contact presentation change'
  )
  assert.deepEqual(
    Object.fromEntries(
      model.organizations.map((entity) => [
        entity.code,
        reviewedHash(entity.resources),
      ])
    ),
    approval.resourcePresentationHashes,
    'Unreviewed resource association/purpose/review projection'
  )
  validateResourceImportDelta(
    source.Resources,
    approval.resourceImport,
    reviewedHash
  )
  validateResourceConservation(source, model, approval)
  validateResourcePresentationDelta(source, model, {
    acceptance: approval.resourceImport,
    hash: reviewedHash,
  })
  assert.equal(model.organizations.length, 50)
  assert.equal(source['Governing Bodies'].length, 87)
  assert.equal(source.Resources.length, approval.resourceCounts.records)
  assert.equal(
    model.organizations.reduce(
      (n, entity) => n + entity.governingBodies.length,
      0
    ),
    100
  )
  assert.equal(
    model.organizations.reduce((n, entity) => n + entity.resources.length, 0),
    approval.resourceCounts.occurrences
  )
  assert.equal(
    reviewedHash(contactProjection(model)),
    approval.contactBaselineHash,
    'Pre-migration contact label/endpoint/body/entity/scope changed'
  )
  assert.equal(
    approval.contactCounts.placements,
    55,
    'All 55 pre-migration contact placements must survive'
  )
  assert.equal(approval.contactCounts.bodyPlacements, 45)
  assert.equal(approval.contactCounts.entityPlacements, 10)
  const contacts = compileContacts(
    source.Contacts,
    new Map(source['Governing Bodies'].map((row) => [row.id, row.fields])),
    new Map(
      model.organizations.map((entity) => {
        const sourceEntity = source['All Entities'].find(
          (row) => row.fields.entity === entity.code
        )
        const id = sourceEntity?.id ?? approval.entityIds[entity.code]
        assert(id, 'Missing reviewed entity identity')
        return [
          id,
          new Set(
            source['Governing Bodies']
              .filter((body) => body.fields.Entities?.includes(id))
              .map((body) => body.id)
          ),
        ]
      })
    )
  )
  assert.equal(
    approval.contactCounts.records,
    51,
    'Only the 51 retained Contacts rows may be exported'
  )
  assert.equal(source.Contacts.length, approval.contactCounts.records)
  assert.equal(contacts.placements, approval.contactCounts.placements)
  const bodyContacts = model.organizations.reduce(
    (sum, entity) =>
      sum +
      entity.governingBodies.reduce(
        (n, body) => n + (body.contacts?.length ?? 0),
        0
      ),
    0
  )
  const entityContacts = model.organizations.reduce(
    (sum, entity) => sum + (entity.contacts?.length ?? 0),
    0
  )
  assert.equal(bodyContacts, approval.contactCounts.bodyPlacements)
  assert.equal(entityContacts, approval.contactCounts.entityPlacements)
  assert.equal(
    bodyContacts + entityContacts,
    contacts.placements,
    'Normalized contacts dropped or duplicated in the page model'
  )
  const exceptions = approval.normalizedMigration.contactDeletionExceptions
  assert.equal(
    exceptions.length,
    5,
    'Exactly five user-deleted Contacts rows are excepted'
  )
  assert.equal(new Set(exceptions.map((entry) => entry.recordId)).size, 5)
  for (const entry of exceptions) {
    assert(
      !source.Contacts.some((row) => row.id === entry.recordId),
      'Deleted contact restored'
    )
    assert.equal(
      reviewedHash(entry.fields),
      entry.sourceHash,
      'Deleted contact evidence changed'
    )
    assert(
      entry.fields.Email || entry.fields.URL,
      'Deleted contact has no endpoint evidence'
    )
  }
  const removed = approval.normalizedMigration.removedResourceIds
  assert.equal(new Set(removed).size, 4)
  assert(
    removed.every((id) => !source.Resources.some((row) => row.id === id)),
    'Redundant transfer/contact resource remains'
  )
}
