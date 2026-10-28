import assert from 'node:assert/strict';
import vm from 'node:vm';
import initial from '../worker/initial.js';
import client,{visitClient} from '../worker/client.js';
import worker,{valid} from '../worker/index.js';
import {page,storyLeaning,categories,topicIds} from '../worker/view.js';
assert(valid(initial));assert(initial.stories.length>=70);assert(!initial.stories.some(s=>s.category==='Gaming'));
// The bundled edition predates the five topics added on 2026-10-28.
for(const c of ['Technology','Science','History & Archaeology','AI','Geopolitics','War reports','Art'])assert(initial.stories.filter(s=>s.category===c).length>=10);
assert.equal(storyLeaning({source:'AP'}),'unknown');assert.equal(storyLeaning({source:'Reuters'}),'center');
for(const lang of ['sv','en'])for(const leaning of ['left','lean-left','center','lean-right','right','unknown']){
 const out=page(initial,lang,'0',leaning);
 const urls=[...out.matchAll(/<article data-story-url="([^"]+)" class="article story/g)].map(x=>x[1].replaceAll('&amp;','&'));
 const expected=initial.stories.filter(s=>s.category==='Technology'&&storyLeaning(s)===leaning).map(s=>s.url);
 assert.deepEqual(urls,expected);
 assert(out.includes(`/?lang=${lang==='sv'?'en':'sv'}&amp;topic=0&amp;leaning=${leaning}`));
 assert(!out.includes('id="breaking-title"'));
 assert(!out.includes('class="tagline"'));
 assert(out.indexOf('<aside class="sidebar">')<out.indexOf('<form class="filters"'));
 assert(out.indexOf('<form class="filters"')<out.indexOf('<main id="briefing"'));
 assert(!out.includes(lang==='sv'?'Internationell utgåva':'International edition'));
 assert(!out.includes(lang==='sv'?'Händelser med stor nationell':'Developments of major national'));
}
const malicious=structuredClone(initial);malicious.stories[0].url='https://example.test/?a=<&b=</script>';
const html=page(malicious);const encoded=html.match(/id="brief-state">([\s\S]*?)<\/script>/)[1];assert(!encoded.includes('</script>'));assert.equal(JSON.parse(encoded).stories[0].url,malicious.stories[0].url);
const withBreaking=structuredClone(initial);withBreaking.stories.forEach(s=>s.breaking=false);withBreaking.stories[0].breaking=true;withBreaking.stories[0].breakingUntil=new Date(Date.now()+3600000).toISOString();withBreaking.stories[0].breakingReason='Global significance';withBreaking.stories[0].breakingReasonSv='Global betydelse';assert(valid(withBreaking));
for(const language of ['sv','en']){
 const breakingHTML=page(withBreaking,language,null,'right');
 assert(breakingHTML.includes('data-breaking-until'));
 assert(!breakingHTML.includes(language==='sv'?'Global betydelse':'Global significance'));
 assert.equal([...breakingHTML.matchAll(/id="breaking-title"/g)].length,1);
 for(const c of categories)for(const leaning of ['all','left','lean-left','center','lean-right','right','unknown']){
  const categoryHTML=page(withBreaking,language,String(topicIds[c]),leaning);
  assert(!categoryHTML.includes('id="breaking-title"'));
  assert(!categoryHTML.includes('data-breaking-until='));
  assert(!categoryHTML.includes('<p class="breaking-empty"'));
 }
}
withBreaking.stories[0].breakingUntil='2000-01-01T00:00:00Z';assert(!page(withBreaking).includes('data-breaking-until='));assert(!page(withBreaking).includes('id="breaking-title"'),'An empty Breaking box is not rendered');delete withBreaking.stories[0].breakingReason;assert(!valid(withBreaking));
const response=await worker.fetch(new Request('https://example.test/?lang=en&topic=0&leaning=center'),{});assert.equal(response.status,200);assert((await response.text()).includes('name="leaning"'));

