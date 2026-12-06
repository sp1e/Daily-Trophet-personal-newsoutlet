// The local bridge (scripts/claude-bridge.mjs) and the chat panel that talks to it (worker/chat.js).
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import worker from '../worker/index.js';
import {createBridge,limits} from './claude-bridge.mjs';
import bridgeSource from '../worker/bridge-source.js';
import {chatClient,bridgeAddress} from '../worker/chat.js';

// The copy the site serves is the bridge itself.
const file=(await readFile(new URL('./claude-bridge.mjs',import.meta.url),'utf8')).replace(/\r\n/g,'\n');
assert.equal(bridgeSource,file,'Run node scripts/sync-bridge.mjs after changing the bridge');
const served=await worker.fetch(new Request('https://nyheter.sp1e.se/claude-bridge.mjs'),{});
assert.equal(served.status,200);assert.match(served.headers.get('content-disposition'),/attachment/);assert.equal(await served.text(),file);
assert.equal((await worker.fetch(new Request('https://nyheter.sp1e.se/claude-bridge.mjs',{method:'POST'}),{})).status,405);

// A bridge with a stand-in for Claude Code.
const site='https://nyheter.sp1e.se',session='11111111-2222-4333-8444-555555555555';
let calls=[],hold=null;
const run=async turn=>{calls.push(turn);turn.send({type:'tool',kind:'story'});turn.send({type:'text',text:'Hej'});if(hold)await hold;return {ok:true,session};};
const server=http.createServer((req,res)=>handle(req,res));
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const port=server.address().port,base=`http://127.0.0.1:${port}`,handle=createBridge({port,origins:[site],run,cwd:'.'});
// fetch refuses to set Host and Origin by hand, so the checks use a plain request.
const call=(path,{method='GET',origin=site,host=`127.0.0.1:${port}`,body,type='application/json'}={})=>new Promise((done,fail)=>{
  const req=http.request(base+path,{method,headers:{host,...(origin?{origin}:{}),...(body!==undefined?{'content-type':type}:{})}},res=>{let text='';res.on('data',d=>text+=d);res.on('end',()=>done({status:res.statusCode,headers:res.headers,text}));});
  req.on('error',fail);req.end(body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body));
});
const events=text=>text.trim().split('\n').map(line=>JSON.parse(line));
const good={message:'Vad har hänt?',lang:'sv',story:'https://example.org/story'};
try{
  // Only the site's own pages reach it, and only under its loopback name.
  assert.equal((await call('/health',{origin:'https://evil.example'})).status,403);
  assert.equal((await call('/health',{origin:''})).status,403);
  assert.equal((await call('/health',{host:'rebound.example:'+port})).status,403);
  assert.equal((await call('/chat',{method:'POST',origin:'https://evil.example',body:good})).status,403);
  assert.equal(calls.length,0);
  const health=await call('/health');
  assert.equal(health.status,200);assert.equal(JSON.parse(health.text).name,'daily-trophet-bridge');assert.equal(health.headers['access-control-allow-origin'],site);
  const preflight=await call('/chat',{method:'OPTIONS'});
  assert.equal(preflight.status,204);assert.equal(preflight.headers['access-control-allow-private-network'],'true');assert.match(preflight.headers['access-control-allow-headers'],/content-type/);

  // What the bridge refuses before Claude runs.
  assert.equal((await call('/chat')).status,405);
  assert.equal((await call('/other')).status,404);
  assert.equal((await call('/chat',{method:'POST',body:good,type:'text/plain'})).status,415);
  assert.equal((await call('/chat',{method:'POST',body:'{'})).status,400);
  assert.equal((await call('/chat',{method:'POST',body:{...good,message:' '}})).status,400);
  assert.equal((await call('/chat',{method:'POST',body:{...good,message:'x'.repeat(limits.message+1)}})).status,400);
  assert.equal((await call('/chat',{method:'POST',body:{...good,lang:'de'}})).status,400);
  assert.equal((await call('/chat',{method:'POST',body:{...good,story:'file:///etc/passwd'}})).status,400);
  assert.equal((await call('/chat',{method:'POST',body:'x'.repeat(limits.body+1)})).status,413);
  // A session id the bridge did not hand out could be any Claude Code conversation on the computer.
  assert.equal((await call('/chat',{method:'POST',body:{...good,session}})).status,409);
  assert.equal(calls.length,0);

  // One turn, then a follow-up in the same conversation.
  const first=await call('/chat',{method:'POST',body:good});
  assert.equal(first.status,200);assert.match(first.headers['content-type'],/ndjson/);
  assert.deepEqual(events(first.text),[{type:'start'},{type:'tool',kind:'story'},{type:'text',text:'Hej'},{type:'done',ok:true,session}]);
  assert.equal(calls[0].mcpUrl,site+'/mcp','Claude gets the MCP server of the page that asked');
  assert.equal(calls[0].story,good.story);assert.equal(calls[0].session,null);assert.equal(calls[0].model,'sonnet');
  const second=await call('/chat',{method:'POST',body:{...good,session}});
  assert.equal(second.status,200);assert.equal(calls[1].session,session);

  // One question at a time.
  let release;hold=new Promise(done=>{release=done;});
  const slow=call('/chat',{method:'POST',body:good});
  while(calls.length<3)await new Promise(done=>setTimeout(done,10));
  assert.equal((await call('/chat',{method:'POST',body:good})).status,429);
  release();hold=null;
  assert.equal((await slow).status,200);
  assert.equal(JSON.parse((await call('/health')).text).busy,false);
}finally{server.close();}

