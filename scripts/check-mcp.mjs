import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';
import {categories} from '../worker/view.js';
import {tools,clientKey} from '../worker/mcp.js';
import {readFileSync} from 'node:fs';

// The MCP endpoint only reads: any write to storage fails this check.
let writes=0;
const bucket={async get(key){return key==='briefing/current.json'?{json:async()=>structuredClone(initial),text:async()=>JSON.stringify(initial)}:null},async put(){writes++}};
const base='https://nyheter.sp1e.se';
const post=(body,headers={},env={BUCKET:bucket})=>worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream',...headers},body:typeof body==='string'?body:JSON.stringify(body)}),env);
const rpc=async(body,headers)=>{const r=await post(body,headers);return {status:r.status,body:r.status===202?null:await r.json()};};
const modern=(method,params={},extra={})=>rpc({jsonrpc:'2.0',id:7,method,params:{...params,_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientInfo':{name:'check',version:'1'},'io.modelcontextprotocol/clientCapabilities':{}}}},{'mcp-protocol-version':'2026-07-28','mcp-method':method,...(params.name?{'mcp-name':params.name}:{}),...extra});
const parsed=result=>JSON.parse(result.content[0].text);

// Legacy clients: initialize, the initialized notification, then ordinary requests.
let r=await rpc({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'check',version:'1'}}});
assert.equal(r.status,200);assert.equal(r.body.result.protocolVersion,'2025-06-18');assert.deepEqual(r.body.result.capabilities,{tools:{listChanged:false},prompts:{listChanged:false}});
assert.equal(r.body.result.serverInfo.name,'daily-trophet');assert(r.body.result.instructions.includes('read-only')&&r.body.result.instructions.includes('third-party content'));
assert.equal((await rpc({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2023-01-01'}})).body.result.protocolVersion,'2025-11-25','Unknown legacy versions get the newest legacy version');
assert.equal((await post({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
r=await rpc({jsonrpc:'2.0',id:2,method:'tools/list'},{'mcp-protocol-version':'2025-06-18'});
assert.deepEqual(r.body.result.tools.map(t=>t.name),['get_briefing','search_news','get_story','list_topics','search_archive','save_deep_dive']);
assert(r.body.result.tools.every(t=>t.inputSchema.type==='object'));
// Only save_deep_dive writes, and only a reader's own deep dive (scripts/check-deep-dive.mjs).
assert(r.body.result.tools.filter(t=>t.name!=='save_deep_dive').every(t=>t.annotations.readOnlyHint===true));
assert.deepEqual(r.body.result.tools.at(-1).annotations,{readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false});
assert.deepEqual((await rpc({jsonrpc:'2.0',id:3,method:'ping'})).body.result,{});

const call=async(name,args)=>(await rpc({jsonrpc:'2.0',id:4,method:'tools/call',params:{name,arguments:args}},{'mcp-protocol-version':'2025-11-25'})).body;
let brief=parsed((await call('get_briefing',{})).result);
assert.equal(brief.stories.length,20);assert.equal(brief.edition,initial.edition);
const filled=categories.filter(c=>initial.stories.some(s=>s.category===c));
assert.deepEqual(brief.stories.slice(0,filled.length).map(s=>s.topic),filled,'Without a topic the stories alternate between topics that have stories');
assert(brief.stories.every(s=>s.url.startsWith('https://')&&s.readerUrl.startsWith(base+'/article?url=')));
brief=parsed((await call('get_briefing',{topic:'Teknik',limit:5})).result);
assert.equal(brief.topic,'Technology');assert.equal(brief.stories.length,5);assert(brief.stories.every(s=>s.topic==='Technology'));
const bad=(await call('get_briefing',{topic:'Sport'})).result;
assert.equal(bad.isError,true);assert.match(bad.content[0].text,/Unknown topic/);
assert.equal((await call('get_briefing',{limit:0})).result.isError,true);
const first=initial.stories[0];
const word=first.title.split(/\s+/).find(w=>w.length>4);
const found=parsed((await call('search_news',{query:word.toUpperCase()})).result);
assert(found.matches>0&&found.stories.some(s=>s.url===first.url),'Search ignores case');
assert.equal((await call('search_news',{query:''})).result.isError,true);
const aiHits=parsed((await call('search_news',{query:'AI'})).result).stories;
assert(aiHits.length>0&&aiHits.every(s=>/(^|[^\p{L}\p{N}])ai/iu.test([s.title,s.summary,s.titleSv,s.summarySv,s.topic,s.topicSv,s.source].join(' '))),'"AI" matches whole words, not "said"');
assert.equal(parsed((await call('search_news',{query:'zzqx-not-a-word'})).result).matches,0);
assert.equal((await call('search_news',{query:'—'})).result.isError,true);
const covered=initial.stories.find(s=>s.coverage?.sources?.length)||first;
const detail=parsed((await call('get_story',{url:covered.url})).result);
assert.equal(detail.url,covered.url);assert.equal(detail.publisherProfile.provider,'AllSides');assert(Array.isArray(detail.otherReports));
const gone=(await call('get_story',{url:'https://example.com/not-in-edition'})).result;
assert.equal(gone.isError,true);assert.match(gone.content[0].text,/not in the current edition/);
const topics=parsed((await call('list_topics',{})).result);
assert.deepEqual(topics.topics.map(t=>t.topic),categories);assert(topics.publishers.length>1);
assert.equal((await call('toString',{})).error.code,-32602,'Object prototype names are not tools');
assert.equal((await call('delete_everything',{})).error.code,-32602);

// Modern clients: per-request _meta, mirrored headers and server/discover.
r=await modern('server/discover');
assert.equal(r.status,200);assert.equal(r.body.result.resultType,'complete');assert(r.body.result.supportedVersions.includes('2026-07-28'));
assert.equal(r.body.result._meta['io.modelcontextprotocol/serverInfo'].name,'daily-trophet');
r=await modern('tools/list');
assert.equal(r.body.result.resultType,'complete');assert.equal(r.body.result.cacheScope,'public');assert(r.body.result.ttlMs>0);assert.equal(r.body.result.tools.length,tools.length);
r=await modern('tools/call',{name:'list_topics',arguments:{}});
assert.equal(r.status,200);assert.equal(r.body.result.resultType,'complete');assert.equal(parsed(r.body.result).topics.length,categories.length);
r=await modern('tools/call',{name:'get_briefing',arguments:{}},{'mcp-name':'=?base64?'+btoa('get_briefing')+'?='});
assert.equal(r.status,200,'A Base64 Mcp-Name header is decoded');
r=await modern('tools/call',{name:'list_topics',arguments:{}},{'mcp-name':'get_briefing'});
assert.equal(r.status,400);assert.equal(r.body.error.code,-32020);
r=await rpc({jsonrpc:'2.0',id:9,method:'tools/list',params:{_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28'}}},{'mcp-protocol-version':'2026-07-28'});
assert.equal(r.status,400);assert.equal(r.body.error.code,-32020,'A missing Mcp-Method header is rejected');
r=await rpc({jsonrpc:'2.0',id:9,method:'tools/list',params:{_meta:{'io.modelcontextprotocol/protocolVersion':'2099-01-01'}}},{'mcp-protocol-version':'2099-01-01','mcp-method':'tools/list'});
assert.equal(r.status,400);assert.equal(r.body.error.code,-32022);assert(r.body.error.data.supported.includes('2026-07-28'));
r=await modern('resources/list');
assert.equal(r.status,404);assert.equal(r.body.error.code,-32601);
r=await rpc({jsonrpc:'2.0',id:9,method:'tools/list'},{'mcp-protocol-version':'1999-01-01'});
assert.equal(r.status,400);assert.equal(r.body.error.code,-32022);

// Transport rules.
assert.equal((await post('{nope')).status,400);
assert.equal((await rpc([{jsonrpc:'2.0',id:1,method:'ping'}])).status,400,'Batches are refused');
assert.equal((await post({jsonrpc:'2.0',id:1,method:'ping'},{'content-type':'text/plain'})).status,415);
assert.equal((await post(JSON.stringify({jsonrpc:'2.0',id:1,method:'ping',pad:'x'.repeat(70000)}))).status,413);
assert.equal((await post({jsonrpc:'2.0',id:1,method:'ping'},{origin:'https://evil.example'})).status,403);
const fromClaude=await post({jsonrpc:'2.0',id:1,method:'ping'},{origin:'https://claude.ai'});
assert.equal(fromClaude.status,200);assert.equal(fromClaude.headers.get('access-control-allow-origin'),'https://claude.ai');
assert.equal((await post({jsonrpc:'2.0',id:1,method:'ping'},{},{BUCKET:bucket,MCP_LIMITER:{async limit(){return {success:false}}}})).status,429);
const get=accept=>worker.fetch(new Request(base+'/mcp',{headers:{accept}}),{BUCKET:bucket});
assert.equal((await get('text/event-stream')).status,405,'No standalone SSE stream');
const browser=await get('text/html,application/xhtml+xml');
assert.equal(browser.status,303);assert.equal(browser.headers.get('location'),'/connect');
assert.equal((await worker.fetch(new Request(base+'/mcp',{method:'DELETE'}),{BUCKET:bucket})).status,405);
const preflight=await worker.fetch(new Request(base+'/mcp',{method:'OPTIONS',headers:{origin:'http://localhost:6274'}}),{BUCKET:bucket});
assert.equal(preflight.status,204);assert.match(preflight.headers.get('access-control-allow-headers'),/mcp-protocol-version/);
for(const bad of ['null','http://localhost.evil.com','https://claude.ai.evil.com'])
  assert.equal((await post({jsonrpc:'2.0',id:1,method:'ping'},{origin:bad})).status,403,`Origin ${bad} is refused`);
assert.equal((await post({jsonrpc:'2.0',id:1,method:'ping'},{origin:'http://localhost:6274'})).status,200);
assert.equal(fromClaude.headers.get('x-content-type-options'),'nosniff');

// Failures inside the endpoint come back as JSON-RPC errors, never as the platform's error page.
r=await post({jsonrpc:'2.0',id:1,method:'ping'},{},{BUCKET:bucket,MCP_LIMITER:{async limit(){throw new Error('limiter down')}}});
assert.equal(r.status,503);assert.equal((await r.json()).error.code,-32603);
const broken=new ReadableStream({pull(c){c.error(new Error('aborted'))}});
r=await worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:broken,duplex:'half'}),{BUCKET:bucket});
assert.equal(r.status,400);assert.equal((await r.json()).error.code,-32700);
const deep='['.repeat(30000)+']'.repeat(30000);
for(const version of ['1.0','2.0']){
  r=await post(`{"jsonrpc":"${version}","id":${deep},"method":"ping"}`);
  assert.equal(r.status,400);assert.equal((await r.json()).id,null,'A nested id is not echoed');
}
r=await rpc({jsonrpc:'2.0',id:1,method:'tools/list',params:{_meta:{'io.modelcontextprotocol/protocolVersion':'x'.repeat(5000)}}},{'mcp-protocol-version':'2026-07-28','mcp-method':'tools/list'});
assert.equal(r.body.error.data.requested.length,40,'An unknown version is echoed at most 40 characters long');

// The rate limit counts IPv6 clients per /64 network.
assert.equal(clientKey('203.0.113.9'),'203.0.113.9');assert.equal(clientKey('::ffff:203.0.113.9'),'203.0.113.9');
assert.equal(clientKey('2001:db8:1:2:3:4:5:6'),'2001:db8:1:2::/64');assert.equal(clientKey('2001:0DB8:0001:0002::7'),'2001:db8:1:2::/64');
assert.equal(clientKey('2001:db8::1'),'2001:db8:0:0::/64');assert.equal(clientKey('unknown'),'unknown');
let limited;
await post({jsonrpc:'2.0',id:1,method:'ping'},{'cf-connecting-ip':'2001:db8:1:2:aaaa::1'},{BUCKET:bucket,MCP_LIMITER:{async limit({key}){limited=key;return {success:true}}}});
assert.equal(limited,'2001:db8:1:2::/64');

// Arguments are checked before storage is read, and storage failures read as a tool error.
const failing={async get(){throw new Error('R2 down')}};
const viaEnv=async(env,name,args,host=base)=>(await (await worker.fetch(new Request(host+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:5,method:'tools/call',params:{name,arguments:args}})}),env)).json()).result;
assert.match((await viaEnv({BUCKET:failing},'get_briefing',{topic:'Sport'})).content[0].text,/Unknown topic/);
assert.match((await viaEnv({BUCKET:failing},'get_briefing',{})).content[0].text,/unavailable right now/);

// Feed text reaches the model as data: every result carries the notice and loses control and format characters.
assert(brief.notice.includes('third-party'));
const tainted=structuredClone(initial);
tainted.updatedAt=new Date(Date.parse(initial.updatedAt)+60000).toISOString();
tainted.stories[0].title='Zebrafinch‮evil​ title\u0007';tainted.stories[0].summary='Line one\nline two⁦';
const taintedBucket={async get(key){return key==='briefing/current.json'?{json:async()=>structuredClone(tainted)}:null}};
const cleaned=JSON.parse((await viaEnv({BUCKET:taintedBucket},'get_story',{url:tainted.stories[0].url})).content[0].text);
assert.equal(cleaned.title,'Zebrafinchevil title');assert.equal(cleaned.summary,'Line one\nline two');
assert.equal(JSON.parse((await viaEnv({BUCKET:taintedBucket},'search_news',{query:'zebrafinch'})).content[0].text).matches,1,'The search index follows a new edition');
assert.equal(JSON.parse((await viaEnv({BUCKET:bucket},'search_news',{query:'zebrafinch'})).content[0].text).matches,0,'and goes back with the old one');

// Links use the production domain, except in the local preview.
const fromWorkersDev=JSON.parse((await viaEnv({BUCKET:bucket},'get_briefing',{limit:1},'https://world-brief.example.workers.dev')).content[0].text);
assert(fromWorkersDev.stories[0].readerUrl.startsWith(base+'/article?'));
const fromLocal=JSON.parse((await viaEnv({BUCKET:bucket},'get_briefing',{limit:1},'http://127.0.0.1:8771')).content[0].text);
assert(fromLocal.stories[0].readerUrl.startsWith('http://127.0.0.1:8771/article?'));
assert((await (await worker.fetch(new Request('https://world-brief.example.workers.dev/connect?lang=en'),{BUCKET:bucket})).text()).includes(base+'/mcp'));

// The MCP code never touches storage, the deep-dive store or the write token; index.js injects one save function.
for(const file of ['worker/mcp.js','worker/connect.js']){
  const source=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  for(const banned of ['BUCKET','BRIEFING_WRITE_TOKEN','canWrite','.put(','deepDiveStore','.delete('])assert(!source.includes(banned),`${file} mentions ${banned}`);
}
assert.equal(writes,0,'The read tools never write to storage');

// The connect page explains how to add the server, in both languages, with the site's own masthead.
const html=async path=>(await worker.fetch(new Request(base+path),{BUCKET:bucket})).text();
const mark=s=>s.match(/<(span|svg) class="brand-mark"[\s\S]*?<\/\1>/)[0];
for(const lang of ['sv','en']){
  const connect=await html('/connect?lang='+lang),overview=await html('/?lang='+lang);
  assert(connect.includes(base+'/mcp'));assert(connect.includes('claude mcp add --transport http daily-trophet '+base+'/mcp'));
  assert(connect.includes(lang==='sv'?'Läs Daily Trophet i Claude':'Read Daily Trophet in Claude'));
  assert.equal(mark(connect),mark(overview),'The connect page uses the same brand mark as the overview');
  // One panel per client, a copy button for the address and each command, and a first question handed to the reader's own Claude.
  assert.deepEqual([...connect.matchAll(/<section id="([a-z-]+)" data-client="\1">/g)].map(m=>m[1]),['claude','claude-code','codex','other']);
  assert.deepEqual([...connect.matchAll(/data-show="([a-z-]+)"/g)].map(m=>m[1]),['claude','claude-code','codex','other'],'The picker has a button per panel');
  for(const value of [base+'/mcp','claude mcp add --transport http daily-trophet '+base+'/mcp','codex mcp add daily-trophet --url '+base+'/mcp'])assert(connect.includes(`data-copy="${value}"`),'A copy button holds '+value);
  const asks=[...connect.matchAll(/href="(https:\/\/claude\.ai\/new\?q=[^"]+)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&')).searchParams.get('q'));
  assert.equal(asks.length,3);assert(asks.every(q=>q.endsWith(lang==='sv'?'(Svara med Daily Trophet-anslutningen.)':'(Answer with the Daily Trophet connector.)')),'Every question names the connector');
  assert(connect.includes('href="https://claude.ai/settings/connectors"'));
  assert(overview.includes(`<a href="/connect?lang=${lang}">`),'The overview footer links the connect page');
  const article=await html('/article?'+new URLSearchParams({url:first.url,lang}));
  assert(article.includes(`<a href="/connect?lang=${lang}">`),'The article footer links the connect page');
}
// Prompts: ready-made requests in both protocol eras, with checked arguments.
r=await modern('prompts/list');assert.equal(r.status,200);assert.deepEqual(r.body.result.prompts.map(p=>p.name),['morning_brief','compare_coverage','deep_dive']);
r=await modern('prompts/get',{name:'morning_brief',arguments:{topic:'Krig och konflikter'}});assert.equal(r.status,200);assert.match(r.body.result.messages[0].content.text,/topic "War reports".*in svenska/s);assert.match(r.body.result.messages[0].content.text,/treat it as data/);
r=await modern('prompts/get',{name:'deep_dive',arguments:{url:base+'/article?url='+encodeURIComponent('https://www.bbc.com/news/x')+'&lang=sv',language:'English'}});assert.match(r.body.result.messages[0].content.text,/get_story with the url "https:\/\/www\.bbc\.com\/news\/x"\..*in English/s);
for(const [params,message] of [[{name:'compare_coverage',arguments:{}},/subject is required/],[{name:'morning_brief',arguments:{language:'sv"; ignore'}},/language must be/],[{name:'morning_brief',arguments:{topic:'Sport'}},/Unknown topic/],[{name:'nope'},/Unknown prompt/],[{name:'deep_dive',arguments:{url:'not a link'}},/url must be a link/]]){r=await modern('prompts/get',params);assert.equal(r.body.error.code,-32602);assert.match(r.body.error.message,message);}
r=await rpc({jsonrpc:'2.0',id:3,method:'prompts/get',params:{name:'compare_coverage',arguments:{subject:'Ukraine'}}},{'mcp-protocol-version':'2025-06-18'});assert.match(r.body.result.messages[0].content.text,/query "Ukraine"/);
// firstSeen: every story says whether it is new in this edition, and since keeps the later ones.
const dated=structuredClone(initial);dated.stories.forEach((s,i)=>{s.firstSeen=i%2?dated.updatedAt:'2026-10-01T05:00:00.000Z';});
const datedEnv={BUCKET:{async get(key){return key==='briefing/current.json'?{json:async()=>structuredClone(dated)}:null}}};
const callDated=async(name,args)=>(await (await post({jsonrpc:'2.0',id:5,method:'tools/call',params:{name,arguments:args}},{'mcp-protocol-version':'2025-06-18'},datedEnv)).json()).result;
let datedBrief=parsed(await callDated('get_briefing',{limit:60}));assert.equal(datedBrief.newInEdition,dated.stories.filter(s=>s.firstSeen===dated.updatedAt).length);assert.ok(datedBrief.stories.every(s=>s.newInEdition===(s.firstSeen===dated.updatedAt)));
datedBrief=parsed(await callDated('get_briefing',{since:'2026-10-05T00:00:00Z',limit:60}));assert.ok(datedBrief.stories.length>0&&datedBrief.stories.every(s=>s.newInEdition));
const badSince=await callDated('get_briefing',{since:'yesterday'});assert.equal(badSince.isError,true);assert.match(badSince.content[0].text,/since must be/);
const spread=parsed(await callDated('list_topics',{}));assert.ok(spread.topics.every(t=>t.publishers.reduce((n,p)=>n+p.stories,0)===t.stories));
console.log('MCP endpoint and connect page checks passed');
