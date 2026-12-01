import assert from 'node:assert/strict'
import {
  isExcludedResource,
  parseResourcePurposes,
  resourcePurposesFor,
} from './system-resource-purposes.mjs'

import { compileContacts } from './system-airtable-contacts.mjs'
import { isHiddenResource } from './system-airtable-resources.mjs'
export const TABLES = {
  'All Entities': 'tblUbh0OZdOiZyrZ3',
  'Governing Bodies': 'tbloknBksvAjU1sOr',
  Resources: 'tblctZs4YgIHCsD0I',
  Contacts: 'tblbyKhM631X10fij',
}
export const BASE = 'appJtP9H7xvsl3yAN'
export const BODY_VIEW = 'viw5DKoTQWqdl2on3'
export const CONTACT_VIEW = 'viw4TgNwGrAs6V7tl'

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
    ['Resources', ['resources']],
  ]) {
    for (const row of source[table]) {
      if (table === 'Resources' && isHiddenResource(row.fields)) continue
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
  for (const row of source.Resources) {
    isHiddenResource(row.fields) // Validate checkbox types even on excluded rows.
    const scoped = parseResourcePurposes(row.fields)
    const linkedCodes = (row.fields.Entities ?? []).map((id) => {
      const selection = presentation.entities.find(
        (entry) => entry.entity === id
      )
      assert(selection, `Resource linked outside the page roster: ${row.id}`)
      return (
        selection.displayOverrides?.code ??
        tables['All Entities'].get(id)?.entity
      )
    })
    assert.deepEqual(
      [...new Set(scoped.map((entry) => entry.entity))].sort(),
      [...linkedCodes].sort(),
      `Resource scope differs from linked entities: ${row.id}`
    )
  }
  function bodyOfficialUrl(fields, code) {
    const pages = new Map()
    for (const line of (fields['Entity pages'] ?? '')
      .split('\n')
      .filter(Boolean)) {
      const match = /^([^:]+): (https:\/\/\S+)$/.exec(line)
      assert(match, 'Invalid entity-specific body page')
      const [, scope, url] = match
      assert(!pages.has(scope), 'Duplicate entity-specific body page')
      assert(
        (fields.Entities ?? []).some((id) => {
          const selection = presentation.entities.find(
            (entry) => entry.entity === id
          )
          return (
            (selection?.displayOverrides?.code ??
              tables['All Entities'].get(id)?.entity) === scope
          )
        }),
        'Entity-specific page outside body scope'
      )
      pages.set(scope, url)
    }
    return pages.get(code) ?? fields['Official URL']
  }
  const used = { bodies: new Set(), resources: new Set(), entities: new Set() }
  // Explicit exclusions stay canonical and linked; they are intentionally not page links.
  for (const row of source.Resources) {
    if (
      isHiddenResource(row.fields) ||
      parseResourcePurposes(row.fields).every(
        (block) => block.status === 'Excluded'
      )
    )
      used.resources.add(row.id)
  }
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
    const text = required(
      get('Governing Bodies', selection.body),
      'Notes by AI'
    )
    const paragraphs = text.split('\n\n')
    const matches = selection.prefix
      ? paragraphs.filter((paragraph) => paragraph.startsWith(selection.prefix))
      : [text]
    assert.equal(
      matches.length,
      1,
      `Missing or ambiguous approved note: ${selection.body}`
    )
    let result = selection.preservePrefix
      ? matches[0]
      : matches[0].slice(selection.prefix.length)
    if (selection.before) {
      const end = result.indexOf(selection.before)
      assert(
        end > 0 && result.lastIndexOf(selection.before) === end,
        'Missing or ambiguous reviewed note boundary'
      )
      result = result.slice(0, end)
    }
    return result
  }
  const contacts = compileContacts(
    source.Contacts,
    tables['Governing Bodies'],
    new Map(
      presentation.entities.map((entity) => [
        entity.entity,
        new Set(entity.bodies.map((body) => body.record)),
      ])
    )
  )
  const entityCode = (entity) => {
    const selection = presentation.entities.find(
      (item) => item.entity === entity
    )
    return (
      selection.displayOverrides?.code ?? get('All Entities', entity).entity
    )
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
    const bodyContacts = contacts.forBody(entity, selection.record)
    const notes = (selection.notes ?? []).map((entry) =>
      note({ ...entry, body: selection.record, preservePrefix: true })
    )
    const role = (selection.roleLines ?? [])
      .map((index) => {
        const line = required(fields, 'Governance Role').split('\n')[index]
        assert(line, `Missing approved governance role on ${selection.record}`)
        return line
      })
      .join('\n')
    return {
      name,
      ...(bodyOfficialUrl(fields, entityCode(entity))
        ? { url: bodyOfficialUrl(fields, entityCode(entity)) }
        : {}),
      ...(selection.overview === undefined
        ? {}
        : { overview: selection.overview }),
      ...(bodyContacts.length ? { contacts: bodyContacts } : {}),
      ...(role ? { role } : {}),
      ...(notes.length ? { note: notes.join('\n\n') } : {}),
    }
  }

  function resource(selection, entity) {
    used.resources.add(selection.record)
    const fields = get('Resources', selection.record)
    assert(
      fields.Entities?.includes(entity),
      'Resource not linked to page entity'
    )
    return {
      name: selection.displayName ?? required(fields, 'Name'),
      url: required(fields, 'URL'),
      resourceType: resourcePurposesFor(fields, entityCode(entity)),
      ...(selection.prominent ? { prominent: true } : {}),
    }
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
      ...(contacts.forEntity(selection.entity).length
        ? { contacts: contacts.forEntity(selection.entity) }
        : {}),
      note: note(selection.note),
      resources: selection.resources
        .filter(
          (item) =>
            !isHiddenResource(get('Resources', item.record)) &&
            !isExcludedResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            )
        )
        .map((item) => resource(item, selection.entity)),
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
