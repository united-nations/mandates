import assert from 'node:assert/strict'

const POINTS = ['documents', 'mandates', 'budget', 'implementation', 'results']
export const TABLES = {
  'All Entities': 'tblUbh0OZdOiZyrZ3',
  'Governing Bodies': 'tbloknBksvAjU1sOr',
  Resources: 'tblctZs4YgIHCsD0I',
}
export const BASE = 'appJtP9H7xvsl3yAN'
export const BODY_VIEW = 'viw5DKoTQWqdl2on3'

/** Compile approved relationships; body order follows the explicitly fetched Grid view. */
export function compileSystem(source, presentation) {
  const tables = Object.fromEntries(
    Object.entries(source).map(([name, rows]) => {
      const records = new Map(rows.map((row) => [row.id, row.fields]))
      assert.equal(records.size, rows.length, `Duplicate record IDs in ${name}`)
      return [name, records]
    })
  )
  // A new link is a page relationship change, even if both endpoints already exist.
  // Reject it until it is explicitly represented; record counts alone cannot catch it.
  for (const [table, keys] of [
    ['Governing Bodies', ['bodies']],
    ['Resources', ['registries', 'resources']],
  ]) {
    for (const row of source[table]) {
      const expected = presentation.entities
        .filter((entity) =>
          keys.some((key) => entity[key].some((item) => item.record === row.id))
        )
        .map((entity) => entity.entity)
      assert.deepEqual(
        [...(row.fields.Entities ?? [])].sort(),
        [...new Set(expected)].sort(),
        `Unmapped entity relationship on ${table} ${row.id}`
      )
    }
  }
  const used = { bodies: new Set(), resources: new Set(), entities: new Set() }
  const get = (table, id) => {
    const fields = tables[table]?.get(id)
    assert(fields, `Missing ${table} record ${id}`)
    return fields
  }
  const required = (fields, field) => {
    assert(
      typeof fields[field] === 'string' && fields[field].length,
      `Missing ${field}`
    )
    return fields[field]
  }
  function note(selection) {
    if (!selection) return null
    const text = required(get('Governing Bodies', selection.body), 'Notes')
    const paragraph = text.split('\n\n')[selection.paragraph]
    assert(
      paragraph !== undefined,
      `Missing approved note paragraph: ${selection.body}`
    )
    assert(
      paragraph.startsWith(selection.prefix),
      `Note heading changed: ${selection.body}`
    )
    if (selection.startsWith)
      assert(
        paragraph.startsWith(selection.startsWith),
        'Visible note requires editorial review'
      )
    return paragraph.slice(selection.prefix.length)
  }
  function contactValue(fields, selection) {
    if (selection === null) return null
    const line = required(fields, selection.field).split('\n')[selection.line]
    assert(line, `Missing selected ${selection.field} contact line`)
    return line
  }
  function body(selection, entity) {
    used.bodies.add(selection.record)
    const fields = get('Governing Bodies', selection.record)
    assert(
      fields.Entities?.includes(entity),
      `Body ${selection.record} not linked to entity ${entity}`
    )
    let name = required(fields, 'Name')
    if (selection.namePrefix) {
      assert(
        name.startsWith(selection.namePrefix),
        `Body context prefix changed: ${selection.record}`
      )
      name = name.slice(selection.namePrefix.length)
    }
    if (selection.nameSuffix) {
      assert(
        name.endsWith(selection.nameSuffix),
        `Body context suffix changed: ${selection.record}`
      )
      name = name.slice(0, -selection.nameSuffix.length)
    }
    return {
      name,
      ...(fields['Official URL'] ? { url: fields['Official URL'] } : {}),
      ...(selection.overview === undefined
        ? {}
        : { overview: selection.overview }),
      ...(selection.contacts
        ? {
            contacts: selection.contacts.map((contact) =>
              Object.fromEntries(
                Object.entries(contact).map(([key, value]) => [
                  key,
                  contactValue(fields, value),
                ])
              )
            ),
          }
        : {}),
      ...(selection.note ? { note: note(selection.note) } : {}),
    }
  }
  function assessment(text, selection) {
    // This is the readable assessment format in the new table, not a legacy JSON copy.
    let content = text.split('\n\nAlso titled:')[0]
    if (selection.assessmentFor) {
      const sections = content
        .split(/(?:^|\n\n)Assessment for /)
        .filter(Boolean)
      const section = sections.find((item) =>
        item.startsWith(`${selection.assessmentFor}:\n`)
      )
      assert(section, `Missing assessment for ${selection.assessmentFor}`)
      content = section.slice(section.indexOf('\n') + 1)
    } else
      assert(
        !content.includes('Assessment for '),
        'Shared assessment needs an entity selector'
      )
    const entries = [
      ...content.matchAll(
        /^(Scope|Budget|Documents|Implementation|Mandates|Results|Interoperability): ([\s\S]*?)(?=^(?:Scope|Budget|Documents|Implementation|Mandates|Results|Interoperability): |$(?![\s\S]))/gm
      ),
    ]
    const values = Object.fromEntries(
      entries.map((match) => [match[1].toLowerCase(), match[2].trimEnd()])
    )
    assert.equal(
      entries.length,
      Object.keys(values).length,
      'Duplicate assessment headings'
    )
    assert.equal(
      values.interoperability,
      'Not assessed',
      'Unsupported interoperability assessment'
    )
    const points = Object.fromEntries(
      POINTS.map((key) => {
        const match = /^(Yes|No|Partial)(?: — ([\s\S]*))?$/.exec(
          values[key] ?? ''
        )
        assert(match, `Invalid ${key} assessment in ${selection.record}`)
        return [
          key,
          {
            value: match[1] === 'Partial' ? 'partial' : match[1] === 'Yes',
            note: match[2] ?? null,
          },
        ]
      })
    )
    assert.equal(
      Object.keys(values).length,
      values.scope ? 7 : 6,
      'Unrecognized assessment headings'
    )
    if (values.scope) assert.equal(values.scope, 'This registry / website')
    // Reject unparsed prose instead of silently dropping an assessment edit.
    assert.equal(
      entries
        .map((match) => match[0])
        .join('')
        .trim(),
      content.trim(),
      'Unrecognized assessment text'
    )
    return {
      ...(values.scope ? { scope: 'this-site' } : {}),
      points,
      interoperability: null,
    }
  }
  function resource(selection, entity, registry) {
    used.resources.add(selection.record)
    const fields = get('Resources', selection.record)
    assert(
      fields.Entities?.includes(entity),
      `Resource ${selection.record} not linked to entity ${entity}`
    )
    if (selection.displayName)
      assert(
        fields['Registry Assessment']?.includes(selection.displayName),
        'Missing contextual resource label'
      )
    const result = {
      name: selection.displayName ?? required(fields, 'Name'),
      url: required(fields, 'URL'),
    }
    if (registry) {
      assert.notEqual(
        fields.Type,
        'Related resource',
        'Registry changed to related resource'
      )
      return {
        ...result,
        category: required(fields, 'Type'),
        ...assessment(required(fields, 'Registry Assessment'), selection),
      }
    }
    assert.equal(fields.Type, 'Related resource')
    return { ...result, ...(selection.prominent ? { prominent: true } : {}) }
  }
  function orderedBodies(selection) {
    const selected = new Map(
      selection.bodies.map((item) => [item.record, item])
    )
    assert.equal(
      selected.size,
      selection.bodies.length,
      'Duplicate body occurrence within an entity'
    )
    return source['Governing Bodies']
      .filter((row) => selected.has(row.id))
      .map((row) => body(selected.get(row.id), selection.entity))
  }
  const organizations = presentation.entities.map((selection) => {
    assert(!used.entities.has(selection.entity), 'Duplicate page entity')
    used.entities.add(selection.entity)
    const entity = get('All Entities', selection.entity)
    return {
      code: required(entity, 'entity'),
      name: required(entity, 'entity_long'),
      homepage: required(entity, 'entity_link'),
      ...selection.displayOverrides,
      grouping: selection.grouping,
      ...(selection.secretariatAdministered
        ? { secretariatAdministered: true }
        : {}),
      governingBodies: orderedBodies(selection),
      note: note(selection.note),
      mandateRegistry: selection.registries.map((item) =>
        resource(item, selection.entity, true)
      ),
      registryNote: note(selection.registryNote),
      resources: selection.resources.map((item) =>
        resource(item, selection.entity, false)
      ),
    }
  })
  assert.equal(
    used.entities.size,
    50,
    'Resources roster must contain exactly 50 entities'
  )
  assert.equal(
    tables['All Entities'].size,
    used.entities.size,
    'Snapshot contains unrelated entities'
  )
  assert.equal(
    used.resources.size,
    tables.Resources.size,
    'Unmapped resource: update the explicit page presentation'
  )
  // Five standalone organs are contact-only, not new Resources roster entries.
  for (const [id, fields] of tables['Governing Bodies']) {
    assert(
      used.bodies.has(id) || !fields.Entities?.length,
      `Unmapped entity-linked governing body ${id}`
    )
  }
  organizations.sort((a, b) =>
    a.code.localeCompare(b.code, 'en', { sensitivity: 'base' })
  )
  return { bodies: {}, organizations }
}

/** Resolve the old reference representation for a complete ordered model comparison. */
export function resolveSystem(model) {
  return {
    bodies: {},
    organizations: model.organizations.map((entity) => ({
      ...entity,
      governingBodies: entity.governingBodies.map((body) =>
        'ref' in body ? model.bodies[body.ref] : body
      ),
    })),
  }
}
