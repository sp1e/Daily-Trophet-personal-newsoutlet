// Reader deep dives. A reader's own Claude, connected over MCP, writes an account of a story from open
// sources and saves it with save_deep_dive. Only the reader who asked can read it back.
// The reader key never leaves the browser: Claude gets a ticket that can only write one story's deep dive.
import {hash} from './comparison.js';

export const readerKeyPattern=/^rk_[A-Za-z0-9_-]{43}$/;
export const ticketPattern=/^dt_[A-Za-z0-9_-]{22}$/;
export const limits={title:200,text:8000,sources:15,sourceTitle:300,publisher:120,url:2000};
export const keepDays=7,listLimit=20;
// A ticket works once and briefly: an injected web page could hand the reader's assistant someone else's ticket.
const ticketHours=2,day=86400000;
const withoutFragment=href=>href.split('#')[0];
// Claude's text is stored as plain text: control and invisible format characters are dropped, line breaks kept.
const clean=s=>s.replace(/\r\n?/g,'\n').replace(/(?!\n)[\p{Cc}\p{Cf}]/gu,'').trim();
// Returns the normalized address, or null for anything but a plain https url.
const httpsUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=limits.url?u.href:null}catch{return null}};
const line=(value,max)=>typeof value==='string'&&clean(value).length>0&&clean(value).length<=max&&!clean(value).includes('\n');

// Checks what Claude sends before anything is stored. Returns {entry} or {error} with a message Claude can act on.
export function checkDeepDive(args,storyUrl) {
  if(!line(args.title,limits.title))return {error:`title must be one line of 1 to ${limits.title} characters.`};
  if(typeof args.text!=='string'||!clean(args.text)||clean(args.text).length>limits.text)return {error:`text must be plain text of 1 to ${limits.text} characters.`};
  const sources=args.sources;
  if(!Array.isArray(sources)||sources.length<1||sources.length>limits.sources)return {error:`sources must list 1 to ${limits.sources} pages you have read.`};
  for(const [i,s] of sources.entries()){
    if(!s||typeof s!=='object'||Array.isArray(s))return {error:`sources[${i}] must be an object with url, title and publisher.`};
    if(typeof s.url!=='string'||!httpsUrl(s.url))return {error:`sources[${i}].url must be an https address without user name or password.`};
    if(!line(s.title,limits.sourceTitle))return {error:`sources[${i}].title must be one line of 1 to ${limits.sourceTitle} characters.`};
    if(!line(s.publisher,limits.publisher))return {error:`sources[${i}].publisher must be one line of 1 to ${limits.publisher} characters.`};
  }
  const urls=sources.map(s=>httpsUrl(s.url));
  if(new Set(urls.map(withoutFragment)).size!==sources.length)return {error:'Each source url may appear only once.'};
  if(!urls.some(u=>withoutFragment(u)!==withoutFragment(storyUrl)))return {error:'At least one source must be an open page other than the original article.'};
  const text=clean(args.text),cited=new Set([...text.matchAll(/\[(\d{1,2})\]/g)].map(m=>Number(m[1])));
  if(!cited.size)return {error:'Cite the sources in the text with [1], [2] and so on.'};
  const unknown=[...cited].filter(n=>n<1||n>sources.length);
  if(unknown.length)return {error:`The text cites ${unknown.map(n=>`[${n}]`).join(', ')}, but sources has ${sources.length} entries.`};
  const uncited=sources.map((s,i)=>i+1).filter(n=>!cited.has(n));
  if(uncited.length)return {error:`Cite every source at least once or remove it. Not cited: ${uncited.map(n=>`[${n}]`).join(', ')}.`};
  return {entry:{title:clean(args.title),text,sources:sources.map((s,i)=>({url:urls[i],title:clean(s.title),publisher:clean(s.publisher)}))}};
}

