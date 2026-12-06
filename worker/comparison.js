import {readBounded} from './editorial-feeds.js';
// Search metadata is a discovery aid, never evidence for a generated summary.
const publishers={
  'bbc.com':'BBC News','bbc.co.uk':'BBC News','nytimes.com':'The New York Times',
  'aljazeera.com':'Al Jazeera','reuters.com':'Reuters','apnews.com':'AP',
  'theguardian.com':'The Guardian','ft.com':'Financial Times','bloomberg.com':'Bloomberg',
  'cnn.com':'CNN','cbsnews.com':'CBS News','nbcnews.com':'NBC News','abcnews.go.com':'ABC News',
  'foxnews.com':'Fox News','npr.org':'NPR','pbs.org':'PBS','usatoday.com':'USA Today',
  'dw.com':'Deutsche Welle','france24.com':'France 24','lemonde.fr':'Le Monde',
  'politico.com':'Politico','politico.eu':'Politico','economist.com':'The Economist',
  'svt.se':'SVT Nyheter','sverigesradio.se':'Sveriges Radio','dn.se':'Dagens Nyheter',
  'svd.se':'Svenska Dagbladet','aftonbladet.se':'Aftonbladet','expressen.se':'Expressen',
  'dr.dk':'DR','yle.fi':'Yle','nrk.no':'NRK','abc.net.au':'ABC News (Australia)',
  'scmp.com':'South China Morning Post','thehindu.com':'The Hindu','indianexpress.com':'The Indian Express',
  'japantimes.co.jp':'The Japan Times','channelnewsasia.com':'CNA','straitstimes.com':'The Straits Times',
  'thenationalnews.com':'The National','timesofisrael.com':'The Times of Israel','haaretz.com':'Haaretz',
  'dailymaverick.co.za':'Daily Maverick','premiumtimesng.com':'Premium Times','allafrica.com':'AllAfrica',
  'elpais.com':'El País','folha.uol.com.br':'Folha de S.Paulo','buenosairesherald.com':'Buenos Aires Herald',
  'theverge.com':'The Verge','arstechnica.com':'Ars Technica','wired.com':'Wired',
  'technologyreview.com':'MIT Technology Review','techcrunch.com':'TechCrunch',
  'nature.com':'Nature','science.org':'Science','scientificamerican.com':'Scientific American',
  'newscientist.com':'New Scientist','sciencenews.org':'Science News','phys.org':'Phys.org',
  'smithsonianmag.com':'Smithsonian Magazine','archaeology.org':'Archaeology','historytoday.com':'History Today',
  'theartnewspaper.com':'The Art Newspaper','artnews.com':'ARTnews','hyperallergic.com':'Hyperallergic',
  'artreview.com':'ArtReview','upi.com':'UPI','euronews.com':'Euronews',
};
export function publisherFor(url) {
  try {const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    return Object.entries(publishers).find(([host])=>u.hostname===host||u.hostname.endsWith('.'+host))?.[1]||null;
  }catch{return null;}
}
const stop=new Set('a an the of to for in on at by with and or is are its as it that from into after before new says say said report reports reporting official officials study studies first latest amid plans plan seeks receives wins finds shows tests opens starts launches makes more will can may could would has have been over about how why what who this their'.split(' '));
const normalize=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stem=w=>({agreement:'deal',accord:'deal'}[w]||w.replace(/(?:ing|ed|s)$/,''));
const terms=s=>normalize(s).split(' ').filter(w=>w.length>2&&!stop.has(w));
// Capitalized words that are not names: openers, labels and other ordinary words.
const ordinary=new Set('this that these those he she they we you i our his her there here when while where if but so not no yes all some many most less few one two three four five six seven eight nine ten last old big small good bad best worst top key major rare possible which watch live review analysis opinion exclusive breaking update updates get follow read see sign inside meet without under against between during since until within up down out off near far just also only even still again reportedly allegedly'.split(' '));
const proper=w=>/^(?:[A-Z][a-z]+|[A-Z]{2,6})$/.test(w)&&!stop.has(w.toLowerCase())&&!ordinary.has(w.toLowerCase());
// Title Case headlines capitalize every word, so only their excerpt can tell names apart.
const titleCase=s=>{const w=s.split(/\s+/).filter(x=>/^[A-Za-z]{4,}/.test(x));return w.length>=3&&w.filter(x=>/^[A-Z]/.test(x)).length/w.length>.7;};
// Run-in excerpts can open with a dateline and end with boilerplate that names the publisher.
const excerpt=s=>String(s||'').replace(/\[…\][\s\S]*$/,'').replace(/The post [\s\S]* appeared first on [\s\S]*$/,'').replace(/^[A-Z][A-Z .,'-]+—/,'');
// Sentence-initial words, demonyms and two-letter acronyms (AI, US, UK) say little about which event it is.
const weak=(w,i)=>i===0||/^[A-Z]{2}$/.test(w)||/(?:an|ese|ish)$/.test(w);
function names(text,inTitle){
  const found=[];
  for(const sentence of text.split(/(?<=[.!?])\s+|[:|–—]\s*/)){
    let run=[];
    const flush=()=>{if(run.length)found.push({name:run.map(r=>r.w).join(' '),weak:run.length===1&&weak(run[0].w,run[0].i),inTitle});run=[];};
    sentence.split(/\s+/).forEach((raw,i)=>{
      // A comma or a possessive ends a name: "Abu Dhabi, Christie’s" is two names.
      const w=raw.replace(/[’']s\b.*$/,'').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'');
      if(!proper(w))return flush();
      run.push({w,i});if(w!==raw.replace(/^[^A-Za-z0-9]+/,''))flush();
    });
    flush();
  }
  return found;
}
function anchorsFor(story){
  const found=[...(titleCase(story.title)?[]:names(story.title,true)),...names(excerpt(story.summary),false)];
  const score=new Map();
  for(const f of found)score.set(f.name,(score.get(f.name)||0)+(f.weak?.5:f.inTitle?4:2));
  const strong=new Set(found.filter(f=>!f.weak).map(f=>f.name));
  const ranked=[...score].sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).map(([name])=>name).filter((name,i,all)=>!all.slice(0,i).some(o=>normalize(o).split(' ').includes(normalize(name))));
  return (ranked.some(n=>strong.has(n))?ranked.filter(n=>strong.has(n)):ranked).slice(0,3);
}
const unique=words=>[...new Map(words.map(w=>[stem(w),w])).values()];
export function planFor(story) {
  if(story.coverage?.query)return {query:story.coverage.query,required:story.coverage.requiredTerms||[],tokens:terms(story.title)};
  // Bing News treats every word as required, so a short query of names finds the coverage a long headline query misses.
  const anchors=anchorsFor(story),inAnchors=new Set(anchors.flatMap(a=>normalize(a).split(' ')));
  const inExcerpt=new Set(terms(excerpt(story.summary)).map(stem));
  const rest=unique(terms(story.title)).filter(w=>!inAnchors.has(w)&&!ordinary.has(w)).sort((a,b)=>(inExcerpt.has(stem(b))-inExcerpt.has(stem(a)))||b.length-a.length);
  const query=[...anchors.slice(0,2).map(a=>a.includes(' ')?'"'+a+'"':a),...rest.slice(0,anchors.length?1:3)].join(' ');
  return {query:query.slice(0,350),anchors,tokens:unique([...terms(story.title),...anchors.flatMap(terms)])};
}
export function matchesEvent(story,item) {
  const plan=planFor(story),words=new Set(terms(item.title).map(stem));
  const anchored=' '+normalize(item.title).split(' ').map(stem).join(' ')+' ';
  const has=x=>anchored.includes(' '+normalize(x).split(' ').map(stem).join(' ')+' ');
  const overlap=plan.tokens.filter(x=>words.has(stem(x))).length;
  if(plan.required){
    if(!plan.required.length||!plan.required.every(has))return false;
    if(overlap<Math.min(3,plan.tokens.length)||overlap/Math.max(plan.tokens.length,1)<.45)return false;
  }else{
    // One shared name and one shared word also fit other stories about the same person; ask for more.
    const named=plan.anchors.filter(has).length;
    if(plan.anchors.length&&!named)return false;
    if(overlap<3&&!(overlap>=2&&named>=2))return false;
  }
  const base=Date.parse(story.date+'T12:00:00Z'),indexed=Date.parse(item.indexedAt);
  if(!Number.isFinite(indexed)||Math.abs(indexed-base)>3*86400000||indexed>Date.now()+86400000)return false;
  // An old original URL is never made fresh by a search index timestamp.
  const originalDate=item.url.match(/(?:\/|-)(20\d{2})[\/-](\d{1,2})[\/-](\d{1,2})(?:\/|-)/);
  if(originalDate){const d=Date.parse(`${originalDate[1]}-${originalDate[2].padStart(2,'0')}-${originalDate[3].padStart(2,'0')}T12:00:00Z`);if(Math.abs(d-base)>3*86400000)return false;}
  return true;
}
const decode=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const value=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return value<=0x10ffff?String.fromCodePoint(value):'';}).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const field=(xml,name)=>decode(xml.match(new RegExp('<(?:[\\w]+:)?'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w]+:)?'+name+'>','i'))?.[1]||'');
export function parseFeed(xml) {
  if(!/<rss[\s>]/i.test(xml))throw Error('News feed unavailable');
  const items=[];
  for(const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
    const body=match[1];let url=field(body,'link');
    try {const link=new URL(url);if(link.hostname.endsWith('bing.com'))url=link.searchParams.get('url')||'';}catch{continue;}
    const source=publisherFor(url),title=field(body,'title');
    if(!source||!title||title.length>500)continue;
    items.push({url,title,source,indexedAt:field(body,'pubDate'),verification:'headline-match',access:'unchecked'});
  }
  return items;
}
export const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const pending=new Map();
function chooseSources(story,items) {
  const sources=new Set([story.source]),urls=new Set([story.url]);
  return items.filter(item=>{if(sources.has(item.source)||urls.has(item.url))return false;sources.add(item.source);urls.add(item.url);return true;}).slice(0,40);
}
export async function compare(story,data,env,refresh=false) {
  const key='comparison/cache/'+await hash(story.url),plan=planFor(story);
  const verified=(story.coverage?.sources||[]).map(s=>({...s,verification:'verified'}));
  const cached=env.BUCKET?await env.BUCKET.get(key):null;
  const saved=cached?await cached.json():null;
  if(saved&&saved.edition===data.updatedAt&&Date.parse(saved.expiresAt)>Date.now()&&(!refresh||Date.now()-Date.parse(saved.checkedAt)<300000))return saved;
  if(pending.has(key))return pending.get(key);
  const operation=(async()=>{
    const feeds=await Promise.allSettled(['en-US','sv-SE'].map(async market=>{
      const u=new URL('https://www.bing.com/news/search');u.search=new URLSearchParams({q:plan.query+' '+story.date.slice(0,4),format:'rss',setmkt:market,count:'50'});
      const r=await fetch(u,{signal:AbortSignal.timeout(9000),headers:{'Accept':'application/rss+xml, application/xml','User-Agent':'DailyTrophet-NewsReader/1.0'}});
      if(!r.ok)throw Error('Search unavailable');
      const declared=Number(r.headers.get('content-length')||0);if(declared>350000){await r.body?.cancel();throw Error('Feed too large');}
      const xml=await readBounded(r,350000);return parseFeed(xml).filter(item=>matchesEvent(story,item));
    }));
    const hits=feeds.flatMap(r=>r.status==='fulfilled'?r.value:[]);
    const failed=feeds.filter(r=>r.status==='rejected').length;
    const result={storyUrl:story.url,edition:data.updatedAt,checkedAt:new Date().toISOString(),expiresAt:new Date(Date.now()+(failed===2?120000:3600000)).toISOString(),sources:chooseSources(story,[...verified,...hits]),searchStatus:failed===2?'unavailable':failed===1?'partial':'ok',openSummary:story.coverage?.openSummary||null,summarySources:verified.filter(s=>story.coverage?.openSummary?.sourceUrls.includes(s.url))};
    if(env.BUCKET)await env.BUCKET.put(key,JSON.stringify(result),{httpMetadata:{contentType:'application/json'}});
    return result;
  })();
  pending.set(key,operation);
  try{return await operation;}finally{pending.delete(key);}
}
export function validCoverage(c) {
  if(c===undefined)return true;
  const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  const https=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&!x.port}catch{return false}};
  if(!c||!text(c.query,350)||!Array.isArray(c.requiredTerms)||c.requiredTerms.length<1||c.requiredTerms.length>8||!c.requiredTerms.every(s=>text(s,100)))return false;
  if(!Array.isArray(c.sources)||c.sources.length>40||new Set(c.sources.map(s=>s.url)).size!==c.sources.length)return false;
  if(!c.sources.every(s=>https(s.url)&&text(s.title,500)&&text(s.source,100)&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)&&Number.isFinite(Date.parse(s.date))&&new Date(s.date+'T00:00:00Z').toISOString().slice(0,10)===s.date&&['Reporting','Analysis','Opinion','Review','Feature','Roundup'].includes(s.type)&&['open','paywall','unchecked'].includes(s.access)))return false;
  if(c.openSummary!==undefined){const s=c.openSummary;if(!s||!text(s.en,5000)||!text(s.sv,5000)||!Array.isArray(s.sourceUrls)||!s.sourceUrls.length||new Set(s.sourceUrls).size!==s.sourceUrls.length||!s.sourceUrls.every(u=>c.sources.some(item=>item.url===u&&item.access==='open')))return false;}
  return true;
}
