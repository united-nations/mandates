import assert from 'node:assert/strict'

export const PURPOSES = {
  'Treaties and conventions': 'treaties',
  Documents: 'mandates',
  'Strategic plan': 'strategic-plan',
  Finances: 'budget',
  Results: 'results',
  'Annual report': 'annual-report',
  'Results framework': 'results-framework',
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
    purposes.every((purpose) => purpose in PURPOSES),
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
      assert(
        purpose in PURPOSES ||
          [
            'Additional resources',
            'Additional contacts',
            'Governing body page',
            'Body contact page',
          ].includes(purpose),
        'Unknown scoped purpose'
      )
      assert(
        [
          'Additional resources',
          'Additional contacts',
          'Governing body page',
          'Body contact page',
        ].includes(purpose) || purposes.includes(purpose),
        'Scoped purpose missing from Purposes'
      )
      assert(
        !seen.has(`${entity}/${purpose}`),
        'Duplicate entity/purpose review block'
      )
      seen.add(`${entity}/${purpose}`)
      return {
        entity,
        purpose,
        category:
          PURPOSES[purpose] ??
          (purpose === 'Additional contacts'
            ? 'contact'
            : purpose === 'Governing body page'
              ? 'body-page'
              : purpose === 'Body contact page'
                ? 'body-contact'
                : 'other'),
        status,
        note,
      }
    })
  assert.deepEqual(
    [
      ...new Set(
        blocks
          .filter((block) => block.purpose in PURPOSES)
          .map((block) => block.purpose)
      ),
    ].sort(),
    [...purposes].sort(),
    'Purposes and scoped notes disagree'
  )
  if (
    blocks.some((block) =>
      ['body-page', 'body-contact'].includes(block.category)
    )
  ) {
    assert(
      !fields.URL,
      'Transferred URL must have one canonical source on the governing-body record'
    )
    assert.equal(
      fields['Governing Bodies']?.length,
      1,
      'Transferred page needs one linked governing body'
    )
    assert(
      blocks.every(
        (block) =>
          ['body-page', 'body-contact'].includes(block.category) &&
          block.status === 'Approved' &&
          fields.Type === block.purpose
      ),
      'Transferred page needs an explicit confirmed placement'
    )
  }
  if (blocks.some((block) => block.category === 'contact')) {
    assert.equal(
      fields.Type,
      'Contact / service',
      'Contact page must have contact/service Type'
    )
    assert(
      blocks.every(
        (block) => block.category === 'contact' && block.status === 'Approved'
      ),
      'Contact/service links need explicit confirmed contact-only scopes'
    )
  } else
    assert.notEqual(
      fields.Type,
      'Contact / service',
      'Contact/service link lacks contact scope'
    )
  return blocks
}

export function isContactResource(fields, entity) {
  return parseResourcePurposes(fields).some(
    (block) => block.entity === entity && block.category === 'contact'
  )
}

export function isBodyPageResource(fields, entity) {
  return parseResourcePurposes(fields).some(
    (block) =>
      block.entity === entity &&
      ['body-page', 'body-contact'].includes(block.category)
  )
}

export function isExcludedResource(fields, entity) {
  const blocks = parseResourcePurposes(fields).filter(
    (block) => block.entity === entity
  )
  assert(blocks.length, 'Excluded link lacks explicit entity scope')
  return blocks.every((block) => block.status === 'Excluded')
}

export function resourceTypeFor(fields, entity) {
  const blocks = parseResourcePurposes(fields).filter(
    (block) => block.entity === entity && block.status !== 'Excluded'
  )
  assert(blocks.length, `Resource has no scoped purpose for ${entity}`)
  assert(
    blocks.every((block) => block.category !== 'contact'),
    'Contact-only link cannot become a resource section'
  )
  return {
    categories: Object.values(PURPOSES).filter((category) =>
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
