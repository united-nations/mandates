import assert from 'node:assert/strict'

// Canonical export keys are independent of editable Airtable column names.
// Select only current business fields; retired contacts, Type and scoring are never fetched.
export const FIELDS = {
  'All Entities': {
    entity: 'fldAaYGMU8DOyXjqw',
    entity_long: 'fldy475llQ52kpVKa',
    entity_link: 'fldoXlzJhFxwW6SGU',
  },
  'Governing Bodies': {
    Name: 'fldoVIiWf2XaTonMD',
    Entities: 'fldG9U1sbPWtanxJ3',
    'Official URL': 'fldDyuLToE21HotFa',
    'Notes by AI': 'fldJAYuRfReFzJzh4',
    'Governance Role': 'fldWI3525gcWhFfJc',
    'Entity pages': 'fld8r8WUCJzQ9qDqX',
  },
  Resources: {
    Name: 'fldZNGzpec6TJPl8c',
    URL: 'fldDwgen1TAnLGbCG',
    Entities: 'fldFJkone2kCVx0CA',
    Purposes: 'fldOtRqKy3g8mXwY3',
    'Review notes': 'fld8VFWlUCcoHAG9z',
    'Is displayed': 'fldbU0j232tw3LmEd',
    'Reviewed by': 'fldPHWfMbgg9IJu6W',
  },
  Contacts: {
    Name: 'fldOkLmTibSeZTqyf',
    Entities: 'fldQIlgNtKGbkmZhj',
    'Governing Bodies': 'fldiNEAuRTcAcj4Ru',
    Email: 'fldhtoIeqHxBKvbHm',
    URL: 'fldqGGWt6xlLs3hoa',
    Scope: 'fldRakM8HEzLmAn7q',
  },
}

export function normalizeFields(fields, selection) {
  const names = new Map(
    Object.entries(selection).map(([name, id]) => [id, name])
  )
  return Object.fromEntries(
    Object.entries(fields).map(([id, value]) => {
      assert(names.has(id), 'Unexpected field returned by Airtable')
      return [names.get(id), value]
    })
  )
}

// Keep exact tag names and order; never coerce, split or discard reviewer tags.
export function reviewedByNames(value) {
  if (value === undefined) return []
  assert(Array.isArray(value), 'Reviewed by must be a list of tag names')
  assert(
    value.every((name) => typeof name === 'string' && name.trim()),
    'Invalid Reviewed by tag name'
  )
  assert.equal(new Set(value).size, value.length, 'Duplicate Reviewed by tag')
  return value
}
