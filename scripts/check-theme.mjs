import assert from 'node:assert/strict';
import vm from 'node:vm';
import {themeBoot,themeClient,themeStyles} from '../worker/theme.js';
import worker from '../worker/index.js';
import initial from '../worker/initial.js';

function browser({saved=null,dark=false,lang='sv',restricted=false}={}) {
  const root={lang,dataset:{}},label={textContent:''},attributes={},events={},windowEvents={};
  const system={matches:dark,addEventListener(_,handler){this.changed=handler}};
  const button={hidden:true,setAttribute(k,v){attributes[k]=v},querySelector(){return label},addEventListener(k,v){events[k]=v}};
  const storage={getItem(){if(restricted)throw Error('Storage blocked');return saved},setItem(k,v){assert.equal(k,'wb_theme_v1');if(restricted)throw Error('Storage blocked');saved=v}};
  const context={document:{documentElement:root,querySelector(){return button}},window:{matchMedia(){return system},addEventListener(k,v){windowEvents[k]=v}},localStorage:storage};
  vm.runInNewContext(themeBoot,context);
  const firstPaint=root.dataset.theme;
  vm.runInNewContext(themeClient,context);
  return {root,label,attributes,button,system,firstPaint,click:()=>events.click(),saved:()=>saved,external(value){saved=value;windowEvents.storage({key:'wb_theme_v1'})}};
}
const device=browser({dark:true});
assert.equal(device.firstPaint,'dark');assert.equal(device.root.dataset.theme,'dark');assert.equal(device.label.textContent,'Dagläge');assert.equal(device.attributes['aria-pressed'],'true');assert.equal(device.button.hidden,false);
device.system.matches=false;device.system.changed();assert.equal(device.root.dataset.theme,'light');
device.click();assert.equal(device.root.dataset.theme,'dark');assert.equal(device.saved(),'dark');
device.system.matches=true;device.system.changed();assert.equal(device.root.dataset.theme,'dark');
device.click();assert.equal(device.saved(),'light');assert.equal(device.attributes['aria-label'],'Aktivera nattläge');
const nextPage=browser({saved:device.saved(),dark:true,lang:'en'});
assert.equal(nextPage.firstPaint,'light');assert.equal(nextPage.label.textContent,'Night mode');
nextPage.external('dark');assert.equal(nextPage.root.dataset.theme,'dark');assert.equal(nextPage.label.textContent,'Day mode');
nextPage.external(null);nextPage.system.matches=false;nextPage.system.changed();assert.equal(nextPage.root.dataset.theme,'light');
const blocked=browser({restricted:true,dark:true});blocked.click();assert.equal(blocked.root.dataset.theme,'light');blocked.click();assert.equal(blocked.root.dataset.theme,'dark');
assert.equal(browser({saved:'unexpected',dark:true}).firstPaint,'dark');

for(const lang of ['sv','en'])for(const path of ['/?lang='+lang,'/article?'+new URLSearchParams({lang,url:initial.stories[0].url})]){
  const response=await worker.fetch(new Request('https://example.test'+path),{});
  assert.equal(response.status,200);
  const html=await response.text();
  assert.equal((html.match(/class="theme-toggle"/g)||[]).length,1);
  assert(html.indexOf('<script>'+themeBoot)<html.indexOf('<style>'));
  assert(html.includes(themeStyles));assert(html.includes(themeClient));
  assert(html.includes(lang==='sv'?'Aktivera nattläge':'Enable night mode'));
}

// WCAG normal-text contrast for the dark reading and interactive surfaces.
function luminance(hex){const rgb=hex.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (values[0]+.05)/(values[1]+.05)}
for(const [foreground,background] of [['f0f2ee','141817'],['abb7b0','141817'],['cdd5cf','141817'],['b9e1ca','141817'],['f0f2ee','202622'],['10251c','b9e1ca'],['abb7b0','2b3830']])assert(contrast(foreground,background)>=4.5,foreground+' / '+background);
console.log('Theme first paint, system changes, explicit persistence, cross-tab/language navigation, storage restrictions, both page templates and dark text contrast verified.');
