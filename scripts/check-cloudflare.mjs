import assert from 'node:assert/strict';
import { handleRequest } from '../worker/cloudflare.js';
import { refreshFeeds, isRefreshHour, stockholmSlot, excerpt } from '../worker/rss-updates.js';
import { feeds, parseFeed, allowedUrl, collectFeeds } from '../worker/editorial-feeds.js';
import initial from '../worker/initial.js';
const now=Date.parse('2026-10-25T11:00:00Z');
const data=new Map(); let revision=0, writes=0;
const env={BRIEFING_WRITE_TOKEN:'test-only-secret',BUCKET:{
  async get(key) { const row=data.get(key);return row?{etag:row.etag,text:async()=>row.value,json:async()=>JSON.parse(row.value)}:null; },
  async put(key,value,options={}) {
    const row=data.get(key);
    if(options.onlyIf?.etagMatches&&options.onlyIf.etagMatches!==row?.etag)return null;
    if(options.onlyIf?.etagDoesNotMatch==='*'&&row)return null;
    const etag=String(++revision);data.set(key,{value,etag});writes++;return {etag};
  }
}};
await env.BUCKET.put('briefing/current.json',JSON.stringify(initial));
const xml=(feed,i)=>'<rss><channel>'+Array.from({length:3},(_,j)=>'<item><title>Publisher &amp; story '+i+' '+j+'</title><link>https://'+feed.hosts[0]+'/news/story-'+i+'-'+j+'</link><pubDate>'+new Date(now-3600000).toUTCString()+'</pubDate>'+(j?'':'<media:thumbnail width="800" url="https://media.'+feed.imageHosts[0]+'/img/'+i+'.jpg"/>')+'<description><![CDATA[<p>This is a publisher excerpt with enough detail to explain the headline and its source without generating any new text.</p><script>bad()</script>]]></description></item>').join('')+'</channel></rss>';
const fetcher=async url=>{
  const i=feeds.findIndex(f=>f.url===url);assert.notEqual(i,-1,'Only configured feeds may be fetched');
  return new Response(xml(feeds[i],i));
};
const parsed=parseFeed(xml(feeds[0],0),feeds[0],now);
assert.equal(parsed.length,3);assert.match(parsed[0].title,/Publisher & story/);
assert.ok(!parsed[0].excerpt.includes('bad()'));
const encoded=xml(feeds[0],0).replaceAll('<![CDATA[','').replaceAll(']]>','')
  .replaceAll('<p>','&lt;p&gt;').replaceAll('</p>','&lt;/p&gt;')
  .replaceAll('<script>','&lt;script&gt;').replaceAll('</script>','&lt;/script&gt;');
const encodedItems=parseFeed(encoded,feeds[0],now);
assert.equal(encodedItems[0].excerpt,parsed[0].excerpt,'Encoded markup and CDATA must produce identical plain excerpts');
assert.ok(!encodedItems[0].excerpt.includes('<p>'));
assert.equal(allowedUrl('https://bbc.com.evil.test/x',feeds[0].hosts),false);
assert.equal(allowedUrl('https://user:pass@bbc.com/x',feeds[0].hosts),false);
assert.equal(allowedUrl('http://bbc.com/x',feeds[0].hosts),false);
assert.throws(()=>parseFeed('<!DOCTYPE x><rss/>',feeds[0],now));
assert.equal(parseFeed(xml(feeds[0],0),feeds[0],now+72*3600000).length,0);
const bbc=feeds.find(f=>f.source==='BBC News'),guardian=feeds.find(f=>f.source==='The Guardian');
const pictured=(feed,media)=>parseFeed('<rss><channel><item><title>Pictured story</title><link>https://'+feed.hosts[0]+'/news/pictured</link><pubDate>'+new Date(now-3600000).toUTCString()+'</pubDate><description>This is a publisher excerpt with enough detail to explain the headline and its source.</description>'+media+'</item></channel></rss>',feed,now)[0];
assert.equal(pictured(bbc,'<media:thumbnail width="240" height="135" url="https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/a.jpg"/>').image,'https://ichef.bbci.co.uk/ace/standard/800/cpsprodpb/a.jpg');
const widest=pictured(guardian,'<media:content width="140" url="https://i.guim.co.uk/img/a.jpg?width=140"><media:credit>Photograph: A</media:credit></media:content><media:content width="700" url="https://i.guim.co.uk/img/a.jpg?width=700"><media:credit>Photograph: B</media:credit></media:content>');
assert.equal(widest.image,'https://i.guim.co.uk/img/a.jpg?width=700');assert.equal(widest.imageCredit,'Photograph: B');
for(const bad of ['https://evil.test/a.jpg','http://i.guim.co.uk/a.jpg','https://guim.co.uk.evil.test/a.jpg','javascript:alert(1)'])
  assert.equal(pictured(guardian,'<media:content width="700" url="'+bad+'"/>').image,undefined,'Pictures load only over HTTPS from the feed’s own image hosts');
