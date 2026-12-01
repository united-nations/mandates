import assert from 'node:assert/strict'
import {
  isContactResource,
  isBodyPageResource,
  isExcludedResource,
  parseResourcePurposes,
  resourceTypeFor,
} from './system-resource-purposes.mjs'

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
  for (const row of source.Resources) {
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
      parseResourcePurposes(row.fields).every(
        (block) => block.status === 'Excluded'
      )
    )
      used.resources.add(row.id)
  }
  for (const row of source.Resources) {
    const placements = parseResourcePurposes(row.fields).filter((block) =>
      ['body-page', 'body-contact'].includes(block.category)
    )
    if (!placements.length) continue
    const bodyId = row.fields['Governing Bodies'][0]
    const fields = tables['Governing Bodies'].get(bodyId)
    assert(fields, 'Missing transferred governing-body destination')
    assert(
      (row.fields.Entities ?? []).every(
        (entity) =>
          fields.Entities?.includes(entity) &&
          presentation.entities
            .find((selection) => selection.entity === entity)
            ?.bodies.some((body) => body.record === bodyId)
      ),
      'Transferred body page has unsupported entity/body scope'
    )
    for (const placement of placements)
      assert(
        placement.category === 'body-page'
          ? bodyOfficialUrl(fields, placement.entity)
          : fields['Contact Pages'],
        'Missing canonical transferred endpoint'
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
    const text = required(get('Governing Bodies', selection.body), 'Notes')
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
  const scopedContacts = new Map()
  for (const row of source['Governing Bodies']) {
    const rules = presentation.contactScopes?.[row.id] ?? {}
    const parsed = (row.fields['Contact Details'] ?? '')
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const match = /^- (.+?) — \[([^\]]+)\]\(([^)]+)\) — Scope: (.+)$/.exec(
          line
        )
        assert(match, `Unrecognized Contact Details tuple on ${row.id}`)
        const [, label, , endpoint, scope] = match
        assert(
          /^(https?:\/\/|mailto:)/.test(endpoint),
          'Unsupported contact endpoint'
        )
        const rule = rules[endpoint]
        assert(rule, `Unreviewed contact scope on ${row.id}`)
        assert(
          ['entity', 'body'].includes(rule.placement),
          'Invalid contact placement'
        )
        assert(
          rule.entities.length &&
            rule.entities.every((code) =>
              presentation.entities.some((entity) => {
                const fields = tables['All Entities'].get(entity.entity)
                return (
                  (entity.displayOverrides?.code ?? fields?.entity) === code &&
                  row.fields.Entities?.includes(entity.entity)
                )
              })
            ),
          `Contact scope references an unlinked entity on ${row.id}`
        )
        return {
          endpoint,
          ...rule,
          contact: {
            label,
            ...(endpoint.startsWith('mailto:')
              ? { email: endpoint.slice(7) }
              : { url: endpoint }),
            scope,
          },
        }
      })
    assert.equal(
      parsed.length,
      Object.keys(rules).length,
      `Stale contact scope selector on ${row.id}`
    )
    scopedContacts.set(row.id, parsed)
  }
  const entityCode = (entity) => {
    const selection = presentation.entities.find(
      (item) => item.entity === entity
    )
    return (
      selection.displayOverrides?.code ?? get('All Entities', entity).entity
    )
  }
  const contactEndpoint = (contact) =>
    contact.email ? `mailto:${contact.email}` : contact.url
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
    const contacts = (selection.contacts ?? []).map((contact) =>
      Object.fromEntries(
        Object.entries(contact).map(([key, value]) => [
          key,
          contactValue(fields, value),
        ])
      )
    )
    for (const tuple of scopedContacts.get(selection.record)) {
      if (
        tuple.placement !== 'body' ||
        !tuple.entities.includes(entityCode(entity))
      )
        continue
      const previous = contacts.findIndex(
        (contact) => contactEndpoint(contact) === tuple.endpoint
      )
      if (previous >= 0) contacts[previous] = tuple.contact
      else contacts.push(tuple.contact)
    }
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
      ...(contacts.length ? { contacts } : {}),
      ...(role ? { role } : {}),
      ...(notes.length ? { note: notes.join('\n\n') } : {}),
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
      resourceType: resourceTypeFor(fields, entityCode(entity)),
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
      ...(() => {
        const contacts = [...scopedContacts.values()]
          .flat()
          .filter(
            (tuple) =>
              tuple.placement === 'entity' &&
              tuple.entities.includes(entityCode(selection.entity))
          )
          .map((tuple) => tuple.contact)
        for (const row of source.Resources) {
          if (
            !(row.fields.Entities ?? []).includes(selection.entity) ||
            !isContactResource(row.fields, entityCode(selection.entity))
          )
            continue
          used.resources.add(row.id)
          const scope = parseResourcePurposes(row.fields).find(
            (block) =>
              block.entity === entityCode(selection.entity) &&
              block.category === 'contact'
          ).note
          const contact = {
            label: required(row.fields, 'Name'),
            url: required(row.fields, 'URL'),
            scope,
          }
          assert(
            !contacts.some(
              (existing) => contactEndpoint(existing) === contact.url
            ),
            'Duplicate entity contact endpoint'
          )
          contacts.push(contact)
        }
        return contacts.length ? { contacts } : {}
      })(),
      note: note(selection.note),
      mandateRegistry: selection.registries
        .filter(
          (item) =>
            !isExcludedResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            ) &&
            !isBodyPageResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            )
        )
        .map((item) => resource(item, selection.entity, true)),
      registryNote: note(selection.registryNote),
      resources: selection.resources
        .filter(
          (item) =>
            !isContactResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            ) &&
            !isExcludedResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            ) &&
            !isBodyPageResource(
              get('Resources', item.record),
              entityCode(selection.entity)
            )
        )
        .map((item) => resource(item, selection.entity, false)),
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
