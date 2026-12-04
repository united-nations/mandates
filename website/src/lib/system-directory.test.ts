import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { openOrganizationUrl, resultsOrganizationUrl } from '#lib/sister-sites'
import {
  groupKeyFor,
  parseOrganField,
  parseOrganLine,
  registryHref,
  SYSTEM_GROUPS,
} from '#lib/system-directory'

const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'))

test('groups follow the Results Organizations page order', () => {
  assert.deepEqual(
    SYSTEM_GROUPS.map((group) => group.key),
    [
      'UN Secretariat',
      'Funds and Programmes',
      'Research and Training',
      'Specialized Agencies',
      'Related Organizations',
      'Other Entities',
    ]
  )
})

test('the UN System Chart grouping wins; commissions join the Secretariat', () => {
  assert.equal(
    groupKeyFor('Other Entities', 'other-ecosoc-body'),
    'Other Entities'
  )
  assert.equal(
    groupKeyFor('Regional Commissions', 'regional-commission'),
    'UN Secretariat'
  )
  assert.equal(groupKeyFor(null, 'specialized-agency'), 'Specialized Agencies')
  assert.throws(() => groupKeyFor(null, 'unknown'))
})

test('every organization of the registry has a group and a link entry', () => {
  const { organizations } = readJson('src/data/un-system-airtable.json')
  const links = readJson('src/data/system-links.json').organizations
  for (const org of organizations) {
    assert.ok(links[org.code], `${org.code} missing in system-links.json`)
    groupKeyFor(links[org.code].systemGrouping, org.grouping)
  }
})

test('sister-site organization links use the CEB code', () => {
  assert.equal(
    resultsOrganizationUrl('UN Women'),
    'https://results.un-two-zero.org/system/organizations/?org=UN%20Women'
  )
  assert.equal(
    openOrganizationUrl('UNDP', 2025),
    'https://open.un-two-zero.org/system/organizations/?year=2025#entity=UNDP'
  )
})

test('registry links open the Current explorer filtered by office', () => {
  assert.equal(
    registryHref('/secretariat?entity=ECA'),
    '/secretariat?view=current&entity=ECA'
  )
  assert.equal(registryHref('/secretariat'), '/secretariat')
  assert.equal(registryHref('https://example.org/'), null)
})

test('organ contact lines: labels, links, e-mails, plain text', () => {
  assert.deepEqual(
    parseOrganLine(
      '- General Assembly Secretariat: <https://www.un.org/en/ga/about/secretariat.shtml>'
    ),
    {
      label: 'General Assembly Secretariat',
      href: 'https://www.un.org/en/ga/about/secretariat.shtml',
      text: 'un.org/en/ga/about/secretariat.shtml',
    }
  )
  assert.deepEqual(
    parseOrganLine(
      '- Information Department: [information@icj-cij.org](mailto:information@icj-cij.org)'
    ),
    {
      label: 'Information Department',
      href: 'mailto:information@icj-cij.org',
      text: 'information@icj-cij.org',
    }
  )
  // Two URLs run together in the source: keep the first.
  assert.equal(
    parseOrganLine(
      '- [https://www.icj-cij.org](https://www.icj-cij.orghttps://www.icj-cij.org)'
    )?.href,
    'https://www.icj-cij.org'
  )
  assert.deepEqual(parseOrganField('The Council suspended its work.\n'), [
    { label: null, href: '', text: 'The Council suspended its work.' },
  ])
})
