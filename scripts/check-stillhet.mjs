import assert from 'node:assert/strict';
import {page} from '../worker/view.js';
import initial from '../worker/initial.js';
import worker from '../worker/index.js';
import styles from '../worker/styles.js';
import {themeStyles} from '../worker/theme.js';
for(const lang of ['sv','en']){
 const response=await worker.fetch(new Request('https://test.example/?'+new URLSearchParams({lang,q:initial.stories[0].source})),{});
 assert.equal(response.status,200);
 const html=await response.text();
 assert(html.includes('data-design="stillhet"'));
 const urls=[...html.matchAll(/<article data-story-url="([^"]+)"/g)].map(x=>x[1]);
 assert(urls.length>0);
 for(const url of urls){const story=initial.stories.find(s=>s.url===url.replace(/&amp;/g,'&'));assert(story);assert([story.title,story.summary,story.sv?.title,story.sv?.summary,story.source].join(' ').toLowerCase().includes(initial.stories[0].source.toLowerCase()));}
 assert(html.includes('q='+encodeURIComponent(initial.stories[0].source)));
 const empty=page(initial,lang,null,null,'<no matching story>');
 assert(empty.includes('class="empty-results"'));
 assert(!empty.includes('value="<no matching story>"'));
 assert(!empty.includes('<article data-story-url='));
}
function rgb(hex){return hex.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)}
function lum(hex){const [r,g,b]=rgb(hex);return .2126*r+.7152*g+.0722*b}
function contrast(a,b){const [x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);return (x+.05)/(y+.05)}
for(const [name,css] of [['light',styles],['dark',themeStyles]]){
 const tokens=Object.fromEntries([...css.matchAll(/--([\w-]+):#([0-9a-f]{3,6})(?=[;}])/g)].map(([,k,v])=>[k,v.length===3?v.split('').map(c=>c+c).join(''):v]));
 for(const [fg,bg] of [['ink','bg'],['soft','bg'],['summary','bg'],['accent','bg'],['soft','muted'],['ink','surface'],['on-accent','accent']])assert(contrast(tokens[fg],tokens[bg])>=4.5,`${name} ${fg}/${bg}`);
}
console.log('Stillhet: real-edition search, escaped empty state, preserved language links and shared light/dark contrast verified.');
