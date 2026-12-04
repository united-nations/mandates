import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isElectionTitle } from '#lib/elections'

test('elections and appointments by title', () => {
  for (const t of [
    'Election of members of the Economic and Social Council',
    'Appointment of members of the Joint Inspection Unit',
    'Confirmation of the appointment of the Administrator of the United Nations Development Programme',
    'Elections, nominations, confirmations and appointments',
  ])
    assert.ok(isElectionTitle(t), t)
  for (const t of ['Electoral assistance', 'Strengthening of the coordination of emergency humanitarian assistance', null])
    assert.ok(!isElectionTitle(t), String(t))
})