assert.equal(pictured(guardian,'<media:content medium="video" width="700" url="https://i.guim.co.uk/v.mp4"/>').image,undefined);
assert.equal(pictured(guardian,'').image,undefined);
assert.equal(excerpt('word '.repeat(100)).split(' ').length,40);
assert.equal(isRefreshHour(Date.parse('2026-07-01T05:00:00Z')),true);
assert.equal(isRefreshHour(Date.parse('2026-07-01T06:00:00Z')),false);
assert.equal(isRefreshHour(Date.parse('2026-12-01T06:00:00Z')),true);
assert.equal(isRefreshHour(Date.parse('2026-12-01T05:00:00Z')),false);
assert.equal(stockholmSlot(Date.parse('2026-10-25T06:00:00Z')).hour,7);
const status=await refreshFeeds(env,fetcher,now,true);
assert.equal(status.status,'success');assert.equal(status.aiCalls,0);
assert.equal((await env.BUCKET.get('briefing/previous.json')).etag!==undefined,true);
const edition=await (await env.BUCKET.get('briefing/current.json')).json();
assert.equal(edition.mode,'rss');assert.ok(edition.stories.every(s=>s.type==='Feed item'&&!s.sv));
assert.equal(new Set(edition.stories.map(s=>s.url)).size,edition.stories.length);
assert.ok(edition.stories.some(s=>s.image)&&edition.stories.every(s=>!s.image||feeds.some(f=>f.source===s.source&&allowedUrl(s.image,f.imageHosts))));
assert.equal((await refreshFeeds(env,()=>{throw Error('Duplicate fetch');},now,true)).skipped,true);
const current=data.get('briefing/current.json').value;
await assert.rejects(refreshFeeds(env,async()=>new Response('unavailable',{status:503}),now+3600000));
assert.equal(data.get('briefing/current.json').value,current);
const hostile=await collectFeeds(async()=>new Response(null,{status:302,headers:{location:'http://127.0.0.1/private'}}),now);
assert.equal(hostile.items.length,0);assert.equal(hostile.errors.length,feeds.length);
const url=edition.stories[0].url;
const savedFetch=globalThis.fetch;
globalThis.fetch=()=>{throw Error('Queue must not make network requests');};
try {
  const post=()=>handleRequest(new Request('https://example.com/api/comparison-request',{method:'POST',body:JSON.stringify({url})}),env);
  assert.equal((await post()).status,202);const count=writes;
  assert.equal((await post()).status,202);assert.equal(writes,count);
  const headers={'X-World-Brief-Write-Token':env.BRIEFING_WRITE_TOKEN};
  const queue=await handleRequest(new Request('https://example.com/api/comparison-requests',{headers}),env);
  assert.equal(queue.status,200);assert.equal((await queue.json()).requests[0].url,url);
  assert.equal((await handleRequest(new Request('https://example.com/api/comparison-requests'),env)).status,403);
  assert.equal((await handleRequest(new Request('https://example.com/api/editorial/refresh',{method:'POST'}),env)).status,403);
} finally {globalThis.fetch=savedFetch;}
console.log('RSS checks passed: feed isolation, sanitization, freshness, image hosts, DST schedule, backups, failure retention, idempotency, and local authenticated request queue.');
