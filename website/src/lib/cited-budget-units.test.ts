import assert from 'node:assert/strict'
import { test } from 'node:test'
import officialStructure from './data/ppb-programme-structure-2027.json' with { type: 'json' }
import {
  CITED_BUDGET_UNITS,
  completeProgrammeRows,
  type OfficialProgrammeStructure,
} from '#lib/complete-programme-tree'
import { budgetLocationFilters } from '#lib/budget-location-links'
import { matchBudgetLocationExpenditures } from '#lib/budget-location-expenditure'
import { parseExpenditureDataset } from '#lib/entity-expenditure'
import type { EntityProgrammeRow } from '#lib/entities-programmes-tree'

const structure = officialStructure as OfficialProgrammeStructure
const section1 = JSON.stringify(['stream', 'ppb', 'part', 'I', 'section', '1'])
const dco = JSON.stringify([
  'stream',
  'ppb',
  'part',
  'I',
  'section',
  '1',
  'entity',
  'DCO',
])
const rcSystem = Object.keys(CITED_BUDGET_UNITS)[0]
const cited: EntityProgrammeRow = {
  id: dco,
  parentId: section1,
  depth: 3,
  kind: 'entity',
  label: 'DCO',
  detail: 'Development Coordination Office',
  count: 10,
  entityCode: 'DCO',
  hasChildren: false,
}

test('the resident coordinator system is one row with its cited mandates', () => {
  assert.ok(structure.rows.some((row) => row.id === rcSystem))
  const rows = completeProgrammeRows(
    [cited],
    structure,
    structure.budgetVersion
  )
  assert.equal(
    rows.some((row) => row.id === rcSystem),
    false,
    'no empty official row beside the cited one'
  )
  const row = rows.find((item) => item.id === dco)
  assert.ok(row)
  assert.equal(row.label, 'RCS')
  assert.equal(row.detail, 'Resident coordinator system')
  assert.equal(row.count, 10)
  // The mandate list still filters by the code the registry cites.
  assert.equal(
    budgetLocationFilters(row, structure.budgetVersion).entity,
    'DCO'
  )
})

test('without a cited row the official row stays', () => {
  const rows = completeProgrammeRows([], structure, structure.budgetVersion)
  assert.ok(rows.some((row) => row.id === rcSystem))
})

test('the merged row has the money of the resident coordinator system', () => {
  const ppb = parseExpenditureDataset(
    {
      meta: {
        year: 2025,
        measure: 'expenditure',
        currency: 'USD',
        fiscalYear: '2025',
        stream: 'ppb',
      },
      nodes: [
        {
          id: 'part-I',
          label: 'Part I',
          parentId: null,
          tier: 'part',
          kind: 'part',
          code: 'I',
          values: { regular_budget: 100 },
          amount: 100,
        },
        {
          id: 'section-1',
          label: 'Section 1',
          parentId: 'part-I',
          tier: 'section',
          kind: 'section',
          code: '1',
          values: { regular_budget: 100 },
          amount: 100,
        },
        {
          id: 'section-1~resident-coordinator-system',
          label: 'Resident coordinator system',
          parentId: 'section-1',
          tier: 'budget_unit',
          kind: 'entity',
          values: { regular_budget: 66842300 },
          amount: 66842300,
        },
      ],
    },
    'ppb'
  )
  const rows = completeProgrammeRows(
    [cited],
    structure,
    structure.budgetVersion
  )
  const money = matchBudgetLocationExpenditures(
    rows.filter((row) => row.id === dco),
    [ppb],
    new Map([['DCO', 'Development Coordination Office']])
  )[dco]
  assert.equal(money.status, 'matched')
  assert.equal(money.status === 'matched' && money.amount, 66842300)
})

test('a DCO citation chip shows the resident coordinator system', async () => {
  const { citedEntityDisplay } = await import('#lib/cited-entity-display')
  assert.deepEqual(
    citedEntityDisplay('DCO', 'Development Coordination Office'),
    {
      code: 'RCS',
      name: 'Resident coordinator system',
    }
  )
  assert.deepEqual(
    citedEntityDisplay('DESA', 'Department of Economic and Social Affairs'),
    {
      code: 'DESA',
      name: 'Department of Economic and Social Affairs',
    }
  )
})
