import http from 'node:http';
import worker from '../worker/index.js';
import {readFile} from 'node:fs/promises';
// Local-only storage adapter. Never writes to the hosted site's data bucket.
const memory=new Map();
if(process.argv[2])memory.set('briefing/current.json',await readFile(process.argv[2],'utf8'));
// list() mirrors the R2 fields the deep-dive list reads (key, uploaded).
const uploaded=new Map();
const bucket={async get(key){const value=memory.get(key);return value===undefined?null:{async json(){return JSON.parse(value)},async text(){return value}}},async put(key,value){memory.set(key,String(value));uploaded.set(key,new Date())},async delete(key){memory.delete(key);uploaded.delete(key)},async list({prefix=''}={}){return {objects:[...memory.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key,uploaded:uploaded.get(key)||new Date(0)})),truncated:false}}};
const port=Number(process.env.PORT||8770);
const server=http.createServer(async(req,res)=>{
  try{
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    const request=new Request(`http://127.0.0.1:${port}`+req.url,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks),duplex:'half'}:{})});
    const response=await worker.fetch(request,{BUCKET:bucket});
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch(e){console.error(e);res.writeHead(500);res.end('Preview failed');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Stillhet preview ready at http://127.0.0.1:${port} (bundled edition, local memory only)`));