// Claude Code gets web search, web fetch and Daily Trophet's tools, and no settings, hooks or other MCP servers.
for(const flag of ["'--tools','WebSearch','WebFetch'","'--strict-mcp-config'","'--setting-sources',''","'--allowedTools','WebSearch','WebFetch','mcp__daily-trophet'"])assert(file.includes(flag),'The bridge passes '+flag);
assert(!/shell:\s*true/.test(file),'The bridge never starts Claude through a shell');
assert(!/API_KEY|apiKey|x-api-key/i.test(file),'The bridge uses the Claude Code login, never an API key');

// The panel: plain text only, loopback only.
assert.equal(bridgeAddress,'http://127.0.0.1:8771');
assert(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write/.test(chatClient),'The chat never parses an answer as HTML');
const home=await (await worker.fetch(new Request('https://nyheter.sp1e.se/api/briefing'),{})).json();
for(const lang of ['sv','en']){
  const html=await (await worker.fetch(new Request('https://nyheter.sp1e.se/article?'+new URLSearchParams({url:home.stories[0].url,lang})),{})).text();
  for(const id of ['chat-panel','chat-open','chat-tab','chat-log','chat-setup','chat-state','chat-dive'])assert(html.includes(`id="${id}"`),`${lang}: the story page has #${id}`);
  const state=JSON.parse(html.match(/<script type="application\/json" id="chat-state">([\s\S]*?)<\/script>/)[1]);
  assert.equal(state.url,home.stories[0].url);assert.equal(state.lang,lang);assert.equal(state.bridge,bridgeAddress);
  assert(html.indexOf('dailyTrophetDeepDive = {')<html.lastIndexOf("getElementById('chat-state')"),'The chat client runs after the deep-dive client');
}
console.log('Bridge checks passed');

// Links in an answer: Markdown links and bare https addresses become links, nothing else becomes markup.
{
  const {parseHTML}=await import('linkedom');
  const {chatLinks}=await import('../worker/chat.js');
  const {document}=parseHTML('<p id="a"></p>');
  const fill=new Function('document',chatLinks+';return fillAnswer;')(document),target=document.getElementById('a');
  const links=text=>{fill(target,text);return {text:target.textContent,links:[...target.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a.textContent,a.getAttribute('rel'),a.getAttribute('target')])};};
  let r=links('Se [BBC News](https://www.bbc.co.uk/news/x?a=1&b=2) och https://example.org/sida.');
  assert.deepEqual(r.links,[['https://www.bbc.co.uk/news/x?a=1&b=2','BBC News (www.bbc.co.uk)','noopener noreferrer','_blank'],['https://example.org/sida','https://example.org/sida','noopener noreferrer','_blank']]);
  assert.equal(r.text,'Se BBC News (www.bbc.co.uk) och https://example.org/sida.','A full stop after an address stays outside the link');
  // A label cannot hide its target, and only https becomes a link.
  r=links('[Riksbanken](https://evil.example/) [x](javascript:alert(1)) http://plain.example <b>fet</b>');
  assert.deepEqual(r.links.map(l=>l[1]),['Riksbanken (evil.example)']);
  assert(r.text.includes('[x](javascript:alert(1))')&&r.text.includes('<b>fet</b>'),'Everything else stays text');
  assert.equal(target.querySelectorAll('b').length,0);
  r=links('https://user:pw@example.org/ ingen länk');
  assert.equal(r.links.length,0,'An address with a user name stays text');
  // The answer is drawn again as it streams in, so a half-written link turns into a link when it is complete.
  links('[BBC](https://www.bb');
  assert.deepEqual(links('[BBC](https://www.bbc.co.uk/)').links.map(l=>l[1]),['BBC (www.bbc.co.uk)']);
  assert.equal(target.textContent,'BBC (www.bbc.co.uk)');
}
console.log('Chat link checks passed');

// The chat symbol is on every page; the front page also has the Connect Claude button in its sidebar.
for(const lang of ['sv','en']){
  for(const path of ['/','/week','/mine','/connect']){
    const html=await (await worker.fetch(new Request(`https://nyheter.sp1e.se${path}?lang=${lang}`),{})).text();
    for(const id of ['chat-tab','chat-panel','chat-state'])assert.equal(html.split(`id="${id}"`).length,2,`${lang} ${path}: one #${id}`);
    const state=JSON.parse(html.match(/<script type="application\/json" id="chat-state">([\s\S]*?)<\/script>/)[1]);
    assert.equal(state.url,null,`${path} has no story`);assert.equal(state.lang,lang);
    assert.equal(html.includes('id="chat-connect"'),path==='/',`${lang} ${path}: Connect Claude only in the front page sidebar`);
    assert(html.includes('aria-label="'+(lang==='sv'?'Öppna chatten med Claude':'Open the chat with Claude')+'"'));
  }
}
// A page view never calls the bridge: only opening the chat does.
assert(!/^\s*connect\(\);/m.test(chatClient),'No bridge call on page load');
console.log('Chat page checks passed');
