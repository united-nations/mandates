import assert from 'node:assert/strict'
import { FIELDS, reviewedByNames } from './system-airtable-fields.mjs'
import { parseResourcePurposes } from './system-resource-purposes.mjs'

export const scopeKey = (scope) =>
  `${scope.recordId}/${scope.entity}/${scope.purpose}`
export const orderedScopes = (scopes) =>
  [...scopes].sort((a, b) => scopeKey(a).localeCompare(scopeKey(b)))
const blockText = (block) =>
  `Entity: ${block.entity}\nPurpose: ${block.purpose}\nStatus: ${block.status}\nNote: ${block.note}`

// Import proofs predate the user-requested label change. Reconstruct that exact
// vocabulary only at the frozen-hash boundary; current inputs must use the new label.
function beforePurposeRename(fields) {
  return {
    ...fields,
    Purposes: fields.Purposes.map((purpose) =>
      purpose === 'Mandate sources' ? 'Documents' : purpose
    ),
    'Review notes': fields['Review notes'].replace(
      /^Purpose: Mandate sources$/gm,
      'Purpose: Documents'
    ),
  }
}

/** Reconstruct every old source record, allowing only the exact appended scopes. */
export function validateResourceImportDelta(rows, acceptance, hash) {
  validateReviewerConversion(rows, acceptance, hash)
  assert.equal(Object.keys(acceptance.existingResourceHashes).length, 235)
  assert.equal(acceptance.displayedScopes.length, 15)
  assert.equal(
    acceptance.hiddenScopes.length + acceptance.displayedScopes.length,
    59
  )
  assert.equal(
    new Set(acceptance.displayedScopes.map((scope) => scope.recordId)).size,
    10
  )
  assert.equal(acceptance.newResourceIds.length, 42)
  const allAdded = [...acceptance.hiddenScopes, ...acceptance.displayedScopes]
  assert.equal(
    new Set(allAdded.map(scopeKey)).size,
    59,
    'Duplicate imported scope'
  )
  assert(
    allAdded.every((block) => block.status === 'Approved' && block.note.trim()),
    'Imported scopes must be approved with their exact qualifications'
  )
  assert.equal(acceptance.candidateLedger.length, 59)
  assert.equal(
    new Set(acceptance.candidateLedger.map((entry) => entry.candidateId)).size,
    59
  )
  assert.deepEqual(
    acceptance.candidateLedger.map(scopeKey).sort(),
    allAdded.map(scopeKey).sort(),
    'Recommendations do not account for every imported scope exactly once'
  )
  for (const entry of acceptance.candidateLedger) {
    const row = rows.find((row) => row.id === entry.recordId)
    assert(
      row &&
        row.fields.URL === entry.url &&
        row.fields.Entities.includes(entry.entityId),
      `Recommendation destination or entity changed: ${entry.candidateId}`
    )
    assert.equal(
      entry.category,
      allAdded.find((block) => scopeKey(block) === scopeKey(entry)).category,
      `Recommendation category changed: ${entry.candidateId}`
    )
  }
  const originals = rows.filter(
    (row) => !acceptance.newResourceIds.includes(row.id)
  )
  assert.deepEqual(
    originals.map((row) => row.id).sort(),
    Object.keys(acceptance.existingResourceHashes).sort(),
    'Existing resource IDs changed'
  )
  for (const row of originals) {
    const added = acceptance.displayedScopes.filter(
      (scope) => scope.recordId === row.id
    )
    const {
      ['Is displayed']: displayed,
      ['Reviewed by']: reviewer,
      ...previous
    } = row.fields
    assert.equal(displayed, true, `Existing resource hidden: ${row.id}`)
    assert.equal(
      reviewedByNames(reviewer).length,
      0,
      `Existing reviewer changed: ${row.id}`
    )
    if (added.length) {
      const blocks = parseResourcePurposes(row.fields)
      const appended = blocks.slice(-added.length)
      assert.deepEqual(
        orderedScopes(
          appended.map((block) => ({ recordId: row.id, ...block }))
        ),
        orderedScopes(added),
        `Unapproved appended scope: ${row.id}`
      )
      const suffix = `\n\n${appended.map(blockText).join('\n\n')}`
      assert(
        previous['Review notes'].endsWith(suffix),
        `Existing review text not append-only: ${row.id}`
      )
      previous['Review notes'] = previous['Review notes'].slice(
        0,
        -suffix.length
      )
      const oldBlocks = parseResourcePurposes({
        ...previous,
        Purposes: [
          ...new Set(
            blocks.slice(0, -added.length).map((block) => block.purpose)
          ),
        ],
      })
      previous.Purposes = previous.Purposes.filter((purpose) =>
        oldBlocks.some((block) => block.purpose === purpose)
      )
      assert.deepEqual(
        row.fields.Purposes.slice(0, previous.Purposes.length),
        previous.Purposes,
        `Existing Purposes prefix changed: ${row.id}`
      )
    }
    assert.equal(
      hash(beforePurposeRename(previous)),
      acceptance.existingResourceHashes[row.id],
      `Existing resource fields changed beyond authorized scope additions: ${row.id}`
    )
  }
}

