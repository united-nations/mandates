import assert from 'node:assert/strict'

export const PURPOSES = {
  'Treaties and conventions': 'treaties',
  'Mandate sources': 'mandates',
  'Strategic plan': 'strategic-plan',
  Finances: 'budget',
  Results: 'results',
  'Annual report': 'annual-report',
  'Results framework': 'results-framework',
  'Additional resources': 'other',
}

/** One readable block per actual entity/purpose; never infer a shared-link cross product. */
export function parseResourcePurposes(fields) {
  assert(
    Array.isArray(fields.Purposes) || fields.Purposes === undefined,
    'Invalid Purposes field'
  )
  const purposes = fields.Purposes ?? []
  assert.equal(
    new Set(purposes).size,
    purposes.length,
    'Duplicate resource purpose'
  )
  assert(
    purposes.every((purpose) => Object.hasOwn(PURPOSES, purpose)),
    'Unknown resource purpose'
  )
  assert(
    typeof fields['Review notes'] === 'string' && fields['Review notes'].trim(),
    'Missing scoped purpose/review notes'
  )
  const seen = new Set()
  const blocks = fields['Review notes']
    .split(/\n\n(?=Entity: )/)
    .map((text) => {
      const match =
        /^Entity: ([^\n]+)\nPurpose: ([^\n]+)\nStatus: (Approved|Needs review|Excluded)\nNote: ([\s\S]+)$/.exec(
          text
        )
      assert(match, 'Invalid readable resource review block')
      const [, entity, purpose, status, note] = match
      assert(Object.hasOwn(PURPOSES, purpose), 'Unknown scoped purpose')
      assert(purposes.includes(purpose), 'Scoped purpose missing from Purposes')
      assert(
        !seen.has(`${entity}/${purpose}`),
        'Duplicate entity/purpose review block'
      )
      seen.add(`${entity}/${purpose}`)
      return {
        entity,
        purpose,
        category: PURPOSES[purpose],
        status,
        note,
      }
    })
  assert.deepEqual(
    [
      ...new Set(
        blocks
          .filter((block) => Object.hasOwn(PURPOSES, block.purpose))
          .map((block) => block.purpose)
      ),
    ].sort(),
    [...purposes].sort(),
    'Purposes and scoped notes disagree'
  )
  return blocks
}

export function isExcludedResource(fields, entity) {
  const blocks = parseResourcePurposes(fields).filter(
    (block) => block.entity === entity
  )
  assert(blocks.length, 'Excluded link lacks explicit entity scope')
  return blocks.every((block) => block.status === 'Excluded')
}

export function resourcePurposesFor(fields, entity) {
  const blocks = parseResourcePurposes(fields).filter(
    (block) => block.entity === entity && block.status !== 'Excluded'
  )
  assert(blocks.length, `Resource has no scoped purpose for ${entity}`)
  return {
    categories: Object.values(PURPOSES).filter(
      (category) =>
        category !== 'other' &&
        blocks.some((block) => block.category === category)
    ),
    ...(blocks.some((block) => block.status === 'Needs review')
      ? { needsReview: true }
      : {}),
    reviewByCategory: Object.fromEntries(
      blocks.map((block) => [
        block.category,
        {
          status: block.status === 'Approved' ? 'approved' : 'needs-review',
          note: block.note,
        },
      ])
    ),
  }
}
