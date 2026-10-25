import app, { valid } from './index.js';

// Sites retains the existing editorial research schedule during migration.
export const editorialOrigin = 'https://world-briefing-smen.chatgepetee.chatgpt.site';
const currentKey = 'briefing/current.json';

async function boundedText(response, limit) {
  if (!response.body) throw new Error('Empty response');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new Error('Payload too large');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(bytes);
}

export async function syncEdition(env, fetcher = fetch) {
  const response = await fetcher(editorialOrigin + '/api/briefing', {
    redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { accept: 'application/json' }
  });
  if (!response.ok) throw new Error('Editorial source returned ' + response.status);
  const data = JSON.parse(await boundedText(response, 500000));
  if (!valid(data)) throw new Error('Editorial payload failed validation');
  const next = JSON.stringify(data);
  const stored = await env.BUCKET.get(currentKey);
  const previous = stored ? await stored.text() : null;
  if (previous === next) return { changed: false };
  if (previous) {
    const prior = JSON.parse(previous);
    if (Date.parse(data.updatedAt) < Date.parse(prior.updatedAt)) {
      throw new Error('Editorial edition is older than the stored edition');
    }
    await env.BUCKET.put('briefing/previous.json', previous,
      { httpMetadata: { contentType: 'application/json' } });
  }
  await env.BUCKET.put(currentKey, next,
    { httpMetadata: { contentType: 'application/json' } });
  return { changed: true, updatedAt: data.updatedAt, count: data.stories.length };
}

export async function handleRequest(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  // Keep anonymous summary requests in the queue read by the editorial schedule.
  // Forward only the requested article URL, never visitor cookies or credentials.
  if (url.pathname === '/api/comparison-request' && request.method === 'POST') {
    let payload;
    try {
      payload = JSON.parse(await boundedText(request, 4096));
      if (typeof payload.url !== 'string' || payload.url.length > 2500) throw new Error();
    } catch {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    try {
      const result = await fetcher(editorialOrigin + '/api/comparison-request', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: payload.url })
      });
      return new Response(await boundedText(result, 4096), {
        status: result.status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
      });
    } catch {
      return Response.json({ error: 'Editorial request service unavailable' }, { status: 503 });
    }
  }
  // The editorial source owns writes while the five-minute replica is enabled.
  if (url.pathname === '/api/briefing' && request.method === 'PUT') {
    return Response.json({ error: 'Publish editions through the editorial source' }, { status: 403 });
  }
  return app.fetch(request, env);
}

export default {
  fetch(request, env) { return handleRequest(request, env); },
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(syncEdition(env).then(result => console.log('Edition sync', result)));
  }
};
