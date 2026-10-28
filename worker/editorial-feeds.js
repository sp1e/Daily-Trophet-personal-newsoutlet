import { XMLParser } from 'fast-xml-parser';
import { parseHTML } from 'linkedom';
import { feedWindowHours } from './view.js';

export const feeds = [
  ['BBC News','Technology','https://feeds.bbci.co.uk/news/technology/rss.xml',['bbc.com','bbc.co.uk'],['bbci.co.uk']],
  ['BBC News','Science','https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',['bbc.com','bbc.co.uk'],['bbci.co.uk']],
  ['BBC News','Geopolitics','https://feeds.bbci.co.uk/news/world/rss.xml',['bbc.com','bbc.co.uk'],['bbci.co.uk']],
  ['The Guardian','Technology','https://www.theguardian.com/uk/technology/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','Science','https://www.theguardian.com/science/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','AI','https://www.theguardian.com/technology/artificialintelligenceai/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','War reports','https://www.theguardian.com/world/ukraine/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','Geopolitics','https://www.theguardian.com/world/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','Art','https://www.theguardian.com/artanddesign/rss',['theguardian.com'],['guim.co.uk']],
  ['The Guardian','History & Archaeology','https://www.theguardian.com/science/archaeology/rss',['theguardian.com'],['guim.co.uk']],
  ['Smithsonian Magazine','History & Archaeology','https://www.smithsonianmag.com/rss/history/',['smithsonianmag.com'],['cdn-si-edu.com']],
  ['Archaeology Magazine','History & Archaeology','https://archaeology.org/feed/',['archaeology.org'],['archaeology.org'],{pageImages:true}],
  ['Ars Technica','Technology','https://feeds.arstechnica.com/arstechnica/index',['arstechnica.com'],['arstechnica.net','arstechnica.com']],
  ['Science News','Science','https://www.sciencenews.org/feed',['sciencenews.org'],['sciencenews.org']],
  ['ARTnews','Art','https://www.artnews.com/feed/',['artnews.com'],['artnews.com'],{pageImages:true}],
  ['Al Jazeera','Geopolitics','https://www.aljazeera.com/xml/rss/all.xml',['aljazeera.com'],['aljazeera.com'],{pageImages:true}],
  ['Ars Technica','AI','https://arstechnica.com/ai/feed/',['arstechnica.com'],['arstechnica.net','arstechnica.com']],
  ['TechCrunch','AI','https://techcrunch.com/category/artificial-intelligence/feed/',['techcrunch.com'],['techcrunch.com'],{pageImages:true}],
  ['The Kyiv Independent','War reports','https://kyivindependent.com/news-archive/rss/',['kyivindependent.com'],['kyivindependent.com']],
  ['Ukrainska Pravda','War reports','https://www.pravda.com.ua/eng/rss/view_news/',['pravda.com.ua'],['pravda.com.ua']],
  ['SVT Nyheter','Geopolitics','https://www.svt.se/nyheter/utrikes/rss.xml',['svt.se'],['svtstatic.se'],{pageImages:true,lang:'sv'}],
  ['Computer Sweden','Technology','https://computersweden.se/feed/',['computersweden.se'],['computersweden.se'],{lang:'sv'}],
  ['The Hacker News','Cybersecurity','https://feeds.feedburner.com/TheHackersNews',['thehackernews.com'],['blogger.googleusercontent.com']],
  ['BleepingComputer','Cybersecurity','https://www.bleepingcomputer.com/feed/',['bleepingcomputer.com'],['bleepstatic.com'],{pageImages:true}],
  ['The Record','Cybersecurity','https://therecord.media/feed',['therecord.media'],['therecord.media'],{pageImages:true}],
  ['NASA','Space','https://www.nasa.gov/news-release/feed/',['nasa.gov'],['nasa.gov'],{pageImages:true}],
  ['Universe Today','Space','https://www.universetoday.com/rss.xml',['universetoday.com'],['universetoday.com'],{pageImages:true}],
  ['The Guardian','Health','https://www.theguardian.com/society/health/rss',['theguardian.com'],['guim.co.uk']],
  ['BBC News','Health','https://feeds.bbci.co.uk/news/health/rss.xml',['bbc.com','bbc.co.uk'],['bbci.co.uk']],
  ['KFF Health News','Health','https://kffhealthnews.org/feed/',['kffhealthnews.org'],['kffhealthnews.org']],
  ['The Guardian','Climate','https://www.theguardian.com/uk/environment/rss',['theguardian.com'],['guim.co.uk']],
  ['Inside Climate News','Climate','https://insideclimatenews.org/feed/',['insideclimatenews.org'],['insideclimatenews.org']],
  ['SVT Nyheter','Sweden','https://www.svt.se/nyheter/inrikes/rss.xml',['svt.se'],['svtstatic.se'],{pageImages:true,lang:'sv'}]
// pageImages: the feed carries no pictures, so selected stories may use the article's og:image.
// lang: the language the publisher writes in when it is not English.
].map(([source,category,url,hosts,imageHosts,options={}])=>({source,category,url,hosts,imageHosts,...options}));

