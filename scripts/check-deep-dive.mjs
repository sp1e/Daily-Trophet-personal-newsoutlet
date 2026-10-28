import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';
import {checkDeepDive,deepDiveStore,limits} from '../worker/deep-dive.js';
import {deepDiveClient} from '../worker/deep-dive-view.js';
import {mineClient} from '../worker/mine.js';

// Reader deep dives: tickets, the MCP save tool, reading back with the reader key, expiry and the page.
const memory=new Map();
const stamps=new Map();let clock=0;
const bucket={async get(key){const v=memory.get(key);return v===undefined?null:{json:async()=>JSON.parse(v),text:async()=>v}},async put(key,value){memory.set(key,String(value));stamps.set(key,new Date(++clock))},async delete(key){memory.delete(key)},
  async list({prefix}){return {objects:[...memory.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key,uploaded:stamps.get(key)}))}}};
memory.set('briefing/current.json',JSON.stringify(initial));
const base='https://nyheter.sp1e.se',story=initial.stories[0],other=initial.stories[1];
const keyA='rk_'+'A'.repeat(43),keyB='rk_'+'B'.repeat(43),ticket='dt_'+'t'.repeat(22);
const call=(path,{method='GET',key,body,type='application/json',env={BUCKET:bucket}}={})=>worker.fetch(new Request(base+path,{method,headers:{...(key?{'x-reader-key':key}:{}),...(body?{'content-type':type}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
const register=(key,b)=>call('/api/deep-dive/ticket',{method:'POST',key,body:b});
const read=(key,url=story.url)=>call('/api/deep-dive?'+new URLSearchParams({url}),{key});
const entryOf=async key=>{const r=await read(key);assert.equal(r.status,200);return (await r.json()).entry;};
const save=async(args,env={BUCKET:bucket})=>{
  const r=await worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'save_deep_dive',arguments:args}})}),env);
  return (await r.json()).result;
};
const sources=[{url:'https://open.example.org/a',title:'Open report',publisher:'Example News'},{url:'https://second.example.org/b',title:'Second report',publisher:'Second Desk'}];
const good={ticket,url:story.url,title:'What happened',text:'First claim [1].\n\nSecond claim, not yet confirmed [2].',sources};

// Validation before anything is stored.
assert.ok(checkDeepDive(good,story.url).entry);
for(const [change,message] of [
  [{text:'No citations at all.'},/Cite the sources/],
  [{text:'Only one [1].'},/Not cited: \[2\]/],
  [{text:'Too far [1] [2] [3].'},/cites \[3\]/],
  [{sources:[]},/1 to 15/],
  [{sources:[{...sources[0],url:'http://open.example.org/a'}]},/https/],
  [{sources:[{...sources[0],url:'https://user:pw@open.example.org/a'}]},/https/],
  [{sources:[{...sources[0],url:'javascript:alert(1)'}]},/https/],
  [{text:'Only the original [1].',sources:[{...sources[0],url:story.url}]},/other than the original/],
  [{sources:[sources[0],sources[0]],text:'[1] [2]'},/only once/],
  [{title:'Two\nlines'},/one line/],
  [{text:'x'.repeat(limits.text+1)},/plain text/],
  [{sources:[{url:sources[0].url,title:'T'}]},/publisher/]
]){const r=checkDeepDive({...good,...change},story.url);assert.match(r.error||'',message,JSON.stringify(change));}
const cleaned=checkDeepDive({...good,title:'Hidden​‮title',text:'Text\u0007 [1] [2]\r\nnext'},story.url).entry;
assert.equal(cleaned.title,'Hiddentitle');assert.equal(cleaned.text,'Text [1] [2]\nnext');

