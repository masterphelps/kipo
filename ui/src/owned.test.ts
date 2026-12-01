// The page only messages, closes and moves chats KiPo opened for the effort
// (kirodotdev/KiroCrew#44939). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effortSlotPrefix, NotKipoSession, ownsSlot } from './owned.ts'

test('the prefix matches the name the backend gives an effort\'s chats', () => {
  assert.equal(effortSlotPrefix('acme/widgets', 7), 'kipo-acme-widgets-7-')
  assert.equal(effortSlotPrefix('Acme/My.Repo', '12'), 'kipo-acme-my-repo-12-')
})

test('a chat KiPo opened for the effort is its own', () => {
  for (const slot of ['kipo-acme-widgets-7-conductor', 'kipo-acme-widgets-7-build-t4', 'kipo-acme-widgets-7-review-t20-r2']) {
    assert.ok(ownsSlot('acme/widgets', 7, slot), slot)
  }
})

test('any other chat is left alone', () => {
  for (const slot of ['main', 'my-private-chat', 'kipo-acme-widgets-8-build', 'kipo-acme-widgets-70-intake',
    'kipo-acme-gadgets-7-intake', 'kipo-acme-widgets-7-', 'xkipo-acme-widgets-7-intake', '', null, undefined, 7]) {
    assert.equal(ownsSlot('acme/widgets', 7, slot), false, String(slot))
  }
})

test('the refusal names the chat it left alone', () => {
  assert.match(new NotKipoSession('my-private-chat').message, /my-private-chat isn't a KiPo session/)
})