export function allowedUrl(value, hosts) {
  try {
    const u=new URL(value);
    return u.protocol==='https:' && !u.username && !u.password && !u.port &&
      hosts.some(h=>u.hostname===h || u.hostname.endsWith('.'+h));
  } catch { return false; }
}
export async function readBounded(response, limit) {
  if(!response.body) throw Error('Empty response');
  const reader=response.body.getReader();const chunks=[];let length=0;
  try {
    while(true) {
      const {done,value}=await reader.read();if(done) break;
      length+=value.length;if(length>limit) throw Error('Response too large');
      chunks.push(value);
    }
  } catch(e) { await reader.cancel();throw e; }
  const out=new Uint8Array(length);let n=0;
  for(const c of chunks) {out.set(c,n);n+=c.length;}
  return new TextDecoder().decode(out);
}
export function plain(html) {
  let text=String(html||'');
  // Feeds may wrap HTML in CDATA or encode the same markup as XML entities.
  for(let pass=0;pass<3;pass++) {
    const {document}=parseHTML('<html><body>'+text+'</body></html>');
    for(const el of document.querySelectorAll('script,style,nav,footer,header,aside,form'))el.remove();
    for(const el of document.querySelectorAll('p,li,br,div'))el.after(document.createTextNode(' '));
    text=document.body.textContent;
    if(!/<\/?[a-z][^>]*>|&(?:lt|gt|amp|#\d+|#x[\da-f]+);/i.test(text))break;
  }
  return text.replace(/\s+/g,' ').trim();
}
const value=v=>typeof v==='string'?v:typeof v==='number'?String(v):v?.['#text']||'';
const list=v=>v===undefined||v===null?[]:Array.isArray(v)?v:[v];
// BBC feeds link a 240px rendition; the same path serves an 800px one, and the
// /images/ic/ service a 976px one at the original aspect ratio (976xn).
// Al Jazeera share images are 1920px wide; its image service also serves an 800px one.
function widerImage(url) {
  const u=new URL(url);
  if(u.hostname==='ichef.bbci.co.uk')u.pathname=u.pathname.replace(/^\/ace\/(standard|ws)\/\d+\//,'/ace/$1/800/').replace(/^\/images\/ic\/\d+x(\d+|n)\//,'/images/ic/976xn/');
  if(u.hostname==='www.aljazeera.com'&&u.searchParams.has('resize'))u.search='?w=800';
  return u.href;
}
// Feeds publish several renditions; keep the widest one served from the publisher's own image host.
export function feedImage(item, imageHosts=[]) {
  const found=[];
  const add=(node,parent)=>{
    const type=String(node?.['@_type']||''),medium=String(node?.['@_medium']||'');
    if((type&&!type.startsWith('image/'))||(medium&&medium!=='image'))return;
    const url=plain(node?.['@_url']);
    if(url.length>1000||!allowedUrl(url,imageHosts))return;
    const credit=plain(value(node?.['media:credit']||parent?.['media:credit']));
    const alt=plain(value(node?.['media:text']||node?.['media:description']||parent?.['media:text']||parent?.['media:description']));
    found.push({url,width:Number(node?.['@_width'])||0,credit,alt});
  };
  for(const node of [...list(item['media:content']),...list(item['media:group']?.['media:content'])]) {
    add(node);
    for(const thumb of list(node?.['media:thumbnail']))add(thumb,node);
  }
  for(const node of list(item['media:thumbnail']))add(node);
  for(const node of list(item.enclosure))if(String(node?.['@_type']||'').startsWith('image/'))add(node);
  const best=found.sort((a,b)=>b.width-a.width)[0];
  if(!best)return {};
  return {image:widerImage(best.url),...(best.credit?{imageCredit:best.credit.slice(0,200)}:{}),...(best.alt?{imageAlt:best.alt.slice(0,300)}:{})};
}
export function parseFeed(xml, feed, now=Date.now()) {
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD is not accepted');
  const doc=new XMLParser({ignoreAttributes:false,processEntities:false,trimValues:true}).parse(xml);
  let entries=doc.rss?.channel?.item||doc.feed?.entry||[];
  if(!Array.isArray(entries))entries=[entries];
  return entries.slice(0,100).flatMap(item=>{
    const links=Array.isArray(item.link)?item.link:[item.link];
    const link=links.find(x=>typeof x==='string'||x?.['@_rel']==='alternate')||links[0];
    const rawUrl=plain(typeof link==='string'?link:link?.['@_href']);
    if(!allowedUrl(rawUrl,feed.hosts))return [];
    const u=new URL(rawUrl);u.hash='';
    for(const key of [...u.searchParams.keys()])if(key.startsWith('utm_'))u.searchParams.delete(key);
    const timestamp=Date.parse(value(item.pubDate||item.published||item.updated||item['dc:date']));
    const title=plain(value(item.title)).slice(0,300);
    const excerpt=plain(value(item.description||item.summary||item['content:encoded']||item.content)).slice(0,3000);
    if(!Number.isFinite(timestamp)||timestamp>now+3600000||timestamp<now-feedWindowHours(feed.category)*3600000||!title||excerpt.length<60)return [];
    return [{source:feed.source,category:feed.category,hosts:feed.hosts,url:u.href,title,...(feed.lang?{lang:feed.lang}:{}),
      date:new Date(timestamp).toISOString().slice(0,10),timestamp,excerpt,...feedImage(item,feed.imageHosts)}];
  });
}
async function fetchFixed(url, hosts, fetcher=fetch) {
  let current=url;
  for(let i=0;i<4;i++) {
    if(!allowedUrl(current,hosts))throw Error('Unapproved source URL');
    const r=await fetcher(current,{redirect:'manual',signal:AbortSignal.timeout(12000),
      headers:{'user-agent':'DailyTrophetBot/1.0 (+https://nyheter.sp1e.se/)','accept':'application/rss+xml, application/atom+xml, text/html;q=0.9, */*;q=0.1'}});
    if(r.status>=300&&r.status<400) {
      const location=r.headers.get('location');await r.body?.cancel();
      if(!location)throw Error('Missing redirect location');current=new URL(location,current).href;continue;
    }
    return r;
  }
  throw Error('Too many redirects');
}
// Share images sit in <head>; ARTnews pages inline about 450 KB of markup before it ends.
async function readHead(response, limit) {
  if(!response.body) throw Error('Empty response');
  const reader=response.body.getReader(),decoder=new TextDecoder();let text='',length=0;
  try {
    while(true) {
      const {done,value}=await reader.read();if(done) break;
      length+=value.length;if(length>limit) throw Error('Head too large');
      text+=decoder.decode(value,{stream:true});
      if(/<\/head>/i.test(text.slice(-value.length-7))) break;
    }
  } finally { await reader.cancel(); }
  return text;
}
export function pageImageFromHead(html, imageHosts=[]) {
  const meta={};
  for(const [tag] of html.matchAll(/<meta\b[^>]{0,2000}>/gi)) {
    const attrs={};
    for(const m of tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi))attrs[m[1].toLowerCase()]=m[2]??m[3];
    const key=String(attrs.property||attrs.name||'').toLowerCase();
    if(['og:image','og:image:secure_url','og:image:alt'].includes(key)&&!(key in meta))meta[key]=plain(attrs.content);
  }
  const url=meta['og:image:secure_url']||meta['og:image']||'';
  // Sites fall back to a house picture when an article has none; it says nothing about the story.
  if(url.length>1000||!allowedUrl(url,imageHosts)||/default|placeholder|logo/i.test(new URL(url).pathname))return {};
  const alt=meta['og:image:alt']||'';
  return {image:widerImage(url),...(alt?{imageAlt:alt.slice(0,300)}:{})};
}
export async function pageImage(story, feed, fetcher=fetch) {
  // Query strings carry tracking such as Al Jazeera's traffic_source, which its robots.txt disallows.
  const u=new URL(story.url);u.search='';
  const r=await fetchFixed(u.href,feed.hosts,fetcher);
  if(!r.ok){await r.body?.cancel();throw Error('HTTP '+r.status);}
  if(!/^text\/html\b/i.test(r.headers.get('content-type')||'text/html')){await r.body?.cancel();throw Error('Not HTML');}
  return pageImageFromHead(await readHead(r,600000),feed.imageHosts);
}
export const pageImageLimit=12;
// Bounded per refresh. Stories that already carry a picture, including one kept from the previous edition, are skipped.
export async function addPageImages(stories, fetcher=fetch) {
  const wanted=stories.map((story,index)=>({story,index,feed:feeds.find(f=>f.pageImages&&f.source===story.source&&f.category===story.category)}))
    .filter(x=>x.feed&&!x.story.image).slice(0,pageImageLimit);
  const out=[...stories];const errors=[];let found=0;
  for(let i=0;i<wanted.length;i+=3) {
    await Promise.all(wanted.slice(i,i+3).map(async ({story,index,feed})=>{
      try {const picture=await pageImage(story,feed,fetcher);if(picture.image){out[index]={...story,...picture};found++;}}
      catch(e) {errors.push({source:story.source,url:story.url,error:e.message});}
    }));
  }
  return {stories:out,errors,attempted:wanted.length,found};
}
export async function collectFeeds(fetcher=fetch, now=Date.now()) {
  const found=[];const errors=[];
  // Small batches bound the number of simultaneous publisher requests.
  for(let i=0;i<feeds.length;i+=3) {
    const results=await Promise.all(feeds.slice(i,i+3).map(async feed=>{
      try {
        const host=new URL(feed.url).hostname;
        const r=await fetchFixed(feed.url,[host],fetcher);
        if(!r.ok)throw Error('HTTP '+r.status);
        return parseFeed(await readBounded(r,1000000),feed,now);
      } catch(e) {errors.push({source:feed.source,category:feed.category,error:e.message});return [];}
    }));
    found.push(...results.flat());
  }
  const seen=new Set();
  const priority=c=>['AI','Cybersecurity','Space','Health','Climate','Sweden','History & Archaeology','War reports','Art','Science','Technology','Geopolitics'].indexOf(c);
  const items=found.sort((a,b)=>priority(a.category)-priority(b.category)||b.timestamp-a.timestamp).filter(x=>!seen.has(x.url)&&seen.add(x.url));
  return {items,errors};
}
