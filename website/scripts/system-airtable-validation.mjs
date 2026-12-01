import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { parseResourcePurposes } from './system-resource-purposes.mjs'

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
    ['governingBodies', 'contacts', 'note', 'registryNote']
      .filter((key) => key in entity)
      .map((key) => [
        key,
        key === 'governingBodies'
          ? [...entity[key]].sort((a, b) => a.name.localeCompare(b.name))
          : entity[key],
      ])
  )
}
export function validateReviewedSystem(source, model, approval) {
  const hashes = (rows) =>
    Object.fromEntries(rows.map((row) => [row.id, reviewedHash(row.fields)]))
  assert.deepEqual(
    hashes(source['Governing Bodies']),
    approval.bodySourceHashes,
    'Unreviewed governing-body source change; review the exact live delta before accepting it'
  )
  assert.deepEqual(
    hashes(source.Resources),
    approval.resourceSourceHashes,
    'Unreviewed resource source change'
  )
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
        reviewedHash({
          mandateRegistry: entity.mandateRegistry,
          resources: entity.resources,
        }),
      ])
    ),
    approval.resourcePresentationHashes,
    'Unreviewed resource association/purpose/review projection'
  )
  const contactOccurrences = source.Resources.filter(
    (row) => row.fields.Type === 'Contact / service'
  ).reduce((sum, row) => sum + (row.fields.Entities ?? []).length, 0)
  assert.equal(
    contactOccurrences,
    approval.resourceCounts.contactOccurrences ?? 0
  )
  const excludedOccurrences = source.Resources.reduce((sum, row) => {
    const groups = new Map()
    for (const block of parseResourcePurposes(row.fields)) {
      const scopes = groups.get(block.entity) ?? []
      scopes.push(block)
      groups.set(block.entity, scopes)
    }
    return (
      sum +
      [...groups.values()].filter((blocks) =>
        blocks.every((block) => block.status === 'Excluded')
      ).length
    )
  }, 0)
  assert.equal(
    excludedOccurrences,
    approval.resourceCounts.excludedOccurrences ?? 0
  )
  const bodyPageOccurrences = source.Resources.filter((row) =>
    ['Governing body page', 'Body contact page'].includes(row.fields.Type)
  ).reduce((sum, row) => sum + (row.fields.Entities ?? []).length, 0)
  assert.equal(
    bodyPageOccurrences,
    approval.resourceCounts.bodyPageOccurrences ?? 0
  )
  const associations = source.Resources.reduce(
    (sum, row) => sum + (row.fields.Entities ?? []).length,
    0
  )
  assert.equal(
    approval.resourceCounts.occurrences +
      contactOccurrences +
      bodyPageOccurrences +
      excludedOccurrences,
    associations,
    'Saved associations not fully accounted as resources, contacts, body pages, or exclusions'
  )
  assert.equal(
    associations,
    approval.resourceCounts.associations ?? approval.resourceCounts.occurrences
  )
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
    model.organizations.reduce(
      (n, entity) =>
        n + entity.resources.length + entity.mandateRegistry.length,
      0
    ),
    approval.resourceCounts.occurrences
  )
}
