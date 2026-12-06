import assert from 'node:assert/strict';
import { handleRequest } from '../worker/cloudflare.js';
import { refreshFeeds, isRefreshHour, stockholmSlot, excerpt, makeEdition, topicPool } from '../worker/rss-updates.js';
import { stockholmDay } from '../worker/archive.js';
import { feeds, parseFeed, allowedUrl, collectFeeds, pageImageFromHead, pageImageLimit, addPageImages } from '../worker/editorial-feeds.js';
import { page, topicIds } from '../worker/view.js';
import initial from '../worker/initial.js';
const now=Date.parse('2026-10-25T11:00:00Z');
const data=new Map(); let revision=0, writes=0;
const env={BRIEFING_WRITE_TOKEN:'test-only-secret',BUCKET:{
  async get(key) { const row=data.get(key);return row?{etag:row.etag,text:async()=>row.value,json:async()=>JSON.parse(row.value)}:null; },
  async put(key,value,options={}) {
    const row=data.get(key);
    if(options.onlyIf?.etagMatches&&options.onlyIf.etagMatches!==row?.etag)return null;
    if(options.onlyIf?.etagDoesNotMatch==='*'&&row)return null;
    const etag=String(++revision);data.set(key,{value,etag});writes++;return {etag};
  }
}};
await env.BUCKET.put('briefing/current.json',JSON.stringify(initial));
const xml=(feed,i)=>'<rss><channel>'+Array.from({length:3},(_,j)=>'<item><title>Publisher &amp; story '+i+' '+j+'</title><link>https://'+feed.hosts[0]+'/news/story-'+i+'-'+j+'</link><pubDate>'+new Date(now-3600000).toUTCString()+'</pubDate>'+(j?'':'<media:thumbnail width="800" url="https://media.'+feed.imageHosts[0]+'/img/'+i+'.jpg"/>')+'<description><![CDATA[<p>This is a publisher excerpt with enough detail to explain the headline and its source without generating any new text.</p><script>bad()</script>]]></description></item>').join('')+'</channel></rss>';
const head=(feed,path)=>'<html><head><meta property="og:image:alt" content="Alt &amp; text"><meta content="https://www.'+feed.imageHosts[0]+'/wp-content/uploads'+path+'.jpg?resize=1920%2C1440" property="og:image"></head><body>'+'x'.repeat(1000)+'</body></html>';
const pageFetches=[];
const fetcher=async url=>{
  const i=feeds.findIndex(f=>f.url===url);
  if(i!==-1)return new Response(xml(feeds[i],i));
  // Article pages may be fetched only for feeds without pictures, on their own hosts and without query strings.
  const u=new URL(url),feed=feeds.find(f=>f.pageImages&&allowedUrl(url,f.hosts));
  assert.ok(feed,'Only configured feeds and article pages of picture-less feeds may be fetched: '+url);
  assert.equal(u.search,'');pageFetches.push(url);
  return new Response(head(feed,u.pathname),{headers:{'content-type':'text/html; charset=utf-8'}});
};
const parsed=parseFeed(xml(feeds[0],0),feeds[0],now);
assert.equal(parsed.length,3);assert.match(parsed[0].title,/Publisher & story/);
assert.ok(!parsed[0].excerpt.includes('bad()'));
const encoded=xml(feeds[0],0).replaceAll('<![CDATA[','').replaceAll(']]>','')
  .replaceAll('<p>','&lt;p&gt;').replaceAll('</p>','&lt;/p&gt;')
  .replaceAll('<script>','&lt;script&gt;').replaceAll('</script>','&lt;/script&gt;');
