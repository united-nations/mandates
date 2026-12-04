import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findCitations } from '#lib/diff/citations'

const cited = (text: string, own: string) =>
  findCitations(text, own).map((c) => [text.slice(c.start, c.end), c.normalized])

describe('findCitations', () => {
  it('reads named resolutions with the body', () => {
    assert.deepEqual(
      cited('Reaffirming General Assembly resolution 70/1 of 27 September 2015, entitled', 'A/HRC/RES/59/7'),
      [['70/1', 'A/RES/70/1']]
    )
    assert.deepEqual(
      cited('Recalling further General Assembly resolutions 74/2 of 10 October 2019 and 78/4 of 5 October 2023', 'A/RES/79/1'),
      [['74/2', 'A/RES/74/2']]
    )
    assert.deepEqual(cited('Recalling Human Rights Council resolutions 50/13 and 53/14,', 'A/HRC/RES/59/7'), [
      ['50/13', 'A/HRC/RES/50/13'],
      ['53/14', 'A/HRC/RES/53/14'],
    ])
    assert.deepEqual(cited('Recalls its resolution 2723 (2024) and calls upon', 'S/RES/2771 (2025)'), [
      ['2723 (2024)', 'S/RES/2723(2024)'],
    ])
  })

  it('reads literal symbols without a trailing full stop', () => {
    assert.deepEqual(cited('A/HRC/52/56.', 'A/HRC/RES/59/7'), [['A/HRC/52/56', 'A/HRC/52/56']])
    assert.deepEqual(cited('the report of the Secretary-General (S/2025/6), and', 'S/RES/2771 (2025)'), [
      ['S/2025/6', 'S/2025/6'],
    ])
    assert.deepEqual(cited('see E/2023/74 and A/RES/78/120.', 'A/RES/79/1'), [
      ['E/2023/74', 'E/2023/74'],
      ['A/RES/78/120', 'A/RES/78/120'],
    ])
  })

  it('does not link the document to itself or guess a foreign body', () => {
    assert.deepEqual(cited('Decides to remain seized of resolution 59/7', 'A/HRC/RES/59/7'), [])
    assert.deepEqual(cited('Recalling its resolution 59/7', 'A/HRC/RES/59/7'), [])
    assert.deepEqual(cited('Assembly resolution 70/1', 'A/HRC/RES/59/7'), [])
  })
})
