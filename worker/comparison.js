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
export function planFor(story) {
  if(story.coverage?.query)return {query:story.coverage.query,required:story.coverage.requiredTerms||[],tokens:terms(story.title)};
  const tokens=terms(story.title);
  const names=(story.title.match(/\b[A-Z][A-Za-z0-9]+(?:[ -][A-Z][A-Za-z0-9]+)+\b/g)||[]).filter(n=>!/^United States$/.test(n));
  const name=names[0];
  const required=name?[name]:tokens.slice(0,2);
  const query=(name?'"'+name+'" ':'')+tokens.filter(w=>!name||!normalize(name).split(' ').includes(w)).slice(0,name?4:6).join(' ');
  return {query:query.slice(0,350),required,tokens};
}
export function matchesEvent(story,item) {
  const plan=planFor(story),title=normalize(item.title),words=new Set(terms(item.title).map(stem));
  const anchored=' '+title.split(' ').map(stem).join(' ')+' ';
  if(!plan.required.length||!plan.required.every(x=>anchored.includes(' '+normalize(x).split(' ').map(stem).join(' ')+' ')))return false;
  const overlap=plan.tokens.filter(x=>words.has(stem(x))).length;
  if(overlap<Math.min(3,plan.tokens.length)||overlap/Math.max(plan.tokens.length,1)<.45)return false;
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
      const declared=Number(r.headers.get('content-length')||0);if(declared>350000)throw Error('Feed too large');
      const xml=await r.text();if(xml.length>350000)throw Error('Feed too large');return parseFeed(xml).filter(item=>matchesEvent(story,item));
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
