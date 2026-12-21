import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { listenerAccountHandler } from './listener-account.mjs';
const token='a'.repeat(43);
async function request({url='/api/listener-account/session',method='GET',headers={},body,upstream=new Response(JSON.stringify({profile:{name:'Synthetic'}}),{status:200}),baseUrl='http://127.0.0.1:3012'}={}){
 const req=Object.assign(Readable.from([]),{url,method,body,socket:{remoteAddress:'127.0.0.1'},headers:{'x-listener-client':'web',...headers}});
 const res={headers:{},setHeader(k,v){this.headers[k]=v;},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers);},end(body){this.body=body;}};
 let sent;await listenerAccountHandler(req,res,{baseUrl,proxySecret:'fixture-only-secret-longer-than-32-characters',fetcher:async(url,options)=>{sent={url:String(url),...options};return upstream;}});return {res,sent};
}
test('no-store facade forwards only listener cookie, no caller destination or foreign cookies',async()=>{
 const {res,sent}=await request({headers:{cookie:`ga=secret; radio88_listener=${token}; admin_session=secret`}});
 assert.equal(res.status,200);assert.equal(sent.headers.Cookie,`radio88_listener=${token}`);assert.equal(sent.headers.Authorization,undefined);assert.match(res.headers['Cache-Control'],/no-store/);assert.equal(sent.redirect,'error');
});
test('rejects native transport, query strings, wrong methods and unconfigured backend',async()=>{
 assert.equal((await request({headers:{'x-listener-client':'native'}})).res.status,400);
 assert.equal((await request({url:'/api/listener-account/login?target=https://evil.example',method:'POST'})).res.status,404);
 assert.equal((await request({url:'/api/listener-account/signup',method:'GET'})).res.status,404);
 assert.equal((await request({baseUrl:''})).res.status,503);
});
test('forwards Origin/CSRF and preserves cookie while keeping native tokens off web responses',async()=>{
 const upstream=new Response('{}',{headers:{'set-cookie':'radio88_listener='+token+'; HttpOnly; SameSite=Lax'}});
 const {res,sent}=await request({url:'/api/listener-account/login',method:'POST',body:{email:'synthetic@example.test',password:'synthetic only'},headers:{origin:'http://127.0.0.1:8086','content-type':'application/json','x-csrf-token':'csrf'},upstream});
 assert.equal(sent.headers.Origin,'http://127.0.0.1:8086');assert.equal(sent.headers['X-CSRF-Token'],'csrf');assert.ok(res.headers['Set-Cookie']);
 assert.equal((await request({upstream:new Response('{"accessToken":"never-expose"}')})).res.status,502);
});
test('rejects oversized and non-JSON auth requests',async()=>{
 assert.equal((await request({url:'/api/listener-account/login',method:'POST',body:{big:'x'.repeat(17000)},headers:{'content-type':'application/json'}})).res.status,413);
 assert.equal((await request({url:'/api/listener-account/login',method:'POST',body:{},headers:{'content-type':'text/plain'}})).res.status,415);
});
test('promotion paths are strict and cannot select an upstream destination',async()=>{
 const read=await request({url:'/api/listener-account/promotions/synthetic-promo'});
 assert.equal(read.res.status,200);assert.equal(read.sent.url,'http://127.0.0.1:3012/api/public/listener-account/promotions/synthetic-promo');
 const write=await request({url:'/api/listener-account/promotions/synthetic-promo/entries',method:'POST',body:{ruleVersion:1,accepted:true},headers:{'content-type':'application/json'}});
 assert.equal(write.res.status,200);assert.equal(write.sent.method,'POST');
 for(const url of ['/api/listener-account/promotions/synthetic-promo/entries','/api/listener-account/promotions/evil%2fhost','/api/listener-account/promotions/a?target=https://evil.example','/api/listener-account/promotions/a/extra','/api/listener-account/promotions/'+ 'a'.repeat(101),'/api/listener-account/promotions/a#fragment','/api/listener-account/promotions/../session','/api/listener-account/promotions/%2e%2e/session'])assert.equal((await request({url})).res.status,404);
});
test('catalog and own entries permit only bounded pagination with no public cookie',async()=>{
 const catalog=await request({url:'/api/listener-account/promotions?page=2&pageSize=12',headers:{cookie:`radio88_listener=${token}`}});
 assert.equal(catalog.res.status,200);assert.equal(catalog.sent.url,'http://127.0.0.1:3012/api/public/promotions?page=2&pageSize=12');
 assert.equal(catalog.sent.headers.Cookie,undefined);
 const mine=await request({url:'/api/listener-account/promotion-entries?page=1',headers:{cookie:`radio88_listener=${token}`}});
 assert.equal(mine.sent.headers.Cookie,`radio88_listener=${token}`);assert.match(mine.sent.url,/listener-account\/promotion-entries\?page=1$/);
 for(const url of ['/api/listener-account/promotions?profileId=foreign','/api/listener-account/promotion-entries?page=1&page=2','/api/listener-account/promotions?page=0','/api/listener-account/promotions?pageSize=51','/api/listener-account/promotions?target=https://evil.test']) assert.equal((await request({url})).res.status,404);
 assert.equal((await request({url:'/api/listener-account/promotion-entries',method:'POST'})).res.status,404);
});
test('published sweepstake DTOs use fixed upstreams and never receive listener cookies',async()=>{
 const catalog=await request({url:'/api/listener-account/sweepstakes?page=1&state=closed',headers:{cookie:`radio88_listener=${token}`}});
 assert.equal(catalog.res.status,200);assert.equal(catalog.sent.url,'http://127.0.0.1:3012/api/public/sweepstakes?page=1&state=closed');assert.equal(catalog.sent.headers.Cookie,undefined);
 const detail=await request({url:'/api/listener-account/sweepstakes/synthetic-slug'});assert.equal(detail.sent.url,'http://127.0.0.1:3012/api/public/sweepstakes/synthetic-slug');
 for(const url of ['/api/listener-account/sweepstakes?state=closed&state=open','/api/listener-account/sweepstakes?state=draft','/api/listener-account/sweepstakes?target=evil','/api/listener-account/sweepstakes/synthetic?state=open','/api/listener-account/sweepstakes/%2fother','/api/listener-account/sweepstakes/a/entries'])assert.equal((await request({url})).res.status,404);
 const summary=await request({url:'/api/listener-account/session-summary',headers:{cookie:`radio88_listener=${token}`}});assert.equal(summary.sent.headers.Cookie,`radio88_listener=${token}`);assert.match(summary.sent.url,/listener-account\/session-summary$/);
});
test('forwards Retry-After with a generic response for throttled login',async()=>{
 const upstream=new Response(JSON.stringify({code:'LISTENER_RATE_LIMIT',message:'private account detail'}),{status:429,headers:{'retry-after':'90'}});
 const {res}=await request({url:'/api/listener-account/login',method:'POST',body:{email:'synthetic@example.test',password:'synthetic only'},headers:{'content-type':'application/json'},upstream});
 assert.equal(res.status,429);assert.equal(res.headers['Retry-After'],'90');assert.doesNotMatch(res.body,/private account detail/);
});
test('preview diagnostics expose only bounded stage and upstream status',async()=>{
 const previous=process.env.TEAM_PREVIEW_ENABLED;process.env.TEAM_PREVIEW_ENABLED='true';
 try{
  const upstream=new Response(JSON.stringify({message:'synthetic'}),{status:404});
  const {res}=await request({url:'/api/listener-account/sweepstakes',upstream});
  assert.equal(res.status,404);assert.equal(res.headers['X-Preview-Listener-Stage'],'upstream-response');assert.equal(res.headers['X-Preview-Upstream-Status'],'404');
  assert.equal(res.headers['X-Preview-Upstream-URL'],undefined);assert.equal(res.headers['X-Preview-Request-Body'],undefined);
 }finally{if(previous===undefined)delete process.env.TEAM_PREVIEW_ENABLED;else process.env.TEAM_PREVIEW_ENABLED=previous;}
});
