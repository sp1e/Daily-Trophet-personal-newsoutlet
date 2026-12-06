import initial from './initial.js';
import { categories, page, unavailable, topicIds, topicPrefs } from './view.js';
import {profiles} from './media.js';
import {compare,planFor,validCoverage,hash} from './comparison.js';
import {articlePage,archivePage} from './article.js';
import {mcp,clientKey} from './mcp.js';
import {deepDiveRoute,deepDiveStore} from './deep-dive.js';
import bridgeSource from './bridge-source.js';
import {connectPage} from './connect.js';
import {minePage} from './mine.js';
import {readArchive,recordEdition} from './archive.js';
import {weekPage} from './week.js';
const types = ['Reporting','Analysis','Opinion','Review','Feature','Roundup','Feed item'];
const text = (s,max=2500) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const date = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const https = s => {try{return new URL(s).protocol==='https:'}catch{return false}};
export async function canWrite(request,env) {
  const supplied=request.headers.get('X-World-Brief-Write-Token');
  if(!env.BRIEFING_WRITE_TOKEN || !supplied || supplied.length>256)return false;
  const encoder=new TextEncoder();
  const [expected,actual]=await Promise.all([env.BRIEFING_WRITE_TOKEN,supplied].map(value=>crypto.subtle.digest('SHA-256',encoder.encode(value))));
  const a=new Uint8Array(expected),b=new Uint8Array(actual);
  let difference=0;
  for(let i=0;i<a.length;i++)difference|=a[i]^b[i];
  return difference===0;
}
export function valid(data) {
  try {
    if(!data || !date(data.edition) || !Number.isFinite(Date.parse(data.updatedAt)) || !Array.isArray(data.stories) || data.stories.length<7 || data.stories.length>200) return false;
    if(data.sourceNote!==undefined && (typeof data.sourceNote!=='string'||data.sourceNote.length>5000))return false;
    if(data.sourceNoteSv!==undefined && (typeof data.sourceNoteSv!=='string'||data.sourceNoteSv.length>5000))return false;
    if(new Set(data.stories.map(s=>s.url)).size!==data.stories.length)return false;
    return data.stories.every(s=>categories.includes(s.category) && ['title','summary','source','url'].every(k=>text(s[k])) && date(s.date) && https(s.url) && types.includes(s.type) && validCoverage(s.coverage) && (!s.coverage?.openSummary||s.coverage.openSummary.sourceUrls.every(u=>u!==s.url)) && (s.sv===undefined || (text(s.sv.title)&&text(s.sv.summary))) && (s.access===undefined||text(s.access)) && (s.accessSv===undefined||text(s.accessSv)) && (s.image===undefined||(https(s.image)&&s.image.length<=1000)) && (s.imageCredit===undefined||text(s.imageCredit,200)) && (s.imageAlt===undefined||text(s.imageAlt,300)) && (s.lang===undefined||s.lang==='sv'||s.lang==='en') && (s.firstSeen===undefined||(typeof s.firstSeen==='string'&&s.firstSeen.length<=40&&Number.isFinite(Date.parse(s.firstSeen)))) && (s.sourceKind===undefined||s.sourceKind==='institution') && (s.breaking===undefined||typeof s.breaking==='boolean') && (!s.breaking||(Number.isFinite(Date.parse(s.breakingUntil))&&text(s.breakingReason,500)&&text(s.breakingReasonSv,500))));
  }catch{return false}
}
function language(request) {
  const chosen=new URL(request.url).searchParams.get('lang');
  if(chosen==='en'||chosen==='sv')return chosen;
  const saved=request.headers.get('cookie')?.match(/(?:^|;\s*)wb_lang=(sv|en)(?:;|$)/)?.[1];
  return saved || 'sv';
}
async function smallBody(request,limit) {
  if(!request.body)return '';
  const reader=request.body.getReader(),chunks=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();return null;}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}return new TextDecoder().decode(bytes);
}
// MCP results and the connect page link the production domain, also when served from workers.dev.
const publicOrigin=url=>['localhost','127.0.0.1','[::1]'].includes(url.hostname)?url.origin:'https://nyheter.sp1e.se';
async function current(env) {
  const obj=env.BUCKET?await env.BUCKET.get('briefing/current.json'):null;
  const data=obj?await obj.json():initial;
  if(!valid(data))throw new Error('Stored briefing failed validation');
  return data;
}
// The week page and story pages for unknown urls read the archive (7 R2 files) at most once a minute per bucket in this isolate.
// Storing an edition through PUT clears the minute, so its stories show on /week at once.
const archiveMemo=new WeakMap();
async function recentArchive(bucket) {
  const kept=archiveMemo.get(bucket);
  if(kept&&Date.now()-kept.at<60000)return kept.rows;
  const rows=await readArchive(bucket);
  archiveMemo.set(bucket,{at:Date.now(),rows});
  return rows;
}
export default { async fetch(request,env) {
  const path=new URL(request.url).pathname, lang=language(request);
  try {
    if(path==='/favicon.svg')return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#144d38"/><g fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"><circle cx="21" cy="38" r="9"/><path d="M30 14V47M40 19V39a7 7 0 0 0 7 7M34 28H46"/></g><circle cx="54" cy="28" r="3.6" fill="#fff"/></svg>',{headers:{'content-type':'image/svg+xml'}});
    if(path==='/api/briefing'&&request.method==='PUT') {
      if(!await canWrite(request,env))return Response.json({error:'Forbidden'},{status:403});
      if(!env.BUCKET)return Response.json({error:'Storage unavailable'},{status:503});
      if(Number(request.headers.get('content-length')||0)>500000)return Response.json({error:'Payload too large'},{status:413});
      // Read in bounded chunks: a body without content-length stops at the limit instead of filling memory first.
      const raw=await smallBody(request,500000);
      if(raw===null)return Response.json({error:'Payload too large'},{status:413});
      let data;try{data=JSON.parse(raw)}catch{return Response.json({error:'Invalid JSON'},{status:400})}
      if(!valid(data))return Response.json({error:'Invalid briefing'},{status:400});
      const previous=await env.BUCKET.get('briefing/current.json');
      const next=JSON.stringify(data), prior=previous?await previous.text():null;
      if(prior===next)return Response.json({ok:true,edition:data.edition,count:data.stories.length});
      if(prior!==null)await env.BUCKET.put('briefing/previous.json',prior,{httpMetadata:{contentType:'application/json'}});
      await env.BUCKET.put('briefing/current.json',next,{httpMetadata:{contentType:'application/json'}});
      try{await recordEdition(env.BUCKET,data);}catch(e){console.error('Archive: the day index could not be updated',e.message);}
      archiveMemo.delete(env.BUCKET);
      return Response.json({ok:true,edition:data.edition,count:data.stories.length});
    }
    // The MCP endpoint gets the rate limiter, one narrow save function for reader deep dives and a read of the archive, never the bucket or the write token.
    if(path==='/mcp')return await mcp(request,{MCP_LIMITER:env.MCP_LIMITER},{load:()=>current(env),read:limit=>smallBody(request,limit),origin:publicOrigin(new URL(request.url)),...(env.BUCKET?{saveDeepDive:(ticket,url,entry)=>deepDiveStore(env.BUCKET).save(ticket,url,entry),readArchive:days=>readArchive(env.BUCKET,days)}:{})});
    if(path==='/api/deep-dive'||path==='/api/deep-dive/ticket'||path==='/api/deep-dive/list')return await deepDiveRoute(request,env,{load:()=>current(env),read:limit=>smallBody(request,limit),archive:()=>readArchive(env.BUCKET),ipKey:clientKey(request.headers.get('cf-connecting-ip')||'unknown')});
    // The local bridge the chat panel talks to (scripts/claude-bridge.mjs), offered as a file the reader runs with Node.
    if(path==='/claude-bridge.mjs'){
      if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
      return new Response(request.method==='HEAD'?null:bridgeSource,{headers:{'content-type':'text/javascript; charset=utf-8','content-disposition':'attachment; filename="claude-bridge.mjs"','cache-control':'no-store','x-content-type-options':'nosniff'}});
    }
    if(path==='/connect'||path==='/mine'){
      if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
      const headers={'content-type':'text/html; charset=utf-8','content-language':lang,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','vary':'Cookie'};
      if(['sv','en'].includes(new URL(request.url).searchParams.get('lang')))headers['set-cookie']=`wb_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`;
      return new Response(request.method==='HEAD'?null:path==='/mine'?minePage(lang):connectPage(lang,publicOrigin(new URL(request.url))),{headers});
    }
    if(path==='/week'){
      if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
      const params=new URL(request.url).searchParams,raw=params.get('topic')||'';
      const topic=/^\d{1,2}$/.test(raw)?categories.find(c=>topicIds[c]===Number(raw))||null:null;
      const rows=env.BUCKET?await recentArchive(env.BUCKET).catch(e=>{console.error('Archive: the week could not be read',e.message);return null;}):[];
      const headers={'content-type':'text/html; charset=utf-8','content-language':lang,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','vary':'Cookie'};
      if(['sv','en'].includes(params.get('lang')))headers['set-cookie']=`wb_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`;
      return new Response(request.method==='HEAD'?null:weekPage(rows,await current(env),lang,(params.get('q')||'').slice(0,100),topic),{headers});
    }
    const readerPaths=['/','/api/briefing','/article','/api/compare','/api/comparison-requests','/api/comparison-request'];
    if(!readerPaths.includes(path))return new Response('Not found',{status:404});
    if(request.method!=='GET'&&request.method!=='HEAD'&&!(path==='/api/comparison-request'&&request.method==='POST'))return new Response('Method not allowed',{status:405});
    if(path==='/api/comparison-requests'&&!await canWrite(request,env))return Response.json({error:'Forbidden'},{status:403});
    const data=await current(env);
    if(path==='/api/briefing')return new Response(request.method==='HEAD'?null:JSON.stringify(data),{headers:{'content-type':'application/json','cache-control':'no-store'}});
    if(path==='/api/comparison-requests'){
      const requests=await Promise.all(data.stories.map(async s=>{const value=env.BUCKET?await env.BUCKET.get('comparison/requests/'+await hash(s.url)):null;return value?await value.json():null;}));
      return Response.json({requests:requests.filter(Boolean)},{headers:{'cache-control':'no-store'}});
    }
    if(path==='/api/comparison-request'){
      if(request.method!=='POST')return new Response('Method not allowed',{status:405});
      if(!env.BUCKET)return Response.json({error:'Storage unavailable'},{status:503});
      if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'Request too large'},{status:413});
      let wanted;try{const raw=await smallBody(request,4096);if(raw===null)return Response.json({error:'Request too large'},{status:413});wanted=JSON.parse(raw).url;}catch{return Response.json({error:'Invalid request'},{status:400});}
      const story=data.stories.find(s=>s.url===wanted);if(!story)return Response.json({error:'Story not found'},{status:404});
      const key='comparison/requests/'+await hash(story.url),existing=await env.BUCKET.get(key);
      if(!existing)await env.BUCKET.put(key,JSON.stringify({url:story.url,requestedAt:new Date().toISOString()}),{httpMetadata:{contentType:'application/json'}});
      return Response.json({accepted:true,available:!!story.coverage?.openSummary},{status:202});
    }
    if(path==='/article'||path==='/api/compare'){
      const story=data.stories.find(s=>s.url===new URL(request.url).searchParams.get('url'));
      if(!story){
        // A story that has left the edition keeps a plain page from the week's archive, so the reader can still ask for a deep dive.
        const wanted=new URL(request.url).searchParams.get('url');
        const row=path==='/article'&&env.BUCKET&&wanted&&wanted.length<=2000&&/^https:\/\//i.test(wanted)?(await recentArchive(env.BUCKET).catch(e=>{console.error('Archive: the story page could not read the week',e.message);return [];})).find(r=>r.url===wanted):null;
        if(row)return new Response(request.method==='HEAD'?null:archivePage(row,data,lang),{headers:{'content-type':'text/html; charset=utf-8','content-language':lang,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','vary':'Cookie'}});
        return new Response(lang==='sv'?'Artikeln finns inte längre i den aktuella utgåvan.':'This article is no longer in the current edition.',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});
      }
      if(path==='/api/compare'){if(request.method==='HEAD')return new Response(null,{headers:{'content-type':'application/json','cache-control':'no-store'}});return Response.json(await compare(story,data,env,new URL(request.url).searchParams.get('refresh')==='1'),{headers:{'cache-control':'no-store'}});}
      const headers={'content-type':'text/html; charset=utf-8','content-language':lang,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','vary':'Cookie'};
      if(['sv','en'].includes(new URL(request.url).searchParams.get('lang')))headers['set-cookie']=`wb_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`;
      return new Response(request.method==='HEAD'?null:articlePage(story,data,lang,profiles,planFor(story)),{headers});
    }
    const headers={'content-type':'text/html; charset=utf-8','content-language':lang,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','vary':'Cookie'};
    if(['sv','en'].includes(new URL(request.url).searchParams.get('lang')))headers['set-cookie']=`wb_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`;
    return new Response(request.method==='HEAD'?null:page(data,lang,new URL(request.url).searchParams.get('topic'),new URL(request.url).searchParams.get('leaning'),new URL(request.url).searchParams.get('q'),new URL(request.url).searchParams.get('language'),topicPrefs(request.headers.get('cookie'))),{headers});
  } catch(e) {
    console.error('Briefing request failed',e.message);
    return new Response(unavailable(lang),{status:503,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}});
  }
}};