// The reader key is required, in a header, and well formed.
assert.equal((await read(undefined)).status,401);
assert.equal((await read('rk_short')).status,401);
assert.equal((await call('/api/deep-dive/ticket',{key:keyA})).status,405);
assert.equal((await call('/api/deep-dive',{method:'PUT',key:keyA})).status,405);
assert.equal((await register(keyA,{ticket,url:'https://not.in/edition',lang:'sv'})).status,404);
assert.equal((await register(keyA,{ticket:'dt_short',url:story.url,lang:'sv'})).status,400);
assert.equal((await register(keyA,{ticket,url:story.url,lang:'de'})).status,400);
assert.equal((await call('/api/deep-dive/ticket',{method:'POST',key:keyA,body:{ticket,url:story.url,lang:'sv'},type:'text/plain'})).status,415);
assert.equal((await register(keyA,{ticket,url:story.url,lang:'sv'})).status,201);
assert.equal((await register(keyA,{ticket,url:story.url,lang:'sv'})).status,201,'The same reader may register its ticket again');
const limited=await call('/api/deep-dive/ticket',{method:'POST',key:keyA,body:{ticket,url:story.url,lang:'sv'},env:{BUCKET:bucket,DEEP_DIVE_LIMITER:{async limit(){return {success:false}}}}});
assert.equal(limited.status,429);

// A ticket belongs to one reader and one story.
assert.equal((await register(keyB,{ticket,url:story.url,lang:'en'})).status,409);
let result=await save({...good,ticket:'dt_'+'u'.repeat(22)});
assert(result.isError);assert.match(result.content[0].text,/Unknown or already used ticket/);
result=await save({...good,url:other.url});
assert(result.isError);assert.match(result.content[0].text,/another story/);
result=await save({...good,sources:[]});
assert(result.isError);assert.match(result.content[0].text,/sources/);
assert.equal(await entryOf(keyA),null,'Nothing is stored before a valid save');

// A valid save is readable with the reader key only, and nothing stored holds the key or the ticket in clear.
result=await save(good);
assert(!result.isError,result.content[0].text);
const saved=JSON.parse(result.content[0].text);
assert.equal(saved.saved,true);assert.equal(saved.language,'sv');assert(saved.readerUrl.endsWith('#deep-dive'));
assert.equal((await read(keyA)).headers.get('cache-control'),'no-store');
const entry=await entryOf(keyA);
assert.equal(entry.title,'What happened');assert.equal(entry.lang,'sv');assert.equal(entry.sources.length,2);
assert.equal(await entryOf(keyB),null,'Another reader cannot read it');
for(const [k,v] of memory){assert(!k.includes(keyA)&&!v.includes(keyA)&&!k.includes(ticket),'Keys and tickets are stored as hashes');}
result=await save({...good,title:'Replaced'});
assert(result.isError);assert.match(result.content[0].text,/already used/,'A ticket works once');
assert.equal((await entryOf(keyA)).title,'What happened');
assert(![...memory.keys()].some(k=>k.startsWith('deepdives/tickets/')),'A used ticket is deleted');

// Source addresses are stored normalized, and the original with a fragment is still the original.
const normalized=checkDeepDive({...good,text:'[1] [2]',sources:[{...sources[0],url:' https://OPEN.example.org/a '},sources[1]]},story.url).entry;
assert.equal(normalized.sources[0].url,'https://open.example.org/a');
assert.match(checkDeepDive({...good,text:'[1]',sources:[{...sources[0],url:story.url+'#top'}]},story.url).error,/other than the original/);

// Without storage the tool says so instead of failing.
result=await save(good,{});
assert(result.isError);assert.match(result.content[0].text,/not available/);

// Tickets last 2 hours and deep dives 7 days.
const ticket2='dt_'+'v'.repeat(22),ticket3='dt_'+'w'.repeat(22);
assert.equal((await register(keyA,{ticket:ticket2,url:story.url,lang:'sv'})).status,201);
const later=deepDiveStore(bucket,()=>Date.now()+3*3600000);
assert.match((await later.save(ticket2,story.url,checkDeepDive(good,story.url).entry)).error,/expired/);
assert.equal(await deepDiveStore(bucket,()=>Date.now()+8*86400000).read(keyA,story.url),null);
assert(![...memory.keys()].some(k=>k.startsWith('deepdives/readers/')),'An expired deep dive is deleted when it is read');

