import assert from 'node:assert/strict'

/** Contacts have explicit entity scope; a body's own entity links never expand it. */
export function compileContacts(rows, bodies, roster) {
  assert(Array.isArray(rows), 'Missing normalized Contacts export')
  const byEntity = new Map()
  const byBody = new Map()
  const ids = new Set()
  const placements = new Set()
  for (const row of rows) {
    assert(!ids.has(row.id), 'Duplicate normalized contact ID')
    ids.add(row.id)
    const fields = row.fields
    assert(
      typeof fields.Name === 'string' && fields.Name.trim(),
      'Missing contact name'
    )
    const entities = fields.Entities ?? []
    const linkedBodies = fields['Governing Bodies'] ?? []
    for (const links of [entities, linkedBodies]) {
      assert(Array.isArray(links), 'Invalid contact links')
      assert.equal(new Set(links).size, links.length, 'Duplicate contact link')
    }
    assert(
      entities.every((id) => roster.has(id)),
      'Contact linked outside page roster'
    )
    for (const id of linkedBodies)
      assert(bodies.has(id), 'Contact links missing body')
    if (linkedBodies.length && entities.length) {
      assert(
        entities.every((entity) =>
          linkedBodies.some((id) => roster.get(entity).has(id))
        ),
        'Body contact has unsupported explicit entity scope'
      )
      assert(
        linkedBodies.every((id) =>
          entities.some((entity) => roster.get(entity).has(id))
        ),
        'Body contact is linked to an unrelated body'
      )
    }
    const scope = fields.Scope
    assert(
      scope === undefined || typeof scope === 'string',
      'Invalid contact scope'
    )
    const endpoints = []
    if (fields.Email) {
      assert(
        typeof fields.Email === 'string' &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.Email),
        'Invalid contact email'
      )
      endpoints.push({ email: fields.Email })
    }
    if (fields.URL) {
      assert(
        typeof fields.URL === 'string' && /^https?:\/\/\S+$/.test(fields.URL),
        'Invalid contact URL'
      )
      endpoints.push({ url: fields.URL })
    }
    assert(endpoints.length, 'Contact has no email or URL')
    assert(entities.length, 'Contact lacks explicit entity scope')
    for (const endpoint of endpoints) {
      const contact = {
        label: fields.Name,
        ...endpoint,
        ...(scope ? { scope } : {}),
      }
      for (const entity of entities) {
        const targets = linkedBodies.length
          ? linkedBodies.filter((body) => roster.get(entity).has(body))
          : [null]
        for (const body of targets) {
          const key = JSON.stringify([entity, body, contact])
          assert(!placements.has(key), 'Duplicate normalized contact placement')
          placements.add(key)
          const map = body ? byBody : byEntity
          const target = body ? `${entity}/${body}` : entity
          const contacts = map.get(target) ?? []
          contacts.push(contact)
          map.set(target, contacts)
        }
      }
    }
  }
  return {
    forEntity: (entity) => byEntity.get(entity) ?? [],
    forBody: (entity, body) => byBody.get(`${entity}/${body}`) ?? [],
    placements: placements.size,
  }
}
