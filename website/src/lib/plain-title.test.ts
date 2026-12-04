import assert from 'node:assert/strict'
import { test } from 'node:test'
import { plainTitle } from '#lib/plain-title'

test('uses the bracketed subject of Security Council records', () => {
  assert.equal(
    plainTitle('Security Council resolution 2820 (2026) [on extension of the mandate of the UN Mission in South Sudan (UNMISS) until 30 Apr. 2027]', 'S/RES/2820 (2026)'),
    'Extension of the mandate of the UN Mission in South Sudan (UNMISS) until 30 Apr. 2027'
  )
  assert.equal(
    plainTitle('Statement [made on behalf of the Security Council, at the 10221st meeting, 11 Sept. 2026, in connection with the Council\'s consideration of the item entitled "Threats to international peace and security caused by terrorist acts"]', 'S/PRST/2026/4'),
    'Statement on “Threats to international peace and security caused by terrorist acts”'
  )
  assert.equal(plainTitle('Disaster risk reduction', 'A/RES/79/205'), 'Disaster risk reduction')
  assert.equal(plainTitle(null, 'A/RES/1'), 'A/RES/1')
})