const encodedItems=parseFeed(encoded,feeds[0],now);
assert.equal(encodedItems[0].excerpt,parsed[0].excerpt,'Encoded markup and CDATA must produce identical plain excerpts');
assert.ok(!encodedItems[0].excerpt.includes('<p>'));
assert.equal(allowedUrl('https://bbc.com.evil.test/x',feeds[0].hosts),false);
assert.equal(allowedUrl('https://user:pass@bbc.com/x',feeds[0].hosts),false);
assert.equal(allowedUrl('http://bbc.com/x',feeds[0].hosts),false);
assert.throws(()=>parseFeed('<!DOCTYPE x><rss/>',feeds[0],now));
assert.equal(parseFeed(xml(feeds[0],0),feeds[0],now+72*3600000).length,0);
const history=feeds.filter(f=>f.category==='History & Archaeology');
assert.ok(history.length>=3,'History & Archaeology needs more than one publisher feed');
assert.equal(parseFeed(xml(history[0],0),history[0],now+5*24*3600000).length,3,'History & Archaeology accepts items up to seven days old');
assert.equal(parseFeed(xml(history[0],0),history[0],now+8*24*3600000).length,0);
const ajz=feeds.find(f=>f.source==='Al Jazeera'),artnews=feeds.find(f=>f.source==='ARTnews');
assert.deepEqual(pageImageFromHead(head(ajz,'/a'),ajz.imageHosts),{image:'https://www.aljazeera.com/wp-content/uploads/a.jpg?w=800',imageAlt:'Alt & text'});
assert.equal(pageImageFromHead('<meta property="og:image" content="https://www.artnews.com/x.jpg?w=1024">',artnews.imageHosts).image,'https://www.artnews.com/x.jpg?w=1024');
for(const bad of ['https://evil.test/a.jpg','http://www.artnews.com/a.jpg','https://artnews.com.evil.test/a.jpg','https://www.artnews.com/uploads/DefaultImage@2x.jpg','javascript:alert(1)'])
  assert.equal(pageImageFromHead('<meta property="og:image" content="'+bad+'">',artnews.imageHosts).image,undefined,'Page pictures load only over HTTPS from the feed’s image hosts and skip house pictures');
assert.deepEqual(pageImageFromHead('<meta name="description" content="none">',artnews.imageHosts),{});
const unpictured=[{source:'ARTnews',category:'Art',url:'https://www.artnews.com/a/?x=1'},{source:'BBC News',category:'Science',url:'https://www.bbc.com/news/a'}];
const redirected=await addPageImages(unpictured,async()=>new Response(null,{status:302,headers:{location:'https://evil.test/a'}}));
assert.equal(redirected.attempted,1,'Only feeds without pictures fetch article pages');assert.equal(redirected.found,0);
assert.match(redirected.errors[0].error,/Unapproved/);assert.deepEqual(redirected.stories,unpictured);
const bbc=feeds.find(f=>f.source==='BBC News'),guardian=feeds.find(f=>f.source==='The Guardian');
const pictured=(feed,media)=>parseFeed('<rss><channel><item><title>Pictured story</title><link>https://'+feed.hosts[0]+'/news/pictured</link><pubDate>'+new Date(now-3600000).toUTCString()+'</pubDate><description>This is a publisher excerpt with enough detail to explain the headline and its source.</description>'+media+'</item></channel></rss>',feed,now)[0];
assert.equal(pictured(bbc,'<media:thumbnail width="240" height="135" url="https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/a.jpg"/>').image,'https://ichef.bbci.co.uk/ace/standard/800/cpsprodpb/a.jpg');
assert.equal(pictured(bbc,'<media:thumbnail width="240" height="135" url="https://ichef.bbci.co.uk/images/ic/240x135/p0pjwm9g.jpg"/>').image,'https://ichef.bbci.co.uk/images/ic/976xn/p0pjwm9g.jpg');
const widest=pictured(guardian,'<media:content width="140" url="https://i.guim.co.uk/img/a.jpg?width=140"><media:credit>Photograph: A</media:credit></media:content><media:content width="700" url="https://i.guim.co.uk/img/a.jpg?width=700"><media:credit>Photograph: B</media:credit></media:content>');
assert.equal(widest.image,'https://i.guim.co.uk/img/a.jpg?width=700');assert.equal(widest.imageCredit,'Photograph: B');
for(const bad of ['https://evil.test/a.jpg','http://i.guim.co.uk/a.jpg','https://guim.co.uk.evil.test/a.jpg','javascript:alert(1)'])
  assert.equal(pictured(guardian,'<media:content width="700" url="'+bad+'"/>').image,undefined,'Pictures load only over HTTPS from the feed’s own image hosts');
