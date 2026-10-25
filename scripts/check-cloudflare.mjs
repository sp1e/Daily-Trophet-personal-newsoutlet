import assert from 'node:assert/strict';
import { syncEdition, handleRequest, editorialOrigin } from '../worker/cloudflare.js';
import initial from '../worker/initial.js';

const values = new Map();
const env = { BUCKET: {
  async get(key) { const value = values.get(key); return value ? { text: async () => value, json: async () => JSON.parse(value) } : null; },
  async put(key, value) { values.set(key, value); }
}};
const good = async () => Response.json(initial);
assert.equal((await syncEdition(env, good)).changed, true);
assert.equal((await syncEdition(env, good)).changed, false);
const before = values.get('briefing/current.json');
await assert.rejects(syncEdition(env, async () => Response.json({ stories: [] })));
await assert.rejects(syncEdition(env, async () => new Response('unavailable', { status: 503 })));
await assert.rejects(syncEdition(env, async () => new Response('x'.repeat(500001))));
assert.equal(values.get('briefing/current.json'), before);
const newer = { ...initial, updatedAt: new Date(Date.parse(initial.updatedAt) + 1000).toISOString() };
await syncEdition(env, async () => Response.json(newer));
assert.equal(values.get('briefing/previous.json'), before);
await assert.rejects(syncEdition(env, good));
const request = new Request('https://example.com/api/comparison-request', {
  method: 'POST', headers: { cookie: 'private=value', 'X-World-Brief-Write-Token': 'private' },
  body: JSON.stringify({ url: initial.stories[0].url, ignored: 'value' })
});
const accepted = await handleRequest(request, env, async (url, options) => {
  assert.equal(url, editorialOrigin + '/api/comparison-request');
  assert.deepEqual(options.headers, { 'content-type': 'application/json' });
  assert.deepEqual(JSON.parse(options.body), { url: initial.stories[0].url });
  return Response.json({ accepted: true }, { status: 202 });
});
assert.equal(accepted.status, 202);
const forbidden = await handleRequest(new Request('https://example.com/api/briefing', { method: 'PUT' }), env);
assert.equal(forbidden.status, 403);
const read = await handleRequest(new Request('https://example.com/api/briefing'), env);
assert.equal(read.status, 200);
assert.deepEqual(await read.json(), newer);
console.log('Cloudflare adapter checks passed: validated sync, backup, failure retention, request isolation, write protection, and readback.');
