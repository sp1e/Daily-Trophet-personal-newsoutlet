import assert from 'node:assert/strict';
import worker,{valid} from '../worker/index.js';
import initial from '../worker/initial.js';
import {categories,category,topicIds,feedWindowHours} from '../worker/view.js';
import {feeds,pageImageLimit} from '../worker/editorial-feeds.js';
import {emblem} from '../worker/emblems.js';

const added=['Cybersecurity','Space','Health','Climate','Sweden'];
assert.equal(categories.length,12);
assert(added.every(c=>categories.includes(c)));

// Every topic has its own ID, names in both languages, a drawing and at least one feed.
const ids=categories.map(c=>topicIds[c]);
assert(ids.every(Number.isInteger)&&new Set(ids).size===ids.length,'Topic IDs are unique integers');
assert(!ids.includes(5),'ID 5 stays retired');
assert.deepEqual(added.map(c=>topicIds[c]),[9,11,12,8,10]);
for(const c of categories){
  assert(category(c,'en')&&category(c,'sv'),`${c} has names in both languages`);
  assert(emblem(c).startsWith('<svg'),`${c} has an emblem`);
  assert(feeds.some(f=>f.category===c),`${c} has a feed`);
  assert.equal(feedWindowHours(c),c==='History & Archaeology'?168:48);
}
assert.equal(category('Cybersecurity','sv'),'Cybersäkerhet');
assert.equal(category('Health','sv'),'Hälsa och medicin');
assert.equal(category('Climate','sv'),'Klimat och miljö');

// One refresh: every feed plus the page-picture requests must stay below Workers Free's 50 subrequests,
// with room for redirects.
assert.equal(feeds.length,32);
assert(!feeds.some(f=>f.source==='BleepingComputer'),'BleepingComputer answers Cloudflare with 403');
assert(feeds.length+pageImageLimit<=46,`${feeds.length} feeds + ${pageImageLimit} pages leave too little room under 50 subrequests`);
assert(feeds.filter(f=>f.lang==='sv').every(f=>['SVT Nyheter','Computer Sweden'].includes(f.source)));
assert.deepEqual(feeds.filter(f=>f.category==='Sweden').map(f=>f.source),['SVT Nyheter']);

// The edition holds at most 200 stories.
const edition=n=>({...initial,stories:Array.from({length:n},(_,i)=>({...initial.stories[i%initial.stories.length],url:`https://example.com/${i}`}))});
assert(valid(edition(200)));
assert(!valid(edition(201)));
assert(valid({...edition(7),stories:edition(7).stories.map((s,i)=>i===0?{...s,category:'Space'}:s)}),'New topics pass validation');

// Topic pages for the new topics answer, show their emblem and name the topic in the navigation.
const bucket={async get(key){return key==='briefing/current.json'?{json:async()=>structuredClone(initial),text:async()=>JSON.stringify(initial)}:null}};
for(const c of added){
  const html=await (await worker.fetch(new Request(`https://nyheter.sp1e.se/?topic=${topicIds[c]}&lang=sv`),{BUCKET:bucket})).text();
  assert(html.includes(category(c,'sv')),`${c} page names the topic`);
  assert(html.includes(emblem(c).slice(0,60)),`${c} page shows its emblem`);
}

// MCP: the topic enum and list_topics carry all twelve topics.
const rpc=async body=>(await worker.fetch(new Request('https://nyheter.sp1e.se/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream','mcp-protocol-version':'2025-06-18'},body:JSON.stringify(body)}),{BUCKET:bucket})).json();
const list=await rpc({jsonrpc:'2.0',id:1,method:'tools/list'});
assert.deepEqual(list.result.tools.find(t=>t.name==='search_news').inputSchema.properties.topic.enum,categories);
const topics=JSON.parse((await rpc({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'list_topics',arguments:{}}})).result.content[0].text).topics;
assert.deepEqual(topics.map(t=>t.topic),categories);
assert.equal(topics.find(t=>t.topic==='Sweden').nameSv,'Sverige');
assert(topics.filter(t=>added.includes(t.topic)).every(t=>t.stories===0&&t.windowHours===48));

console.log('Topic checks passed');