// The reader can delete it.
assert.equal((await register(keyA,{ticket:ticket3,url:story.url,lang:'sv'})).status,201);
assert.equal(JSON.parse((await save({...good,ticket:ticket3})).content[0].text).saved,true);
assert.equal((await call('/api/deep-dive?'+new URLSearchParams({url:story.url}),{method:'DELETE',key:keyA})).status,200);
assert.equal(await entryOf(keyA),null);

// The reader's list: own deep dives only, newest first, without their text, and named after the story.
const list=async key=>{const r=await call('/api/deep-dive/list',{key});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');return (await r.json()).entries;};
assert.equal((await call('/api/deep-dive/list')).status,401);
assert.equal((await call('/api/deep-dive/list',{method:'DELETE',key:keyA})).status,405);
assert.deepEqual(await list(keyA),[]);
const ticket4='dt_'+'x'.repeat(22),ticket5='dt_'+'y'.repeat(22);
assert.equal((await register(keyA,{ticket:ticket4,url:story.url,lang:'sv'})).status,201);
assert.equal(JSON.parse((await save({...good,ticket:ticket4})).content[0].text).saved,true);
assert.equal((await register(keyA,{ticket:ticket5,url:other.url,lang:'en'})).status,201);
assert.equal(JSON.parse((await save({...good,ticket:ticket5,url:other.url,title:'Second dive'})).content[0].text).saved,true);
const mine=await list(keyA);
assert.deepEqual(mine.map(e=>e.title),['Second dive','What happened'],'Newest first');
assert.deepEqual(mine[1].story,{title:story.title,source:story.source});
assert.equal(mine[0].lang,'en');assert.equal(mine[0].inEdition,true);
assert(mine.every(e=>e.text===undefined&&e.sources===undefined),'The list leaves out the text');
assert.deepEqual(await list(keyB),[],'Another reader sees none of them');
assert.deepEqual(await deepDiveStore(bucket,()=>Date.now()+8*86400000).list(keyA),[],'Expired deep dives are left out');

// The story page carries the section and renders Claude's text as text.
for(const lang of ['sv','en']){
  const html=await (await worker.fetch(new Request(base+'/article?'+new URLSearchParams({url:story.url,lang})),{BUCKET:bucket})).text();
  assert(html.includes('id="deep-dive"')&&html.includes('id="deep-dive-state"'));
  const state=JSON.parse(html.match(/<script type="application\/json" id="deep-dive-state">([\s\S]*?)<\/script>/)[1]);
  assert.equal(state.url,story.url);assert.equal(state.task.length,2);assert(state.task[0].includes('save_deep_dive')&&state.task[0].endsWith('ticket: '));assert(state.task[1].startsWith(', url: '));
  const connect=await (await worker.fetch(new Request(base+'/connect?lang='+lang),{BUCKET:bucket})).text();
  assert(connect.includes('codex mcp add daily-trophet --url '+base+'/mcp'),'The connect page shows the Codex command');
  assert(html.includes('href="/mine?lang='+lang+'"'),'The story page links to the list');
  const minePage=await worker.fetch(new Request(base+'/mine?lang='+lang),{BUCKET:bucket});
  assert.equal(minePage.status,200);assert.equal(minePage.headers.get('cache-control'),'no-store');
  const mineHtml=await minePage.text();
  assert(mineHtml.includes('id="mine-list"')&&mineHtml.includes('id="mine-state"')&&mineHtml.includes('noindex'));
}
assert(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(mineClient),'The list never parses stored text as HTML');
assert(!/[?&](key|reader|ticket)=/.test(mineClient),'The reader key never goes in a url');
assert(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(deepDiveClient),'The client never parses stored text as HTML');
assert(!/[?&](key|reader|ticket)=/.test(deepDiveClient),'The reader key never goes in a url');
console.log('Deep dive checks passed');