const asJson={httpMetadata:{contentType:'application/json'}};
const ticketKey=async ticket=>'deepdives/tickets/'+await hash(ticket);
const entryKey=async(reader,url)=>`deepdives/readers/${reader}/${await hash(url)}`;
// Every page of an R2 listing; one call returns at most 1,000 objects.
async function listAll(bucket,prefix) {
  const out=[];let cursor;
  do{const page=await bucket.list({prefix,...(cursor?{cursor}:{})});out.push(...page.objects);cursor=page.truncated?page.cursor:undefined;}while(cursor);
  return out;
}

// Storage under deepdives/ in the edition bucket. Readers are known only by the hash of their key.
export function deepDiveStore(bucket,now=()=>Date.now()) {
  return {
    // story is the headline and publisher from the edition, kept so the reader's list can name the story after it leaves the edition.
    async register(readerKey,ticket,url,lang,story) {
      const reader=await hash(readerKey),key=await ticketKey(ticket),existing=await bucket.get(key);
      if(existing&&(await existing.json()).reader!==reader)return {error:'Ticket already in use'};
      const expiresAt=new Date(now()+ticketHours*3600000).toISOString();
      await bucket.put(key,JSON.stringify({reader,url,lang,...(story?{story}:{}),expiresAt}),asJson);
      return {expiresAt};
    },
    async save(ticket,url,entry) {
      const key=await ticketKey(ticket),stored=await bucket.get(key);
      if(!stored)return {error:'Unknown or already used ticket. Ask the reader to press the deep-dive button on the story page again and use the new ticket.'};
      const t=await stored.json();
      if(t.used)return {error:'Unknown or already used ticket. Ask the reader to press the deep-dive button on the story page again and use the new ticket.'};
      if(Date.parse(t.expiresAt)<=now())return {error:'The ticket has expired. Ask the reader to press the deep-dive button again.'};
      if(t.url!==url)return {error:'This ticket belongs to another story. Use the url from the reader’s request.'};
      // Claim the ticket with a write conditional on the copy just read, so two calls at once cannot both use it.
      const claimed=await bucket.put(key,JSON.stringify({...t,used:true}),{...asJson,...(stored.etag?{onlyIf:{etagMatches:stored.etag}}:{})});
      if(claimed===null)return {error:'Unknown or already used ticket. Ask the reader to press the deep-dive button on the story page again and use the new ticket.'};
      const savedAt=new Date(now()).toISOString(),expiresAt=new Date(now()+keepDays*day).toISOString();
      await bucket.put(await entryKey(t.reader,url),JSON.stringify({url,lang:t.lang,...(t.story?{story:t.story}:{}),...entry,savedAt,expiresAt}),asJson);
      await bucket.delete(key);
      return {lang:t.lang,expiresAt};
    },
    async read(readerKey,url) {
      const key=await entryKey(await hash(readerKey),url),stored=await bucket.get(key);
      if(!stored)return null;
      const entry=await stored.json();
      if(Date.parse(entry.expiresAt)>now())return entry;
      await bucket.delete(key);
      return null;
    },
    async remove(readerKey,url) {
      await bucket.delete(await entryKey(await hash(readerKey),url));
    },
    // The newest deep dives first, without their text. One list call and at most listLimit reads per request.
    async list(readerKey) {
      const objects=await listAll(bucket,`deepdives/readers/${await hash(readerKey)}/`);
      const newest=[...objects].sort((a,b)=>b.uploaded-a.uploaded).slice(0,listLimit);
      const entries=await Promise.all(newest.map(async o=>{const stored=await bucket.get(o.key);return stored?await stored.json():null;}));
      return entries.filter(e=>e&&Date.parse(e.expiresAt)>now())
        .map(e=>({url:e.url,lang:e.lang,title:e.title,...(e.story?{story:e.story}:{}),savedAt:e.savedAt,expiresAt:e.expiresAt}));
    },
    // Run from the scheduled refresh: deletes tickets and deep dives past their lifetime, judged by upload time
    // (a ticket lives ticketHours, a deep dive keepDays from its save), at most maxDeletes per run.
    async sweep(maxDeletes=500) {
      let deleted=0;
      for(const [prefix,lifetime] of [['deepdives/tickets/',ticketHours*3600000],['deepdives/readers/',keepDays*day]]){
        for(const o of await listAll(bucket,prefix)){
          if(deleted>=maxDeletes)return {deleted};
          if(now()-new Date(o.uploaded).getTime()>lifetime){await bucket.delete(o.key);deleted++;}
        }
      }
      return {deleted};
    }
  };
}

