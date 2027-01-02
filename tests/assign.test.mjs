import test from 'node:test';
import assert from 'node:assert/strict';
import { missing, MOST } from '../scripts/assign.mjs';

const user = (login, type = 'User') => ({ login, type });

test('everybody with a part in a pull request is assigned once, whoever opened it first', () => {
  assert.deepEqual(missing({ author: user('ana'), commits: [user('ana'), user('ben')], comments: [user('cleo'), user('Ben')], reviews: [user('dan'), user('cleo')] }), ['ana', 'ben', 'dan', 'cleo']);
  assert.deepEqual(missing({ author: user('ana'), comments: [user('ben')], assigned: ['ana'] }), ['ben']);
});

test('bots, accounts that are gone and people who were taken off are left out', () => {
  assert.deepEqual(missing({ author: user('ana'), commits: [null], comments: [user('coderabbitai[bot]', 'Bot'), user('ben')], off: ['ben'] }), ['ana']);
  assert.deepEqual(missing({ author: user('dependabot[bot]', 'Bot') }), []);
});

test('never more than GitHub takes', () => {
  const many = Array.from({ length: 14 }, (_, i) => user(`u${i}`));
  assert.equal(missing({ author: user('ana'), comments: many }).length, MOST);
  assert.deepEqual(missing({ author: user('ana'), comments: many, assigned: ['ana', ...many.slice(0, 8).map((u) => u.login)] }), ['u8']);
});
