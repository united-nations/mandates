import assert from 'node:assert/strict'
import { parseResourcePurposes } from './system-resource-purposes.mjs'
import { reviewedByNames } from './system-airtable-fields.mjs'
import { orderedScopes } from './system-airtable-resource-import.mjs'

// Airtable omits unchecked checkboxes; explicit false is equally valid.
export function isHiddenResource(fields) {
  const displayed = fields['Is displayed']
  assert(
    displayed === undefined || typeof displayed === 'boolean',
    'Invalid Resources Is displayed checkbox'
  )
  return displayed !== true
}

export function resourceConservation(rows) {
  const counts = {
    records: rows.length,
    displayedRecords: 0,
    hiddenRecords: 0,
    excludedRecords: 0,
    occurrences: 0,
    excludedOccurrences: 0,
    hiddenAssociations: 0,
    associations: 0,
    hiddenPurposes: 0,
    purposePlacements: 0,
  }
  for (const row of rows) {
    const blocks = parseResourcePurposes(row.fields)
    const hidden = isHiddenResource(row.fields)
    counts[hidden ? 'hiddenRecords' : 'displayedRecords']++
    if (blocks.every((block) => block.status === 'Excluded'))
      counts.excludedRecords++
    if (hidden) counts.hiddenPurposes += blocks.length
    else
      counts.purposePlacements += blocks.filter(
        (block) => block.status !== 'Excluded'
      ).length
    for (const entity of new Set(blocks.map((block) => block.entity))) {
      counts.associations++
      if (hidden) counts.hiddenAssociations++
      else if (
        blocks
          .filter((block) => block.entity === entity)
          .every((block) => block.status === 'Excluded')
      )
        counts.excludedOccurrences++
      else counts.occurrences++
    }
    assert.equal(
      new Set(blocks.map((block) => block.entity)).size,
      (row.fields.Entities ?? []).length,
      `Unaccounted resource scope: ${row.id}`
    )
  }
  return counts
}

export function validateResourceConservation(source, model, approval) {
  const rows = source.Resources
  const counts = resourceConservation(rows)
  assert.deepEqual(
    counts,
    approval.resourceCounts,
    'Resource conservation totals changed'
  )
  assert.equal(
    counts.displayedRecords,
    235,
    'All 235 existing resources must retain Is displayed=true'
  )
  assert.equal(
    counts.excludedRecords,
    35,
    'All 35 excluded canonical records must survive'
  )
  assert.equal(counts.occurrences, 201)
  assert.equal(counts.excludedOccurrences, 37)
  assert.equal(
    counts.hiddenPurposes,
    approval.resourceImport.hiddenScopes.length,
    'Imported hidden purpose associations differ from accepted scopes'
  )
  assert.equal(counts.records, 235 + counts.hiddenRecords)
  assert.equal(counts.associations, 238 + counts.hiddenAssociations)
  assert.equal(
    counts.associations,
    counts.occurrences + counts.excludedOccurrences + counts.hiddenAssociations,
    'Resource associations not fully accounted as visible, excluded or hidden'
  )
  assert.equal(
    counts.purposePlacements,
    228,
    'Exactly 15 public purpose placements must be added'
  )
  const hidden = rows.filter((row) => isHiddenResource(row.fields))
  assert.deepEqual(
    hidden.map((row) => row.id).sort(),
    [...approval.resourceImport.newResourceIds].sort(),
    'Hidden records differ from the exact import'
  )
  assert.equal(
    new Set(approval.resourceImport.newResourceIds).size,
    hidden.length
  )
  const scopes = []
  for (const row of rows) {
    const reviewers = reviewedByNames(row.fields['Reviewed by'])
    if (!isHiddenResource(row.fields)) {
      assert.equal(
        reviewers.length,
        0,
        `Existing resource reviewer changed: ${row.id}`
      )
      continue
    }
    assert.deepEqual(
      reviewers,
      ['Codex'],
      `Hidden resource reviewer tags changed: ${row.id}`
    )
    assert(
      typeof row.fields.Name === 'string' && row.fields.Name.trim(),
      'Hidden resource name missing'
    )
    assert(
      typeof row.fields.URL === 'string' &&
        /^https?:\/\/\S+$/.test(row.fields.URL),
      'Hidden resource URL invalid'
    )
    for (const block of parseResourcePurposes(row.fields)) {
      assert.equal(
        block.status,
        'Approved',
        `Hidden resource status changed: ${row.id}`
      )
      assert(
        block.note.trim(),
        `Hidden resource scope qualification missing: ${row.id}`
      )
      scopes.push({ recordId: row.id, ...block })
    }
  }
  assert.deepEqual(
    orderedScopes(scopes),
    orderedScopes(approval.resourceImport.hiddenScopes),
    'Hidden per-record entity/purpose/review scopes differ from the exact import'
  )
  const visible = model.organizations.flatMap((entity) => entity.resources)
  assert.equal(visible.length, 201, 'Public resource links changed')
  assert.equal(
    visible.reduce(
      (sum, resource) =>
        sum + Object.keys(resource.resourceType.reviewByCategory).length,
      0
    ),
    213 + approval.resourceImport.displayedScopes.length,
    'Public purpose placements differ from the 15 authorized additions'
  )
}
