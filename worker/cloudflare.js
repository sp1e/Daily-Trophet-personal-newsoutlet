import app, { canWrite } from './index.js';
import { refreshFeeds, isRefreshHour } from './rss-updates.js';

export async function handleRequest(request, env) {
  const path=new URL(request.url).pathname;
  if(path==='/api/editorial/status' && request.method==='GET') {
    const status=await env.BUCKET.get('editorial/status.json');
    return Response.json(status?await status.json():{mode:'rss',status:'not-run'},
      {headers:{'cache-control':'no-store'}});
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
  }
};
