import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';
import {topicIds} from '../worker/view.js';
import {recordEdition,readArchive,searchArchive,stockholmDay,dayLimit} from '../worker/archive.js';

// The archive index: one file per Stockholm day, read back by /week and the search_archive tool.
const store=()=>{const memory=new Map();let puts=0;return {memory,puts:()=>puts,bucket:{async get(key){const v=memory.get(key);return v===undefined?null:{json:async()=>JSON.parse(v),text:async()=>v}},async put(key,value){puts++;memory.set(key,String(value))}}};};
const base='https://nyheter.sp1e.se',now=Date.parse('2026-10-28T11:00:00Z');
const at=(updatedAt,stories)=>({...initial,updatedAt,stories});
const s=(url,title,extra={})=>({url,title,source:'Example News',category:'AI',summary:'An excerpt the archive must not keep.',...extra});

// Stockholm days follow summer and winter time (CEST ends 2026-10-25 01:00 UTC).
assert.equal(stockholmDay(Date.parse('2026-10-24T22:30:00Z')),'2026-10-25');
assert.equal(stockholmDay(Date.parse('2026-10-25T22:30:00Z')),'2026-10-25');
assert.equal(stockholmDay(Date.parse('2026-10-25T23:30:00Z')),'2026-10-26');

// An edition adds only its new stories; a story already listed that day keeps its entry, and an unchanged edition writes nothing.
const {memory,bucket,puts}=store();
const morning=at('2026-10-28T06:00:00.000Z',[s('https://a.test/1','Drones over the Baltic',{firstSeen:'2026-10-28T06:00:00.000Z'}),s('https://a.test/2','Chip export rules',{category:'Technology',firstSeen:'2026-10-27T19:00:00.000Z'})]);
assert.deepEqual(await recordEdition(bucket,morning),{day:'2026-10-28',stories:2,added:2});
const noon=at('2026-10-28T11:00:00.000Z',[morning.stories[0],s('https://a.test/3','Baltic grid cable cut',{source:'Second Desk',category:'Geopolitics'})]);
assert.deepEqual(await recordEdition(bucket,noon),{day:'2026-10-28',stories:3,added:1});
const before=puts();
assert.deepEqual(await recordEdition(bucket,noon),{day:'2026-10-28',stories:3,added:0});
assert.equal(puts(),before,'An unchanged edition writes nothing');
const today=JSON.parse(memory.get('briefing/archive/2026-10-28.json'));
assert.equal(today.stories[2].firstSeen,'2026-10-28T11:00:00.000Z','A story without firstSeen counts from its edition');
assert(today.stories.every(r=>Object.keys(r).sort().join()==='category,firstSeen,source,title,url'),'The index keeps no excerpts or pictures');

// The week: newest first, each story once from its first appearance, malformed rows skipped.
await recordEdition(bucket,at('2026-10-27T19:00:00.000Z',[morning.stories[1]]));
memory.set('briefing/archive/2026-10-26.json',JSON.stringify({day:'2026-10-26',stories:[{title:1},null,{title:'x',source:'y',url:'https://c.test/',category:'AI',firstSeen:'not a date'}]}));
const week=await readArchive(bucket,7,now);
assert.deepEqual(week.map(r=>r.url),['https://a.test/3','https://a.test/1','https://a.test/2']);
assert.equal((await readArchive(bucket,1,Date.parse('2026-10-27T20:00:00Z'))).length,1,'Days are counted in Stockholm time');
const many=at('2026-10-29T06:00:00.000Z',Array.from({length:dayLimit+5},(_,i)=>s('https://b.test/'+i,'Story '+i)));
assert.equal((await recordEdition(bucket,many)).stories,dayLimit,'A day file is capped');

// Search: every word starts a word in the headline or the publisher name.
assert.deepEqual(searchArchive(week,'baltic').map(r=>r.url),['https://a.test/3','https://a.test/1']);
assert.deepEqual(searchArchive(week,'second desk').map(r=>r.url),['https://a.test/3'],'Publisher names match');
assert.deepEqual(searchArchive(week,'balt','AI').map(r=>r.url),['https://a.test/1']);
assert.deepEqual(searchArchive(week,'altic'),[],'A word must match from its start');
assert.equal(searchArchive(week,'').length,3);

// Both ways an edition is stored add it to the archive: the RSS refresh (check-cloudflare.mjs) and PUT /api/briefing.
const put=store(),edition=at(new Date().toISOString(),initial.stories);
const stored=await worker.fetch(new Request(base+'/api/briefing',{method:'PUT',headers:{'content-type':'application/json','x-world-brief-write-token':'local-test-value'},body:JSON.stringify(edition)}),{BUCKET:put.bucket,BRIEFING_WRITE_TOKEN:'local-test-value'});
assert.equal(stored.status,200);
assert.equal(JSON.parse(put.memory.get('briefing/archive/'+stockholmDay(Date.now())+'.json')).stories.length,initial.stories.length);