const stories=[{url:'https://a.test/1',category:'AI'},{url:'https://a.test/2',category:'AI'},{url:'https://b.test/3',category:'Technology'}];
let stored=null;
const navs=['all','AI','Technology'].map(category=>({dataset:{unreadCategory:category},dot:{hidden:true},label:{textContent:''},querySelector(s){return s.includes('dot')?this.dot:this.label}}));
const cards=stories.map(s=>({dataset:{storyUrl:s.url}}));let state={lang:'sv',updatedAt:'v1',stories};let notice={hidden:true};let handlers={},windows={},interval;
const document={visibilityState:'visible',getElementById(id){return id==='brief-state'?{textContent:JSON.stringify(state)}:notice},querySelectorAll(selector){return selector==='[data-unread-category]'?navs:selector==='[data-story-url]'?cards:[]},querySelector(){return null},addEventListener(type,handler){handlers[type]=handler}};
const window={addEventListener(type,handler){windows[type]=handler}};
const localStorage={getItem(){return stored},setItem(k,v){stored=v}};
const fetch=async()=>({ok:true,json:async()=>({updatedAt:'v2',stories:[...stories,{url:'https://a.test/new',category:'AI'}]})});
function start(){handlers={};windows={};vm.runInNewContext(client,{document,window,localStorage,fetch,Date,JSON,Object,Array,setInterval(fn){interval=fn}})}
function open(url,type='click',button=0){handlers[type]({type,button,target:{closest(){return url?{dataset:{readStory:url}}:null}}})}
start();assert(navs.every(n=>!n.dot.hidden));open(null);assert.equal(stored,null);
open(stories[0].url);assert(!navs[1].dot.hidden);open(stories[1].url);assert(navs[1].dot.hidden);assert(!navs[0].dot.hidden);
open(stories[2].url,'auxclick',2);assert(!navs[2].dot.hidden);open(stories[2].url,'auxclick',1);assert(navs.every(n=>n.dot.hidden));
state.lang='en';start();assert(navs.every(n=>n.dot.hidden));
await interval();assert(!navs[1].dot.hidden);assert(!navs[0].dot.hidden);assert(!notice.hidden);
stored=null;windows.storage({key:'wb_read_v1'});assert(navs.every(n=>!n.dot.hidden));
localStorage.getItem=()=>{throw Error('Restricted storage')};localStorage.setItem=()=>{throw Error('Restricted storage')};start();open(stories[0].url);assert.equal(cards[0].dataset.read,'true');
// New marks: the edition marks stories that entered with this update; the client moves them to the reader's last visit.
const fresh=structuredClone(initial);fresh.stories.forEach((s,i)=>{s.firstSeen=i<2?fresh.updatedAt:'2026-10-01T05:00:00Z';});assert(valid(fresh));
const freshHTML=page(fresh,'sv');assert.equal([...freshHTML.matchAll(/data-new-badge>Ny</g)].length>=2,true);assert.match(freshHTML,/id="new-note"> · 2 nya sedan förra utgåvan/);
assert.equal(JSON.parse(freshHTML.match(/id="brief-state">([\s\S]*?)<\/script>/)[1]).stories[0].firstSeen,fresh.updatedAt);
assert.match(page(initial,'en'),/id="new-note" hidden>/);
fresh.stories[0].firstSeen='not a date';assert(!valid(fresh));
const visitState={lang:'sv',updatedAt:'2026-10-28T11:00:00.000Z',stories:[{url:'https://a.test/old',category:'AI',firstSeen:'2026-10-28T06:00:00.000Z'},{url:'https://a.test/new',category:'AI',firstSeen:'2026-10-28T11:00:00.000Z'},{url:'https://a.test/legacy',category:'AI'}]};
function visit(local,session,restricted=false){
 const badges=visitState.stories.map(s=>({hidden:s.firstSeen!==visitState.updatedAt,card:{dataset:{storyUrl:s.url}},closest(){return this.card}}));
 const note={hidden:true,textContent:''},store=values=>({getItem:k=>{if(restricted)throw Error('Restricted storage');return values[k]??null},setItem:(k,v)=>{values[k]=v}});
 vm.runInNewContext(visitClient,{document:{getElementById:id=>id==='brief-state'?{textContent:JSON.stringify(visitState)}:id==='new-note'?note:null,querySelectorAll:()=>badges},localStorage:store(local),sessionStorage:store(session)});
 return {badges:badges.map(b=>b.hidden),note,local,session};
}
let seen=visit({},{});assert.deepEqual(seen.badges,[true,false,true],'Without a saved visit the edition marks stay');assert.ok(Date.parse(seen.local.wb_visit_v1));
seen=visit({wb_visit_v1:'2026-10-28T05:00:00.000Z'},{});assert.deepEqual(seen.badges,[false,false,true]);assert.equal(seen.note.textContent,' · 2 nya sedan ditt senaste besök');assert.equal(seen.session.wb_visit_v1,'2026-10-28T05:00:00.000Z');
seen=visit({wb_visit_v1:'2026-10-28T12:00:00.000Z'},{wb_visit_v1:'2026-10-28T05:00:00.000Z'});assert.deepEqual(seen.badges,[false,false,true],'The baseline stays fixed for the browser session');
seen=visit({wb_visit_v1:'2026-10-28T12:00:00.000Z'},{});assert.deepEqual(seen.badges,[true,true,true]);assert.equal(seen.note.hidden,true);
seen=visit({},{},true);assert.deepEqual(seen.badges,[true,false,true],'Restricted storage keeps the edition marks');
// Publisher spread per topic and link previews.
const single=structuredClone(initial);single.stories.filter(s=>s.category==='AI').forEach(s=>{s.source='The Guardian'});
const aiCount=single.stories.filter(s=>s.category==='AI').length;
assert.match(page(single,'sv',String(topicIds.AI)),new RegExp(`<p class="source-mix">Alla ${aiCount} artiklar kommer från The Guardian\\.</p>`));
assert.match(page(initial,'en',String(topicIds.Technology)),/<p class="source-mix">Sources: [^<]+\d\./);
const shared=structuredClone(initial);shared.stories[0].title='A "quoted" <b>title</b>';const sharedHTML=page(shared,'en');
assert.match(sharedHTML,/<meta property="og:title" content="Daily Trophet — Today’s overview">/);assert.match(sharedHTML,/<meta property="og:description" content="\d+ articles from \d+ publishers/);
console.log('Politics filters, preserved language/topic, safe state, Breaking expiry, click/middle-click receipts, cross-tab/language persistence, new-edition polling, storage restrictions, new marks, publisher spread and link previews verified.');
