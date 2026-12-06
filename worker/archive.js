// A daily index of every edition: headline, publisher, url, topic and when the story first appeared.
// It keeps no excerpts or pictures, only what a list of links needs. One R2 file per Stockholm day.
import {categories} from './view.js';
export const archiveDays=7,dayLimit=600;
const asJson={httpMetadata:{contentType:'application/json'}};
const dayKey=day=>`briefing/archive/${day}.json`;

export function stockholmDay(timestamp) {
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'})
    .formatToParts(new Date(timestamp)).map(x=>[x.type,x.value]));
  return p.year+'-'+p.month+'-'+p.day;
}

// Adds an edition's new stories to the index for the Stockholm day it was published. A story already listed that day keeps its entry.
// The write is conditional on the file read, so two editions stored at once cannot drop each other's rows; a lost race reads again.
export async function recordEdition(bucket,data) {
  const day=stockholmDay(Date.parse(data.updatedAt)),key=dayKey(day);
  for(let attempt=0;attempt<3;attempt++){
    const stored=await bucket.get(key);
    const rows=stored?(await stored.json()).stories:[],known=new Set(rows.map(r=>r.url));
    const added=data.stories.filter(s=>!known.has(s.url)).map(s=>({title:s.title,source:s.source,url:s.url,category:s.category,firstSeen:s.firstSeen||data.updatedAt}));
    if(stored&&!added.length)return {day,stories:rows.length,added:0};
    const stories=[...rows,...added].slice(-dayLimit);
    const onlyIf=stored?.etag?{etagMatches:stored.etag}:stored?undefined:{etagDoesNotMatch:'*'};
    const saved=await bucket.put(key,JSON.stringify({day,updatedAt:data.updatedAt,stories}),{...asJson,...(onlyIf?{onlyIf}:{})});
    if(saved!==null)return {day,stories:stories.length,added:added.length};
  }
  throw Error('The day index kept changing during the write');
}

const row=r=>r&&['title','source','url','category','firstSeen'].every(k=>typeof r[k]==='string')&&Number.isFinite(Date.parse(r.firstSeen))&&/^https:\/\//i.test(r.url)&&categories.includes(r.category);
// The last `days` Stockholm days, today included, newest first. A story listed on several days counts once, from its first appearance.
export async function readArchive(bucket,days=archiveDays,now=Date.now()) {
  const [y,m,d]=stockholmDay(now).split('-').map(Number);
  const wanted=Array.from({length:days},(_,i)=>new Date(Date.UTC(y,m-1,d-i)).toISOString().slice(0,10));
  // A day file that does not parse is skipped, so one bad write cannot hide the rest of the week. A failing read still fails.
  const files=await Promise.all(wanted.map(async day=>{const stored=await bucket.get(dayKey(day));if(!stored)return null;try{return await stored.json();}catch(e){console.error('Archive: skipped an unreadable day',dayKey(day),e.message);return null;}}));
  const first=new Map();
  for(const file of files)for(const r of file?.stories||[]){
    if(!row(r))continue;
    const seen=first.get(r.url);
    if(!seen||Date.parse(r.firstSeen)<Date.parse(seen.firstSeen))first.set(r.url,r);
  }
  return [...first.values()].sort((a,b)=>Date.parse(b.firstSeen)-Date.parse(a.firstSeen));
}

const fold=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const words=s=>fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// As in search_news, every query word must start a word, here in the headline or the publisher name.
export function searchArchive(rows,query='',topic=null) {
  const wanted=words(query).slice(0,12);
  return rows.filter(r=>(!topic||r.category===topic)&&(!wanted.length||wanted.every(w=>words(r.title+' '+r.source).some(h=>h.startsWith(w)))));
}