// /week, against the real clock: links, escaping, search and topic filter.
const live=store(),nowIso=new Date().toISOString(),inside=initial.stories[0];
await recordEdition(live.bucket,{...initial,updatedAt:nowIso,stories:[inside,s('https://gone.test/x','Gone <b>story</b>',{source:'Old & Co',category:'Science'}),s('javascript:alert(1)','Bad link',{source:'X',category:'Art'})]});
live.memory.set('briefing/current.json',JSON.stringify(initial));
const page=async(query,env={BUCKET:live.bucket})=>{const r=await worker.fetch(new Request(base+'/week'+query),env);return {r,html:await r.text()};};
let {r,html}=await page('?lang=sv');
assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
assert(html.includes('href="'+('/article?'+new URLSearchParams({url:inside.url,lang:'sv'})).replace(/&/g,'&amp;')+'"'),'A story still in the edition links to its story page');
assert(html.includes('href="https://gone.test/x" rel="noopener noreferrer"'),'A story that has left links to the original article');
assert(html.includes('Gone &lt;b&gt;story&lt;/b&gt;')&&!html.includes('<b>story'),'Headlines are escaped');
assert(!html.includes('href="javascript:'),'Only https links');
assert(html.includes(`2 artiklar från ${new Set([inside.source,'Old & Co']).size} medier`)&&!html.includes('Bad link'),'A row with a link that is not https is dropped');
({html}=await page('?lang=en&q=gone'));
assert(html.includes('1 match for “gone”')&&!html.includes('Bad link'));
({html}=await page('?lang=en&q=%3Cscript%3E'));
assert(!html.includes('<script>alert')&&html.includes('&lt;script&gt;'),'The query is escaped');
({html}=await page('?lang=en&topic='+topicIds.Science));
assert(html.includes('Gone &lt;b&gt;')&&!html.includes('Bad link')&&html.includes(`<option value="${topicIds.Science}" selected>`));
({html}=await page('?lang=en&topic=99'));
assert(html.includes(`2 stories from ${new Set([inside.source,'Old & Co']).size} publishers`),'An unknown topic shows every topic');
({html}=await page('?lang=en',{}));
assert(html.includes('The archive is empty so far'));
({r,html}=await page('?lang=en',{BUCKET:{async get(key){if(key.startsWith('briefing/archive/'))throw Error('R2 down');return null;}}}));
assert.equal(r.status,200);assert(html.includes('cannot be read right now'));
assert.equal((await worker.fetch(new Request(base+'/week',{method:'POST'}),{BUCKET:live.bucket})).status,405);
assert((await (await worker.fetch(new Request(base+'/?lang=sv'),{BUCKET:live.bucket})).text()).includes('href="/week?lang=sv"'),'The front page links to the week');
{
  // /week reads the archive at most once a minute per bucket, and an edition stored through PUT shows at once.
  const w=store();let reads=0;
  const counting={...w.bucket,async get(key){if(key.startsWith('briefing/archive/'))reads++;return w.bucket.get(key);}};
  w.memory.set('briefing/current.json',JSON.stringify(initial));
  const weekOf=async()=>(await worker.fetch(new Request(base+'/week?lang=en'),{BUCKET:counting})).text();
  await weekOf();await weekOf();
  assert(reads>0&&reads<=7,`Two week pages read the archive once, got ${reads} reads`);
  const fresh={...initial.stories[0],url:'https://fresh.test/1',title:'Fresh headline for the week'};
  const putFresh=await worker.fetch(new Request(base+'/api/briefing',{method:'PUT',headers:{'content-type':'application/json','x-world-brief-write-token':'local-test-value'},body:JSON.stringify(at(new Date().toISOString(),[...initial.stories,fresh]))}),{BUCKET:counting,BRIEFING_WRITE_TOKEN:'local-test-value'});
  assert.equal(putFresh.status,200);
  assert((await weekOf()).includes('Fresh headline for the week'),'An edition stored through PUT shows on the week page at once');
}

// The MCP tool reads the same rows and says whether a story is still in the edition.
const tool=async(args,env={BUCKET:live.bucket})=>(await (await worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'search_archive',arguments:args}})}),env)).json()).result;
let result=await tool({query:'gone'});
assert(!result.isError,result.content[0].text);
const found=JSON.parse(result.content[0].text);
assert.equal(found.matches,1);assert.equal(found.days,7);
assert.deepEqual(found.stories[0],{title:'Gone <b>story</b>',source:'Old & Co',topic:'Science',url:'https://gone.test/x',firstSeen:nowIso,inEdition:false});
assert.equal(JSON.parse((await tool({query:inside.title.split(' ')[0]})).content[0].text).stories.find(x=>x.url===inside.url)?.inEdition,true);
for(const [args,message] of [[{},/query/],[{query:'x',days:8},/1 to 7/],[{query:'x',limit:0},/1 to 50/],[{query:'x',topic:'Sport'},/Unknown topic/]]){
  result=await tool(args);assert(result.isError,JSON.stringify(args));assert.match(result.content[0].text,message);
}
result=await tool({query:'x'},{});
assert(result.isError);assert.match(result.content[0].text,/not available/);
result=await tool({query:'x'},{BUCKET:{async get(key){if(key.startsWith('briefing/archive/'))throw Error('R2 down');return null;}}});
assert(result.isError);assert.match(result.content[0].text,/archive is unavailable/);
{
  const {memory:m2,bucket:b2}=store();
  m2.set('briefing/archive/2026-10-28.json',JSON.stringify({day:'2026-10-28',stories:[
    {title:'Kept',source:'Example News',url:'https://ok.test/1',category:'AI',firstSeen:'2026-10-28T06:00:00.000Z'},
    {title:'Plain http',source:'Example News',url:'http://bad.test/1',category:'AI',firstSeen:'2026-10-28T06:00:00.000Z'},
    {title:'Script url',source:'Example News',url:'javascript:alert(1)',category:'AI',firstSeen:'2026-10-28T06:00:00.000Z'},
    {title:'Unknown topic',source:'Example News',url:'https://ok.test/2',category:'Gossip',firstSeen:'2026-10-28T06:00:00.000Z'}]}));
  m2.set('briefing/archive/2026-10-27.json','{not json');
  assert.deepEqual((await readArchive(b2,7,now)).map(r=>r.url),['https://ok.test/1'],'A corrupt day is skipped and bad rows are dropped');
}
console.log('Archive checks passed');
