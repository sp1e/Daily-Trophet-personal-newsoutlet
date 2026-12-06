import app, { canWrite } from './index.js';
import { refreshFeeds, isRefreshHour } from './rss-updates.js';
import { deepDiveStore } from './deep-dive.js';

// The public status gives times and counts only; error messages stay in editorial/status.json and the logs.
export function publicStatus(s) {
  const count=v=>Array.isArray(v)?v.length:Number.isFinite(v)?v:undefined;
  const out={mode:s.mode,status:s.status,updatedAt:s.updatedAt,attemptedAt:s.attemptedAt,lastEditionAt:s.lastEditionAt,
    stories:s.stories,sources:s.sources,feedErrors:count(s.feedErrors),schedule:s.schedule,aiCalls:s.aiCalls,
    ...(s.pageImages?{pageImages:{attempted:s.pageImages.attempted,found:s.pageImages.found,errors:count(s.pageImages.errors)}}:{})};
  return Object.fromEntries(Object.entries(out).filter(([,v])=>v!==undefined));
}

export async function handleRequest(request, env) {
  const path=new URL(request.url).pathname;
  if(path==='/api/editorial/status' && request.method==='GET') {
    const headers={'cache-control':'no-store'};
    if(!env.BUCKET)return Response.json({error:'Storage unavailable'},{status:503,headers});
    const status=await env.BUCKET.get('editorial/status.json');
    return Response.json(status?publicStatus(await status.json()):{mode:'rss',status:'not-run'},{headers});
  }
  if(path==='/api/editorial/refresh') {
    if(request.method!=='POST')return new Response('Method not allowed',{status:405});
    if(!await canWrite(request,env))return Response.json({error:'Forbidden'},{status:403});
    try {return Response.json(await refreshFeeds(env));}
    catch {return Response.json({error:'Refresh failed; previous edition retained'},{status:503});}
  }
  return app.fetch(request, env);
}
export default {
  fetch: handleRequest,
  async scheduled(controller,env,ctx) {
    if(!isRefreshHour(controller.scheduledTime))return;
    ctx.waitUntil(refreshFeeds(env,fetch,controller.scheduledTime,true));
    // Unused tickets and expired deep dives are only deleted here; nothing else lists them.
    ctx.waitUntil(deepDiveStore(env.BUCKET).sweep().catch(e=>console.error('Deep dives: the sweep failed',e.message)));
  }
};