let warnedNoLimiter=false;
// /api/deep-dive (GET, DELETE), /api/deep-dive/list (GET) and /api/deep-dive/ticket (POST). The reader key travels in a header, never the url.
export async function deepDiveRoute(request,env,{load,read,archive,ipKey}) {
  const url=new URL(request.url),ticketPath=url.pathname==='/api/deep-dive/ticket',listPath=url.pathname==='/api/deep-dive/list';
  const headers={'cache-control':'no-store','x-content-type-options':'nosniff'};
  const reply=(body,status=200)=>Response.json(body,{status,headers});
  const methods=ticketPath?['POST']:listPath?['GET']:['GET','DELETE'];
  if(!methods.includes(request.method))return new Response('Method not allowed',{status:405,headers:{...headers,allow:methods.join(', ')}});
  const readerKey=request.headers.get('x-reader-key')||'';
  if(!readerKeyPattern.test(readerKey))return reply({error:'Missing or malformed reader key'},401);
  if(!env.BUCKET)return reply({error:'Storage unavailable'},503);
  if(env.DEEP_DIVE_LIMITER){
    let allowed;
    try{({success:allowed}=await env.DEEP_DIVE_LIMITER.limit({key:ipKey}));}
    catch(e){console.error('Deep dive: the rate limiter failed',e.message);return reply({error:'Busy, try again in a minute'},503);}
    if(!allowed)return reply({error:'Too many requests'},429);
  }else if(!warnedNoLimiter&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname)){
    warnedNoLimiter=true;console.warn('Deep dive: the DEEP_DIVE_LIMITER binding is missing, so /api/deep-dive has no rate limit.');
  }
  const store=deepDiveStore(env.BUCKET);
  if(listPath){
    const [entries,data]=await Promise.all([store.list(readerKey),load()]),inEdition=new Set(data.stories.map(s=>s.url));
    return reply({entries:entries.map(e=>({...e,inEdition:inEdition.has(e.url)}))});
  }
  if(!ticketPath){
    const wanted=url.searchParams.get('url');
    if(!wanted||wanted.length>limits.url)return reply({error:'Invalid url'},400);
    if(request.method==='DELETE'){await store.remove(readerKey,wanted);return reply({removed:true});}
    // No deep dive yet is the usual answer, so it is a 200 the browser does not log as a failed request.
    return reply({entry:await store.read(readerKey,wanted)});
  }
  if(!/^application\/json\b/i.test(request.headers.get('content-type')||''))return reply({error:'Content-Type must be application/json'},415);
  let body;
  try{const raw=await read(4096);if(raw===null)return reply({error:'Request too large'},413);body=JSON.parse(raw);}catch{return reply({error:'Invalid request'},400);}
  if(!body||typeof body.ticket!=='string'||!ticketPattern.test(body.ticket)||!['sv','en'].includes(body.lang)||typeof body.url!=='string')return reply({error:'Invalid request'},400);
  // A story that has left the edition can still get a deep dive while the archive lists it (7 days).
  let story=(await load()).stories.find(s=>s.url===body.url);
  if(!story&&archive){
    try{story=(await archive()).find(r=>r.url===body.url);}catch(e){console.error('Deep dive: the archive could not be read',e.message);return reply({error:'Storage unavailable'},503);}
  }
  if(!story)return reply({error:'Story not found'},404);
  const about={title:clean(String(story.title||'')).slice(0,limits.sourceTitle),source:clean(String(story.source||'')).slice(0,limits.publisher)};
  const result=await store.register(readerKey,body.ticket,story.url,body.lang,about);
  return result.error?reply({error:result.error},409):reply({expiresAt:result.expiresAt},201);
}
