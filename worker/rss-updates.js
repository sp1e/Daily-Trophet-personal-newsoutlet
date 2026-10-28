import { collectFeeds, addPageImages } from './editorial-feeds.js';
import { valid } from './index.js';
import { categories } from './view.js';
import { recordEdition } from './archive.js';

export function stockholmSlot(timestamp) {
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'})
    .formatToParts(new Date(timestamp)).map(p=>[p.type,p.value]));
  return {day:parts.year+'-'+parts.month+'-'+parts.day,hour:Number(parts.hour)};
}
export function isRefreshHour(timestamp) {return [7,12,20].includes(stockholmSlot(timestamp).hour);}
export function excerpt(text) {
  const words=String(text).trim().split(/\s+/);
  return words.slice(0,40).join(' ')+(words.length>40?'…':'');
}
export const topicPlaces=15,publisherPlaces=8;
// One publisher fills at most 8 of a topic's 15 places while other publishers have items left;
// when they run out, the remaining places go back to it.
export function topicPool(items, category) {
  const rows=items.filter(s=>s.category===category),out=[],per=new Map();
  for(const s of rows){
    if(out.length>=topicPlaces)break;
    if((per.get(s.source)||0)>=publisherPlaces)continue;
    out.push(s);per.set(s.source,(per.get(s.source)||0)+1);
  }
  for(const s of rows){if(out.length>=topicPlaces)break;if(!out.includes(s))out.push(s);}
  return out;
}
export function makeEdition(items, previous, failures, now=Date.now()) {
  const prior=new Map((previous?.stories||[]).map(s=>[s.url,s]));
  const pools=categories.map(c=>topicPool(items,c));
  const selected=[];const seen=new Set();
  for(let i=0;i<topicPlaces;i++)for(const pool of pools) {
    const item=pool[i];if(!item||seen.has(item.url))continue;seen.add(item.url);
    const story={category:item.category,title:item.title,summary:excerpt(item.excerpt),
      source:item.source,url:item.url,date:item.date,type:'Feed item',access:'public-excerpt',
      accessSv:'Mediets flödesutdrag; hela artikeln har inte kontrollerats',feedPublishedAt:new Date(item.timestamp).toISOString(),...(item.lang?{lang:item.lang}:{}),
      // A story keeps the time it first entered an edition; one carried over from an edition without the field counts from that edition.
      firstSeen:prior.get(item.url)?.firstSeen||(prior.has(item.url)?previous.updatedAt:new Date(now).toISOString())};
    // A picture found on the article page earlier is kept, so each article page is fetched at most once.
    const pictured=item.image?item:prior.get(item.url)?.image?prior.get(item.url):{};
    for(const key of ['image','imageCredit','imageAlt'])if(pictured[key])story[key]=pictured[key];
    if(prior.get(item.url)?.coverage)story.coverage=prior.get(item.url).coverage;
    selected.push(story);
  }
  const count=Object.fromEntries(categories.map(c=>[c,selected.filter(s=>s.category===c).length]));
  const shortages=categories.filter(c=>count[c]<10).map(c=>c+' ('+count[c]+')').join(', ');
  const sourceNote='RSS-only edition: publisher headlines and short feed excerpts in their original language. Dates come from publishers’ feeds. Full articles have not been verified. Topic labels follow feed sections; coverage is not comprehensive. No AI summaries or translations are generated. Existing expanded summaries may remain on matching articles. '+(shortages?'Fewer than 10 items: '+shortages+'. ':'')+'Unavailable feeds: '+failures.length+'.';
  const sourceNoteSv='RSS-utgåva: mediets rubriker och korta flödesutdrag på originalspråket. Datum hämtas från mediets flöde. Hela artiklar har inte verifierats. Ämnen följer flödets avdelning; urvalet är inte heltäckande. Inga AI-sammanfattningar eller översättningar skapas. Befintliga längre sammanfattningar kan finnas kvar för samma artikel. '+(shortages?'Färre än tio artiklar: '+shortages+'. ':'')+'Otillgängliga flöden: '+failures.length+'.';
  const edition={edition:stockholmSlot(now).day,updatedAt:new Date(now).toISOString(),
    mode:'rss',sourceNote,sourceNoteSv,stories:selected};
  if(new Set(selected.map(s=>s.source)).size<3||!valid(edition))throw Error('Insufficient valid feed coverage');
  if(new TextEncoder().encode(JSON.stringify(edition)).length>500000)throw Error('Edition exceeds size limit');
  return edition;
}
const metadata={httpMetadata:{contentType:'application/json'}};
export async function refreshFeeds(env,fetcher=fetch,now=Date.now(),scheduled=false) {
  const local=stockholmSlot(now),slot=local.day+'-'+local.hour;
  if(scheduled) {
    const marker=await env.BUCKET.get('editorial/last-slot.json');
    if(marker&&(await marker.json()).slot===slot)return {skipped:true,slot};
  }
  const stored=await env.BUCKET.get('briefing/current.json');
  const previous=stored?await stored.json():null;
  try {
    const {items,errors}=await collectFeeds(fetcher,now);
    let next=makeEdition(items,previous,errors,now);
    const pictures=await addPageImages(next.stories,fetcher);
    const pictured={...next,stories:pictures.stories};
    if(valid(pictured)&&new TextEncoder().encode(JSON.stringify(pictured)).length<=500000)next=pictured;
    if(previous&&Date.parse(previous.updatedAt)>now)return {skipped:true,reason:'newer-edition'};
    if(previous)await env.BUCKET.put('briefing/previous.json',JSON.stringify(previous),metadata);
    const saved=await env.BUCKET.put('briefing/current.json',JSON.stringify(next),{
      ...metadata,onlyIf:stored?{etagMatches:stored.etag}:{etagDoesNotMatch:'*'}});
    if(saved===null)return {skipped:true,reason:'concurrent-update'};
    // The archive is an index next to the edition; failing to update it leaves the edition published.
    try{await recordEdition(env.BUCKET,next);}catch(e){console.error('Archive: the day index could not be updated',e.message);}
    const status={mode:'rss',status:'success',updatedAt:next.updatedAt,stories:next.stories.length,
      sources:new Set(next.stories.map(s=>s.source)).size,feedErrors:errors,
      pageImages:{attempted:pictures.attempted,found:pictures.found,errors:pictures.errors},
      schedule:'07:00, 12:00, 20:00 Europe/Stockholm',aiCalls:0};
    await env.BUCKET.put('editorial/status.json',JSON.stringify(status),metadata);
    if(scheduled)await env.BUCKET.put('editorial/last-slot.json',JSON.stringify({slot}),metadata);
    console.log('RSS refresh',status.stories,'stories;',errors.length,'feed failures');
    return status;
  } catch(e) {
    await env.BUCKET.put('editorial/status.json',JSON.stringify({mode:'rss',status:'failed',
      attemptedAt:new Date(now).toISOString(),lastEditionAt:previous?.updatedAt||null,
      reason:e.message,aiCalls:0}),metadata);
    throw e;
  }
}
