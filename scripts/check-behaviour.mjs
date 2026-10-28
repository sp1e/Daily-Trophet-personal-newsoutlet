import assert from 'node:assert/strict';
import worker, {valid} from '../worker/index.js';
import initial from '../worker/initial.js';
import {categories, topicIds, esc, page} from '../worker/view.js';

assert(valid(initial));
assert(initial.stories.length>=70);
// The bundled edition predates the five topics added on 2026-10-28; they fill from the first feed refresh.
const bundled=['Technology','Science','History & Archaeology','AI','Geopolitics','War reports','Art'];
for(const category of bundled)assert(initial.stories.filter(s=>s.category===category).length>=10);
assert(initial.stories.every(s=>s.sv?.title&&s.sv?.summary));
assert.deepEqual(categories,['Technology','Cybersecurity','Science','Space','Health','Climate','History & Archaeology','AI','Geopolitics','Sweden','War reports','Art']);
const removed=structuredClone(initial);removed.stories[0].category='Gaming';assert(!valid(removed));
const overview=page(initial,'sv');
const navigation=overview.slice(overview.indexOf('<nav'),overview.indexOf('</nav>'));
assert(navigation.indexOf('Vetenskap')<navigation.indexOf('Historia & Arkeologi'));
assert(navigation.indexOf('Historia & Arkeologi')<navigation.indexOf('>AI<'));
assert(!overview.includes('Gaming'));
assert.equal((page(initial,'sv','5').match(/<section id="topic-/g)||[]).length,categories.length);
const legacy=structuredClone(initial);legacy.stories.forEach(s=>delete s.sv);assert(valid(legacy));
for(const mutate of [d=>d.edition='2026-02-30',d=>d.stories[0].url='javascript:alert(1)',d=>d.stories[0].type='Invalid',d=>d.stories[1].url=d.stories[0].url,d=>d.stories[0].sv.summary='',d=>d.stories[0].image='http://i.guim.co.uk/a.jpg',d=>d.stories[0].image='not a url',d=>d.stories[0].imageCredit='']){const d=structuredClone(initial);mutate(d);assert(!valid(d));}
assert.equal(esc('<script>"&'), '&lt;script&gt;&quot;&amp;');
const pictured=structuredClone(initial);pictured.stories[0].image='https://i.guim.co.uk/img/a.jpg';pictured.stories[0].imageCredit='Photograph: A';assert(valid(pictured));
assert(page(pictured,'sv').includes('referrerpolicy="no-referrer"'));
const sv=page(initial,'sv'),en=page(initial,'en');
assert(sv.includes('<html lang="sv">')&&en.includes('<html lang="en">'));
assert.equal((sv.match(/<details class="more">/g)||[]).length,bundled.length);
assert(sv.includes('USA-politik')&&en.includes('US politics'));
assert(sv.includes('Ej bedömd')&&en.includes('Not rated'));
assert(sv.includes('låg/inledande')&&en.includes('low/initial'));
for(const s of initial.stories){assert(sv.includes(esc(s.sv.title)));assert(en.includes(esc(s.title)));}

for(const language of ['sv','en'])for(let i=0;i<categories.length;i++){
  const topic=topicIds[categories[i]];
  const filtered=page(initial,language,String(topic));
  assert.equal((filtered.match(/<section id="topic-/g)||[]).length,1);
  assert.equal((filtered.match(/class="article story/g)||[]).length,initial.stories.filter(s=>s.category===categories[i]).length);
  assert(filtered.includes(`/?lang=${language==='sv'?'en':'sv'}&amp;topic=${topic}`));
  assert(filtered.includes('data-emblem'),'Every topic page draws its emblem');
  for(const story of initial.stories.filter(s=>s.category===categories[i]))assert(filtered.includes(esc(language==='sv'?story.sv.title:story.title)));
}
assert.equal((page(initial,'sv','<script>').match(/<section id="topic-/g)||[]).length,categories.length);
assert(sv.includes('class="editorial-grid"'));
assert(sv.includes('emblem-globe'));
assert(sv.includes('data-emblem-toggle aria-pressed="false" aria-label="Pausa animationen"')&&en.includes('aria-label="Pause animation"'),'The turning globe has a pause control');
assert.equal((sv.match(/class="em-mer"/g)||[]).length,12);
assert.equal((sv.match(/class="bm-mer"/g)||[]).length,8,'The masthead globe has eight turning meridians');
assert(sv.includes('class="brand-mark" aria-hidden="true"')&&!sv.includes('>dt</span>'),'The masthead uses the globe mark');
assert(sv.includes('<span class="lang-long">Svenska</span><span class="lang-short" aria-hidden="true">SV</span>')&&en.includes('aria-label="Language"'),'Language links keep their full names for assistive technology');
assert(sv.includes('<div class="topics-strip"><nav class="nav"')&&sv.includes('class="strip-search" href="#search" aria-label="Gå till sök och filtrera"')&&sv.includes('class="filter-disclosure" id="search"'),'The topic strip ends in a search button that targets the filters');
assert(!sv.includes('topics-disclosure'),'Topics are no longer a disclosure');
{const noted={...initial,stories:initial.stories.map((s,i)=>i?s:{...s,sv:undefined,sourceKind:'institution',access:'public-excerpt'})};const line=page(noted,'sv').match(/<p class="access">.*?<\/p>/)[0];
 assert.equal((line.match(/<span>/g)||[]).length,3,'Three notes share one line');assert(line.includes('Svensk sammanfattning saknas')&&line.includes('Primärkälla')&&line.includes('Mediets utdrag'));}
const history=String(topicIds['History & Archaeology']);
const noHistory={...initial,mode:'rss',stories:initial.stories.filter(s=>s.category!=='History & Archaeology').map(s=>({...s,source:'BBC News'}))};
assert(page(noHistory,'sv',history).includes('inga artiklar i det här ämnet'));
assert(page(noHistory,'en',history,null,'zzz').includes('Try another search'));
assert(!page(noHistory,'sv').includes('nytimes.com'),'The footer lists only publishers in the edition');
assert(page({...initial,stories:initial.stories.slice(0,1)},'sv').includes('1 artikel · 1 källa'));

const entries=new Map([['briefing/current.json',JSON.stringify(legacy)]]);
let puts=0,failAt=null;
const env={BRIEFING_WRITE_TOKEN:'test-writer',BUCKET:{get:async key=>entries.has(key)?{text:async()=>entries.get(key),json:async()=>JSON.parse(entries.get(key))}:null,put:async(key,value)=>{if(key===failAt)throw Error('Simulated storage failure');entries.set(key,value);puts++;}}};
const req=(path='/',init={})=>new Request('https://example.test'+path,init);
let response=await worker.fetch(req(),env);assert.equal(response.headers.get('content-language'),'sv');
response=await worker.fetch(req('/?lang=en'),env);assert(response.headers.get('set-cookie').includes('wb_lang=en;'));assert.equal(response.headers.get('content-language'),'en');
response=await worker.fetch(req('/',{headers:{cookie:'other=1; wb_lang=en'}}),env);assert.equal(response.headers.get('content-language'),'en');
response=await worker.fetch(req('/?lang=sv',{headers:{cookie:'wb_lang=en'}}),env);assert.equal(response.headers.get('content-language'),'sv');
response=await worker.fetch(req('/?lang=en&topic=4'),env);assert.equal(( (await response.text()).match(/<section id="topic-/g)||[]).length,1);
assert.equal((await worker.fetch(req('/api/briefing',{method:'PUT',body:JSON.stringify(initial)}),env)).status,403);
const put=d=>worker.fetch(req('/api/briefing',{method:'PUT',headers:{'X-World-Brief-Write-Token':'test-writer'},body:JSON.stringify(d)}),env);
const prior=entries.get('briefing/current.json');
response=await put(initial);assert.equal(response.status,200);assert.equal(entries.get('briefing/previous.json'),prior);
response=await worker.fetch(req('/api/briefing'),env);assert.deepEqual(await response.json(),initial);
const previous=entries.get('briefing/previous.json'),putCount=puts;assert.equal((await put(initial)).status,200);assert.equal(puts,putCount);assert.equal(entries.get('briefing/previous.json'),previous);
const broken=structuredClone(initial);broken.stories[0].url='http://insecure.test';assert.equal((await put(broken)).status,400);assert.equal(puts,putCount);
const changed=structuredClone(initial);changed.updatedAt='2026-10-09T14:00:00Z';
for(const key of ['briefing/previous.json','briefing/current.json']){failAt=key;assert.equal((await put(changed)).status,503);assert.equal(entries.get('briefing/current.json'),JSON.stringify(initial));}
failAt=null;
response=await worker.fetch(req('/api/briefing',{method:'HEAD'}),env);assert.equal(await response.text(),'');
console.log('Expanded bilingual edition, category filters, language preferences, source profiles, backups and failure preservation verified.');
