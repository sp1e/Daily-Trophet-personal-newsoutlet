import assert from 'node:assert/strict';
import vm from 'node:vm';
import {palettes,tones,lookBoot,lookStyles,lookPanel,lookClient} from '../worker/look.js';
import {themeBoot,themeStyles} from '../worker/theme.js';
import client from '../worker/client.js';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';
import {topicPrefs,topicIds} from '../worker/view.js';

function luminance(hex){const rgb=hex.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (values[0]+.05)/(values[1]+.05)}

// Every preset accent reaches 7:1 on every background of its mode.
for(const [name,[day,night]] of Object.entries(palettes))for(const [tone,[dayBg,nightBg]] of Object.entries(tones)){
  assert(contrast(day,dayBg)>=7,`${name} day on ${tone}: ${contrast(day,dayBg).toFixed(2)}`);
  assert(contrast(night,nightBg)>=7,`${name} night on ${tone}: ${contrast(night,nightBg).toFixed(2)}`);
}
assert(themeBoot.endsWith(lookBoot)&&themeStyles.endsWith(lookStyles)&&client.endsWith(lookClient));

// The boot script reads wb_look_v1, sets the root attributes and keeps a custom colour readable.
function boot(saved,theme='light'){
  const props={},root={dataset:{theme},style:{setProperty(k,v){props[k]=v},removeProperty(k){delete props[k]}}};
  const storage={getItem:k=>k==='wb_look_v1'?saved:null,setItem(){}};
  const context={document:{documentElement:root},window:{addEventListener(){}},localStorage:storage};
  vm.runInNewContext(lookBoot,context);
  return {data:root.dataset,props,look:context.window.wbLook};
}
assert.deepEqual(boot(null).data,{theme:'light'});
assert.deepEqual(boot('not json').data,{theme:'light'});
assert.deepEqual(boot(JSON.stringify({palette:'hav',tone:'varm',text:'xl',images:'off',motion:'off'})).data,{theme:'light',palette:'hav',tone:'varm',text:'xl',images:'off',reduce:'motion'});
assert.deepEqual(boot(JSON.stringify({palette:'<script>',tone:'x',text:'huge'})).data,{theme:'light'},'Unknown values are ignored');
assert.deepEqual(boot(JSON.stringify({palette:'egen',custom:'red'})).data,{theme:'light'},'A custom colour must be a hex colour');
for(const [custom,theme,bg] of [['#ffdd00','light','f7f8f7'],['#ff2200','light','f7f8f7'],['#0a0a40','dark','141817'],['#123456','dark','141817']]){
  const {data,props}=boot(JSON.stringify({palette:'egen',custom}),theme);
  assert.equal(data.palette,'egen');
  assert(contrast(props['--accent'].slice(1),bg)>=7,`${custom} in ${theme}: ${props['--accent']}`);
  assert(contrast(props['--accent'].slice(1),props['--on-accent']==='#fff'?'ffffff':'111111')>=4.5,`${custom} label colour`);
}

// The panel sits on the front and topic pages in both languages, with a name for every control.
for(const lang of ['sv','en']){
  const html=await (await worker.fetch(new Request(`https://example.test/?lang=${lang}&topic=10`),{})).text();
  assert(html.includes('data-look')&&html.includes(lang==='sv'?'Mina ämnen':'My topics'));
  assert(html.includes(lang==='sv'?'Anpassa utseendet':'Customise the look'));
}
const panel=lookPanel('sv');
assert.equal((panel.match(/<fieldset/g)||[]).length,6);
assert((panel.match(/type="radio"/g)||[]).length===3+7+3+3+2+2);
for(const name of ['Normal','Större','Störst','Egen färg','Välj egen färg'])assert(panel.includes(`aria-label="${name}"`),name);
// Settings apply on the article page as well.
const article=await (await worker.fetch(new Request('https://example.test/article?'+new URLSearchParams({lang:'sv',url:initial.stories[0].url})),{})).text();
assert(article.includes(lookBoot)&&article.includes(lookStyles));
// My topics: the wb_topics cookie orders the topic list and hides topics from the overview.
assert.deepEqual(topicPrefs(''),{order:[],hidden:[]});
assert.deepEqual(topicPrefs('a=1; wb_topics=10.12.99.10_3.5; b=2'),{order:[10,12],hidden:[3]},'Unknown and repeated IDs are dropped');
assert.deepEqual(topicPrefs('wb_topics=<script>'),{order:[],hidden:[]});
assert.deepEqual(topicPrefs('wb_topics=_'+Object.values(topicIds).join('.')).hidden,[],'Hiding every topic hides none');
const mine=async(query,cookie)=>(await worker.fetch(new Request('https://example.test/?lang=sv'+query,{headers:{cookie}}),{})).text();
const ordered=await mine('','wb_topics=10.12_3'),plain=await mine('','');
const at=c=>ordered.indexOf(`data-unread-category="${c}"`);
assert(at('Sweden')>0&&at('Sweden')<at('Health')&&at('Health')<at('Technology'),'Chosen topics lead the list');
assert.equal(at('Geopolitics'),-1,'A hidden topic leaves the topic list');
assert(!ordered.includes('id="topic-3"')&&ordered.includes('id="topic-10"'));
assert(ordered.indexOf('id="topic-10"')<ordered.indexOf('id="topic-0"'),'Sections follow the chosen order');
assert(ordered.includes('Ett ämne är dolt i översikten.')&&ordered.includes('href="#anpassa" data-open-look'));
const articleHref=s=>('/article?'+new URLSearchParams({url:s.url,lang:'sv'})).replace(/&/g,'&amp;');
const geo=initial.stories.filter(s=>s.category==='Geopolitics');
assert(geo.length&&geo.every(s=>!ordered.includes(articleHref(s))),'Hidden stories leave the overview');
assert(geo.some(s=>plain.includes(articleHref(s))));
assert(/<input type="checkbox" name="topic" value="3"><span>/.test(ordered)&&/<input type="checkbox" name="topic" value="10" checked>/.test(ordered));
const hiddenPage=await mine('&topic=3','wb_topics=_3');
assert(hiddenPage.includes('id="topic-3"')&&hiddenPage.includes('data-unread-category="Geopolitics"'),'A hidden topic still opens from a link');
assert(!plain.includes('class="hidden-topics"')&&plain.indexOf('data-unread-category="Technology"')<plain.indexOf('data-unread-category="Sweden"'));
// The client keeps topic ticks out of the look settings, and saving writes a scoped cookie.
assert(lookClient.includes("if (event.target.name === 'topic') return;"));
assert(lookClient.includes("'; Path=/; SameSite=Lax; Secure; Max-Age='"));
const resetHandler=lookClient.slice(lookClient.indexOf("form.addEventListener('reset'"),lookClient.indexOf('// My topics:'));
assert(/wb_topics=\/\.test\(document\.cookie\)\) saveTopics\(true\)/.test(resetHandler),'Reset also clears My topics');
console.log('Look checks passed');