function validateReviewerConversion(rows, acceptance, hash) {
  const conversion = acceptance.reviewerFieldConversion
  assert.equal(conversion.fieldId, FIELDS.Resources['Reviewed by'])
  assert.equal(conversion.fromType, 'singleLineText')
  assert.equal(conversion.toType, 'multipleSelects')
  assert.equal(conversion.authorization, 'User UI edit; preserve reviewer tags')
  assert.match(conversion.previousSchemaSha256, /^[a-f0-9]{64}$/)
  assert.match(conversion.verifiedSchemaSha256, /^[a-f0-9]{64}$/)
  assert.deepEqual(
    Object.keys(conversion.previousNewResourceHashes).sort(),
    [...acceptance.newResourceIds].sort(),
    'Reviewer conversion must account for all 42 new records'
  )
  for (const row of rows.filter((row) =>
    acceptance.newResourceIds.includes(row.id)
  )) {
    assert.deepEqual(
      reviewedByNames(row.fields['Reviewed by']),
      ['Codex'],
      `Reviewer tags lost or changed during conversion: ${row.id}`
    )
    assert.equal(
      hash(beforePurposeRename({ ...row.fields, 'Reviewed by': 'Codex' })),
      conversion.previousNewResourceHashes[row.id],
      `Non-reviewer field changed during reviewer conversion: ${row.id}`
    )
  }
}

/** Prove that removing only the authorized categories recovers every old public resource. */
export function validateResourcePresentationDelta(source, model, options) {
  const { acceptance, hash } = options
  for (const entity of model.organizations) {
    const resources = structuredClone(entity.resources)
    for (const scope of acceptance.displayedScopes.filter(
      (block) => block.entity === entity.code
    )) {
      const row = source.Resources.find((row) => row.id === scope.recordId)
      const matching = resources.filter(
        (resource) => resource.url === row.fields.URL
      )
      assert.equal(
        matching.length,
        1,
        'Authorized category must resolve to one existing public link'
      )
      const type = matching[0].resourceType
      assert.deepEqual(
        type.reviewByCategory[scope.category],
        { status: 'approved', note: scope.note },
        'Authorized category review differs from the import'
      )
      assert(
        type.categories.includes(scope.category),
        'Authorized category missing from public link'
      )
      type.categories = type.categories.filter(
        (category) => category !== scope.category
      )
      delete type.reviewByCategory[scope.category]
    }
    assert.equal(
      hash(resources),
      acceptance.previousResourcePresentationHashes[entity.code],
      `Public resource change beyond the 15 authorized categories: ${entity.code}`
    )
  }
}
