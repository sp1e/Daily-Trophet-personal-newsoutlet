// The local bridge (scripts/claude-bridge.mjs) and the chat panel that talks to it (worker/chat.js).
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import worker from '../worker/index.js';
import {createBridge,limits,findClaude,readOrigins,defaultOrigins} from './claude-bridge.mjs';
import bridgeSource from '../worker/bridge-source.js';
import {chatClient,bridgeAddress,siteOrigin} from '../worker/chat.js';

// The copy the site serves is the bridge itself.
const file=(await readFile(new URL('./claude-bridge.mjs',import.meta.url),'utf8')).replace(/\r\n/g,'\n');
assert.equal(bridgeSource,file,'Run node scripts/sync-bridge.mjs after changing the bridge');
const served=await worker.fetch(new Request('https://nyheter.sp1e.se/claude-bridge.mjs'),{});
assert.equal(served.status,200);assert.match(served.headers.get('content-disposition'),/attachment/);assert.equal(await served.text(),file);
assert.equal((await worker.fetch(new Request('https://nyheter.sp1e.se/claude-bridge.mjs',{method:'POST'}),{})).status,405);

// A bridge with a stand-in for Claude Code.
const site='https://nyheter.sp1e.se',session='11111111-2222-4333-8444-555555555555';
let calls=[],hold=null,script=null;
const run=async turn=>{calls.push(turn);if(script)return script(turn);turn.send({type:'tool',kind:'story'});turn.send({type:'text',text:'Hej'});if(hold)await hold;return {ok:true,session};};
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

  // The conversation is known as soon as Claude names it, so a turn that ends early can still be continued.
  const early='22222222-3333-4444-8555-666666666666',forged='33333333-4444-4555-8666-777777777777';
  script=turn=>{turn.send({type:'session',session:early});turn.send({type:'session',session:'not-a-uuid'});throw Error('stopped early');};
  const cut=await call('/chat',{method:'POST',body:good});
  assert.deepEqual(events(cut.text),[{type:'start'},{type:'session',session:early},{type:'done',ok:false,error:'claude-failed'}]);
  script=null;
  assert.equal((await call('/chat',{method:'POST',body:{...good,session:early}})).status,200);
  assert.equal((await call('/chat',{method:'POST',body:{...good,session:forged}})).status,409);

  // A character split between two chunks of the request stays whole.
  const bytes=Buffer.from(JSON.stringify({...good,message:'Vad händer på Åland?'})),split=bytes.indexOf(Buffer.from('å'))+1;
  const before=calls.length;
  await new Promise((done,fail)=>{
    const req=http.request(base+'/chat',{method:'POST',headers:{host:`127.0.0.1:${port}`,origin:site,'content-type':'application/json'}},res=>{res.resume();res.on('end',done);});
    req.on('error',fail);req.write(bytes.subarray(0,split));setTimeout(()=>req.end(bytes.subarray(split)),30);
  });
  assert.equal(calls[before].message,'Vad händer på Åland?');
  assert.deepEqual(calls[before].images,[]);

  // Pasted images: real PNG, JPEG, GIF or WebP files, at most four, and a question may be only images.
  const png=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(24)]).toString('base64');
  const jpeg=Buffer.concat([Buffer.from([0xff,0xd8,0xff,0xe0]),Buffer.alloc(20)]).toString('base64');
  const onlyImage=await call('/chat',{method:'POST',body:{lang:'sv',message:'',images:[{type:'image/png',data:png},{type:'image/jpeg',data:jpeg}]}});
  assert.equal(onlyImage.status,200);
  assert.deepEqual(calls.at(-1).images.map(b=>[b.type,b.source.media_type,b.source.data]),[['image','image/png',png],['image','image/jpeg',jpeg]]);
  const refused=async images=>(await call('/chat',{method:'POST',body:{...good,images}})).status;
  assert.equal(await refused([{type:'image/png',data:jpeg}]),400,'The bytes must match the type');
  assert.equal(await refused([{type:'image/svg+xml',data:png}]),400,'SVG can carry script and is not an image Claude reads');
  assert.equal(await refused([{type:'image/png',data:'not base64!'}]),400);
  assert.equal(await refused(Array(limits.images+1).fill({type:'image/png',data:png})),400);
  assert.equal(await refused([{type:'image/png',data:'A'.repeat(Math.ceil(limits.imageBytes/3)*4+4)}]),400);
  assert.equal(await refused('png'),400);
  assert.equal((await call('/chat',{method:'POST',body:{lang:'sv',message:' ',images:[]}})).status,400,'No text and no image is no question');
}finally{server.close();}

