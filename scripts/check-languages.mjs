import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';
import {valid} from '../worker/index.js';
import {feeds,parseFeed} from '../worker/editorial-feeds.js';
import {makeEdition} from '../worker/rss-updates.js';

// Swedish feeds: the language travels from the feed list to the story, the pages and the MCP answer.
const base='https://nyheter.sp1e.se',now=Date.parse('2026-10-28T11:00:00Z');
const svt=feeds.find(f=>f.source==='SVT Nyheter');
assert.equal(svt?.lang,'sv');assert.equal(feeds.find(f=>f.source==='Computer Sweden')?.lang,'sv');
assert(feeds.filter(f=>f.lang).every(f=>f.lang==='sv'),'Only Swedish feeds carry a language');
const xml=`<rss><channel><item><title>Sverige stänger ambassaden i Kabul</title><link>https://www.svt.se/nyheter/utrikes/ambassad</link><description>Regeringen meddelade på tisdagen att ambassaden stängs tills vidare efter beslut i regeringen.</description><pubDate>${new Date(now-3600000).toUTCString()}</pubDate></item></channel></rss>`;
const items=parseFeed(xml,svt,now);
assert.equal(items.length,1);assert.equal(items[0].lang,'sv');
assert.equal(parseFeed(xml.replaceAll('svt.se','bbc.co.uk'),feeds.find(f=>f.source==='BBC News'&&!f.lang)||{...svt,lang:undefined,hosts:['bbc.co.uk']},now)[0]?.lang,undefined,'English feeds add no language');
const others=initial.stories.slice(0,10).map(s=>({source:s.source,category:s.category,url:s.url,title:s.title,date:s.date,timestamp:now-7200000,excerpt:s.summary}));
const made=makeEdition([...items,...others],null,[],now);
assert(made.stories.filter(s=>s.url!==items[0].url).every(s=>s.lang===undefined));
assert.equal(made.stories.find(s=>s.url===items[0].url)?.lang,'sv');

// The stored edition accepts sv and en and nothing else.
const english=initial.stories.slice(0,8);
const swedish={category:'Geopolitics',title:'Sverige stänger <em>ambassaden</em>',summary:'Regeringen stänger ambassaden i Kabul.',source:'SVT Nyheter',url:'https://www.svt.se/nyheter/utrikes/ambassad',date:'2026-10-28',type:english[0].type,lang:'sv'};
const edition={...initial,updatedAt:new Date().toISOString(),stories:[swedish,...english]};
assert(valid(edition));
assert(valid({...edition,stories:[{...swedish,lang:'en'},...english]}));
assert(!valid({...edition,stories:[{...swedish,lang:'fr'},...english]}),'Unknown languages are rejected');
assert(!valid({...edition,stories:[{...swedish,lang:['sv']},...english]}));

const memory=new Map([['briefing/current.json',JSON.stringify(edition)]]);
const env={BUCKET:{async get(key){const v=memory.get(key);return v===undefined?null:{json:async()=>JSON.parse(v),text:async()=>v};}}};
const html=async path=>(await worker.fetch(new Request(base+path),env)).text();

// Front page: lang attributes where the text differs from the page, and no "summary unavailable" note for a Swedish story.
let sv=await html('/?lang=sv');
const card=h=>h.slice(h.indexOf('ambassad')-1500,h.indexOf('ambassad')+1500);
assert(!/<h[23] lang=/.test(card(sv).split('data-read-story="https://www.svt.se')[0].slice(-200)),'A Swedish headline on the Swedish page has no lang attribute');
assert(!card(sv).includes('Swedish summary unavailable')&&!card(sv).includes('Svensk sammanfattning saknas'));
let en=await html('/?lang=en');
assert(en.includes('<h3 lang="sv"><a')||en.includes('<h2 lang="sv"><a'),'A Swedish headline on the English page is marked');
assert(en.includes('<p class="summary" lang="sv">'));
assert(en.includes('In Swedish, as published.'));
assert(en.includes('Sverige stänger &lt;em&gt;ambassaden&lt;/em&gt;'),'Headlines stay escaped');

// The language filter appears when the edition has two languages and keeps the other filters in its links.
assert(sv.includes('name="language"')&&sv.includes('Artikelns språk')&&sv.includes('Svenska (1)')&&sv.includes(`Engelska (${english.length})`));
sv=await html('/?lang=sv&language=sv');
assert(sv.includes('<option value="sv" selected>')&&sv.includes('ambassaden')&&!sv.includes('data-read-story="'+english[0].url.replace(/&/g,'&amp;')),'language=sv shows only Swedish stories');
assert(sv.includes('language=sv'),'Links keep the language filter');
assert(sv.includes('id="search" open>'),'The filter panel stays open while the language filter is active');
en=await html('/?lang=en&language=en');
assert(!en.includes('data-read-story="https://www.svt.se/nyheter/utrikes/ambassad')&&en.includes('<option value="en" selected>'));
assert((await html('/?lang=en&language=xx')).includes('data-read-story="https://www.svt.se/nyheter/utrikes/ambassad'),'An unknown language shows every story');
memory.set('briefing/current.json',JSON.stringify({...edition,stories:[...english,{...english[0],url:'https://example.org/x'}].slice(0,8)}));
assert(!(await html('/?lang=sv')).includes('name="language"'),'One language: no filter');
memory.set('briefing/current.json',JSON.stringify(edition));

// The SVT profile gives the public service law instead of a leaning.
sv=await html('/?lang=sv');
assert(sv.includes('Lagen om public service kräver')&&sv.includes('href="https://data.riksdagen.se/dokument/sfs-2025-986.text"')&&sv.includes('Lag (2025:986) om public service'));

// Story page.
const article=await html('/article?'+new URLSearchParams({url:swedish.url,lang:'en'}));
assert(article.includes('<h1 lang="sv">')&&article.includes('<p class="summary" lang="sv">'));
assert(!(await html('/article?'+new URLSearchParams({url:swedish.url,lang:'sv'}))).includes('<h1 lang='));

// MCP: get_story reports the language and the publisher context.
const call=await (await worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'get_story',arguments:{url:swedish.url}}})}),env)).json();
assert(!call.result.isError,call.result.content[0].text);
const got=JSON.parse(call.result.content[0].text);
const found=got.story||got;
assert.equal(found.language,'sv');
assert.match(JSON.stringify(got),/Public Service Act/);
console.log('Language checks passed');
