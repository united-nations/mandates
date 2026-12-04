import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  baseSection,
  createResultsMatcher,
  type ResultsSnapshot,
} from '#lib/results-programmes'

const snapshot: ResultsSnapshot = {
  edition: 2027,
  aliases: { unyo: ['UN Youth'], eo: ['Ethics Office', 'UNEO'] },
  entities: [
    {
      id: 'desa',
      code: 'DESA',
      name: 'Department of Economic and Social Affairs',
      names: [],
      mainPriority: null,
      sections: ['9'],
      subprogrammes: [
        {
          id: '9-sp-2',
          number: 2,
          name: 'Inclusive social development',
          sections: ['9'],
        },
      ],
    },
    {
      id: 'unyo',
      code: 'UNYO',
      name: 'United Nations Youth Office',
      names: [],
      mainPriority: null,
      sections: ['1'],
      subprogrammes: [],
    },
    {
      id: 'eo',
      code: 'EO',
      name: 'Ethics Office',
      names: [],
      mainPriority: null,
      sections: ['1'],
      subprogrammes: [],
    },
  ],
}

test('matches entity codes, aliases and long names exactly', () => {
  const match = createResultsMatcher(snapshot)
  assert.equal(match.entity('DESA')?.id, 'desa')
  assert.equal(match.entity('UN Youth')?.id, 'unyo')
  assert.equal(match.entity('Ethics Office')?.id, 'eo')
  assert.equal(
    match.entity('XYZ', 'Department of Economic and Social Affairs')?.id,
    'desa'
  )
  assert.equal(match.entity('XYZ'), undefined)
})

test('matches a subprogramme only on section, number and title', () => {
  const match = createResultsMatcher(snapshot)
  const desa = match.entity('DESA')!
  assert.equal(
    match.subprogramme(
      desa,
      '9',
      2,
      'Subprogramme 2. Inclusive social development'
    )?.id,
    '9-sp-2'
  )
  assert.equal(
    match.subprogramme(desa, '9', 2, 'Subprogramme 2. Something else'),
    undefined
  )
  assert.equal(
    match.subprogramme(
      desa,
      '10',
      2,
      'Subprogramme 2. Inclusive social development'
    ),
    undefined
  )
})

test('strips addenda from section numbers', () => {
  assert.equal(baseSection('3 (Add.3)'), '3')
  assert.equal(baseSection('29a'), '29A')
})