// Windows: an npm install gives claude.cmd, which runs without a shell only through the program it starts.
{
  const files=new Map([['C:\\npm\\claude.cmd','@ECHO off\r\nIF EXIST "%dp0%\\node.exe" (\r\n  SET "_prog=%dp0%\\node.exe"\r\n)\r\n"%_prog%"  "%dp0%\\node_modules\\@anthropic-ai\\claude-code\\cli.js" %*\r\n'],['C:\\npm\\node_modules\\@anthropic-ai\\claude-code\\cli.js','']]);
  const env=path=>({platform:'win32',path,node:'C:\\node\\node.exe',exists:f=>files.has(f),read:f=>files.get(f)});
  assert.deepEqual(findClaude('claude',{platform:'linux'}),{command:'claude',prefix:[]});
  assert.deepEqual(findClaude('claude',env('C:\\none;C:\\npm')),{command:'C:\\node\\node.exe',prefix:['C:\\npm\\node_modules\\@anthropic-ai\\claude-code\\cli.js']});
  files.set('C:\\local\\claude.exe','');
  assert.deepEqual(findClaude('claude',env('C:\\local;C:\\npm')),{command:'C:\\local\\claude.exe',prefix:[]},'claude.exe comes first');
  files.set('C:\\bin\\claude.cmd','"%dp0%\\node_modules\\@anthropic-ai\\claude-code\\bin\\claude.exe" %*');files.set('C:\\bin\\node_modules\\@anthropic-ai\\claude-code\\bin\\claude.exe','');
  assert.deepEqual(findClaude('claude',env('C:\\bin')),{command:'C:\\bin\\node_modules\\@anthropic-ai\\claude-code\\bin\\claude.exe',prefix:[]});
  assert.deepEqual(findClaude('claude',env('C:\\none')),{command:'claude',prefix:[]},'Nothing found: the plain name, and the bridge reports claude-not-found');
  assert.deepEqual(findClaude('C:\\npm\\claude.cmd',env('')),{command:'C:\\node\\node.exe',prefix:['C:\\npm\\node_modules\\@anthropic-ai\\claude-code\\cli.js']},'CLAUDE_BIN may name the shim');
}

// Pages the bridge allows: the site, TROPHET_ORIGINS instead of it, and --origin on top.
assert.deepEqual(readOrigins([],{}),[...defaultOrigins]);
assert.deepEqual(readOrigins(['--origin','http://localhost:8770/'],{}),[...defaultOrigins,'http://localhost:8770']);
assert.deepEqual(readOrigins([],{TROPHET_ORIGINS:'http://127.0.0.1:8770, https://a.example'}),['http://127.0.0.1:8770','https://a.example']);
assert.throws(()=>readOrigins(['--origin'],{}));assert.throws(()=>readOrigins(['--origin','file:///x'],{}));assert.throws(()=>readOrigins(['--origin','nonsense'],{}));
assert.equal(siteOrigin,defaultOrigins[0],'The panel and the bridge agree on the site');

// Claude Code gets web search, web fetch and Daily Trophet's tools, and no settings, hooks or other MCP servers.
for(const flag of ["'--input-format','stream-json'","'--tools','WebSearch','WebFetch'","'--strict-mcp-config'","'--setting-sources',''","'--allowedTools','WebSearch','WebFetch','mcp__daily-trophet'"])assert(file.includes(flag),'The bridge passes '+flag);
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
// The panel keeps the session from the stream, follows the answer only from the bottom, and borrows the ticket without showing the task.
assert(chatClient.includes("event.type === 'session'")&&chatClient.includes('if (follow) toEnd()'));
// Pasted images: a paste listener, a thumbnail strip, and no image sent to a bridge from before images.
assert(chatClient.includes("addEventListener('paste'")&&chatClient.includes('version < 2'));
assert(bridgeSource.includes("version:2"),'The bridge says it takes images');
assert(/task: \(\) => prepare\(false\)/.test(await (await worker.fetch(new Request('https://nyheter.sp1e.se/article?'+new URLSearchParams({url:home.stories[0].url,lang:'sv'})),{})).text()));
console.log('Chat page checks passed');