assert.equal(pictured(guardian,'<media:content medium="video" width="700" url="https://i.guim.co.uk/v.mp4"/>').image,undefined);
assert.equal(pictured(guardian,'').image,undefined);
assert.equal(excerpt('word '.repeat(100)).split(' ').length,40);
assert.equal(isRefreshHour(Date.parse('2026-07-01T05:00:00Z')),true);
assert.equal(isRefreshHour(Date.parse('2026-07-01T06:00:00Z')),false);
assert.equal(isRefreshHour(Date.parse('2026-12-01T06:00:00Z')),true);
assert.equal(isRefreshHour(Date.parse('2026-12-01T05:00:00Z')),false);
assert.equal(stockholmSlot(Date.parse('2026-10-25T06:00:00Z')).hour,7);
const status=await refreshFeeds(env,fetcher,now,true);
assert.equal(status.status,'success');assert.equal(status.aiCalls,0);
assert.equal((await env.BUCKET.get('briefing/previous.json')).etag!==undefined,true);
const edition=await (await env.BUCKET.get('briefing/current.json')).json();
const archived=await (await env.BUCKET.get('briefing/archive/'+stockholmDay(now)+'.json')).json();
assert.deepEqual(archived.stories.map(r=>r.url),edition.stories.map(s=>s.url),'The refresh adds the edition to the archive index');
assert.equal(edition.mode,'rss');assert.ok(edition.stories.every(s=>s.type==='Feed item'&&!s.sv));
assert.equal(new Set(edition.stories.map(s=>s.url)).size,edition.stories.length);
assert.ok(edition.stories.some(s=>s.image)&&edition.stories.every(s=>!s.image||feeds.some(f=>f.source===s.source&&allowedUrl(s.image,f.imageHosts))));
assert.ok(pageFetches.length>0&&pageFetches.length<=pageImageLimit,'Article page fetches are bounded per refresh');
assert.equal(status.pageImages.attempted,pageFetches.length);assert.equal(status.pageImages.found,pageFetches.length);
const fromPage=edition.stories.filter(s=>s.image?.includes('/wp-content/uploads/news/'));
assert.equal(fromPage.length,pageFetches.length);assert.ok(fromPage.every(s=>s.imageAlt==='Alt & text'&&!s.imageCredit));
assert.equal(edition.stories.filter(s=>s.category==='History & Archaeology').length,9,'Three History & Archaeology feeds fill the topic');
assert.equal((await refreshFeeds(env,()=>{throw Error('Duplicate fetch');},now,true)).skipped,true);
const fetchedOnce=new Set(pageFetches);
await refreshFeeds(env,fetcher,now+3600000);
assert.ok(pageFetches.slice(fetchedOnce.size).every(u=>!fetchedOnce.has(u)),'Pictures found on an article page are kept, not fetched again');
const kept=await (await env.BUCKET.get('briefing/current.json')).json();
assert.ok(fromPage.every(s=>kept.stories.find(k=>k.url===s.url)?.image===s.image));
assert.ok(edition.stories.every(s=>s.firstSeen===edition.updatedAt),'Every story in the first RSS edition is new');
assert.ok(kept.updatedAt!==edition.updatedAt&&kept.stories.every(s=>s.firstSeen===edition.updatedAt),'A story carried over keeps its firstSeen');
const asItems=e=>e.stories.map(s=>({source:s.source,category:s.category,url:s.url,title:s.title,excerpt:s.summary,date:s.date,timestamp:Date.parse(s.feedPublishedAt)}));
const carried=makeEdition(asItems(kept),{...kept,stories:kept.stories.map(({firstSeen,...s})=>s)},[],now+7200000);
assert.ok(carried.stories.every(s=>s.firstSeen===kept.updatedAt),'Stories from an edition without firstSeen count from that edition');
const feedItem=(source,i)=>({source,category:'AI',url:`https://${source.toLowerCase()}.test/ai/${i}`,timestamp:now-i*60000});
const spread=(a,b)=>{const pool=topicPool([...Array.from({length:a},(_,i)=>feedItem('A',i)),...Array.from({length:b},(_,i)=>feedItem('B',i))],'AI');return [pool.length,pool.filter(s=>s.source==='A').length,pool.filter(s=>s.source==='B').length];};
assert.deepEqual(spread(20,7),[15,8,7],'One publisher fills at most 8 of 15 places while others have items');
assert.deepEqual(spread(20,3),[15,12,3],'Places go back to the large publisher when the others run out');
assert.deepEqual(spread(20,0),[15,15,0]);
// A third publisher listed last gets its share too (SVT utrikes after The Guardian and Al Jazeera in Geopolitics).
const three=topicPool([...Array.from({length:20},(_,i)=>feedItem('A',i)),...Array.from({length:20},(_,i)=>feedItem('B',i)),...Array.from({length:30},(_,i)=>feedItem('C',i))],'AI');
assert.deepEqual(['A','B','C'].map(p=>three.filter(s=>s.source===p).length),[5,5,5],'Publishers take turns');
assert.deepEqual(three.slice(0,3).map(s=>s.source),['A','B','C']);
assert.deepEqual(three.filter(s=>s.source==='C').map(s=>s.url),Array.from({length:5},(_,i)=>`https://c.test/ai/${i}`),'Each publisher keeps its feed order');
const emptyHistory={...kept,stories:kept.stories.filter(s=>s.category!=='History & Archaeology')};
assert.match(page(emptyHistory,'en',String(topicIds['History & Archaeology'])),/only include articles from the last 7 days/);
assert.match(page(emptyHistory,'sv',String(topicIds['History & Archaeology'])),/från de senaste 7 dagarna/);
assert.match(page({...kept,stories:kept.stories.filter(s=>s.category!=='AI')},'en',String(topicIds.AI)),/only include articles from the last 48 hours/);
const current=data.get('briefing/current.json').value;
await assert.rejects(refreshFeeds(env,async()=>new Response('unavailable',{status:503}),now+3600000));
assert.equal(data.get('briefing/current.json').value,current);
const hostile=await collectFeeds(async()=>new Response(null,{status:302,headers:{location:'http://127.0.0.1/private'}}),now);
assert.equal(hostile.items.length,0);assert.equal(hostile.errors.length,feeds.length);
const url=edition.stories[0].url;
const savedFetch=globalThis.fetch;
globalThis.fetch=()=>{throw Error('Queue must not make network requests');};
try {
  const post=()=>handleRequest(new Request('https://example.com/api/comparison-request',{method:'POST',body:JSON.stringify({url})}),env);
  assert.equal((await post()).status,202);const count=writes;
  assert.equal((await post()).status,202);assert.equal(writes,count);
  const headers={'X-World-Brief-Write-Token':env.BRIEFING_WRITE_TOKEN};
  const queue=await handleRequest(new Request('https://example.com/api/comparison-requests',{headers}),env);
  assert.equal(queue.status,200);assert.equal((await queue.json()).requests[0].url,url);
  assert.equal((await handleRequest(new Request('https://example.com/api/comparison-requests'),env)).status,403);
  assert.equal((await handleRequest(new Request('https://example.com/api/editorial/refresh',{method:'POST'}),env)).status,403);
} finally {globalThis.fetch=savedFetch;}
// One unbroken excerpt cannot push a summary past the 2,500-character limit and sink the edition.
assert.ok(excerpt('x'.repeat(3000)).length<=2500);
// The public status shows counts, never error messages; without storage it answers 503.
data.set('editorial/status.json',{value:JSON.stringify({mode:'rss',status:'failed',attemptedAt:'2026-10-25T11:00:00Z',reason:'internal https://10.0.0.1/secret',feedErrors:[{error:'x'}],pageImages:{attempted:2,found:1,errors:[{error:'y'}]}}),etag:'s'});
const publicStatus=await (await handleRequest(new Request('https://example.com/api/editorial/status'),env)).text();
assert.ok(!publicStatus.includes('10.0.0.1')&&!publicStatus.includes('"error"'));
assert.deepEqual(JSON.parse(publicStatus).pageImages,{attempted:2,found:1,errors:1});
assert.equal((await handleRequest(new Request('https://example.com/api/editorial/status'),{})).status,503);
// A refresh that loses the race for current.json leaves previous.json alone.
const before=data.get('briefing/previous.json').value;
const racing={...env,BUCKET:{...env.BUCKET,async put(key,value,options={}){if(key==='briefing/current.json')return null;return env.BUCKET.put(key,value,options);}}};
assert.equal((await refreshFeeds(racing,fetcher,now+7200000)).reason,'concurrent-update');
assert.equal(data.get('briefing/previous.json').value,before);
console.log('RSS checks passed: feed isolation, sanitization, freshness and topic windows, image hosts, bounded article-page pictures, DST schedule, backups, failure retention, idempotency, and local authenticated request queue.');
