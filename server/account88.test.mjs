import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {account88Handler} from './account88.mjs';
const token='a'.repeat(43),auth='Bearer aaa.bbb.ccc';
async function request({url='/api/account88/me',method='GET',headers={},body,upstream=new Response('{"state":"onboarding","profile":null}'),baseUrl='http://127.0.0.1:3012',fetcher,useEnv=false,remoteAddress='127.0.0.1',rawHeaders}={}){
 const req=Object.assign(Readable.from([]),{url,method,body,socket:{remoteAddress},rawHeaders,headers:{host:'127.0.0.1:8086',origin:'http://127.0.0.1:8086',authorization:auth,...headers}});
 const res={headers:{},setHeader(k,v){this.headers[k]=v;},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers);},end(body){this.body=body;}};
 let sent;const options={proxySecret:'synthetic-proxy-secret-longer-than-32-characters',fetcher:async(url,options)=>{sent={url:String(url),...options};return fetcher?fetcher(url,options):upstream;}};if(!useEnv)options.baseUrl=baseUrl;await account88Handler(req,res,options);return {res,sent};
}
test('uses the dedicated Account88 upstream while the legacy upstream remains separate',async()=>{
 const previousAccount=process.env.ACCOUNT88_API_URL,previousLegacy=process.env.LISTENER_ACCOUNT_API_URL;
 process.env.ACCOUNT88_API_URL='http://account88-api:3010';process.env.LISTENER_ACCOUNT_API_URL='http://api:3010';
 try{const {res,sent}=await request({useEnv:true});assert.equal(res.status,200);assert.equal(sent.url,'http://account88-api:3010/api/public/account88/me');}
 finally{if(previousAccount===undefined)delete process.env.ACCOUNT88_API_URL;else process.env.ACCOUNT88_API_URL=previousAccount;if(previousLegacy===undefined)delete process.env.LISTENER_ACCOUNT_API_URL;else process.env.LISTENER_ACCOUNT_API_URL=previousLegacy;}
});

test('fixed upstream forwards the bearer and authenticated proxy metadata without browser secrets',async()=>{
 const {res,sent}=await request({headers:{cookie:`radio88_listener=${token}; admin=private`,'x-admin-token':'never','x-listener-proxy-authorization':'never'}});
 assert.equal(res.status,200);assert.equal(sent.url,'http://127.0.0.1:3012/api/public/account88/me');
 assert.equal(sent.headers.Authorization,auth);assert.equal(sent.headers.Cookie,undefined);assert.equal(sent.headers['X-Admin-Token'],undefined);assert.equal(sent.headers['X-Listener-Client'],'web');assert.equal(sent.headers['X-Listener-Proxy-Authorization'],'synthetic-proxy-secret-longer-than-32-characters');assert.equal(sent.headers['X-Listener-Client-IP'],'127.0.0.1');
 assert.equal(sent.redirect,'error');assert.ok(sent.signal instanceof AbortSignal);assert.match(res.headers['Cache-Control'],/private.*no-store/);
});
test('does not trust browser-supplied IP or proxy headers when creating the upstream proof',async()=>{
 const {res,sent}=await request({remoteAddress:'198.51.100.23',headers:{'x-forwarded-for':'203.0.113.44','x-listener-client-ip':'203.0.113.45','x-listener-client':'web','x-listener-proxy-authorization':'browser-forgery'}});
 assert.equal(res.status,200);assert.equal(sent.headers['X-Listener-Client-IP'],'198.51.100.23');assert.equal(sent.headers['X-Listener-Proxy-Authorization'],'synthetic-proxy-secret-longer-than-32-characters');
});
test('fails closed when the BFF cannot determine a valid client IP',async()=>{
 assert.equal((await request({remoteAddress:null})).res.status,503);
});
test('rejects traversal, arbitrary destinations, unexpected queries and methods',async()=>{
 for(const url of ['/api/account88/../me','/api/account88/%2e%2e/me','/api/account88/me?token=secret','/api/account88/me?target=https://evil.test','/api/account88/promotions/a%2fb/entries','/api/account88/me#fragment','https://evil.test/api/account88/me','/api/public/polls/a/submit']){
  const result=await request({url});assert.equal(result.res.status,404,url);assert.equal(result.sent,undefined);
 }
 assert.equal((await request({url:'/api/account88/profile',method:'DELETE'})).res.status,404);
 for(const baseUrl of ['https://user:pass@evil.test','https://evil.test/path','https://evil.test?target=a','file:///tmp/foo',''])assert.equal((await request({baseUrl})).res.status,503);
});
test('rejects duplicate or malformed Bearers and foreign origins',async()=>{
 for(const authorization of ['',undefined,[auth,auth],auth+', '+auth,'Basic abc','Bearer aaa'])assert.equal((await request({headers:{authorization}})).res.status,401);
 for(const origin of ['https://evil.test','null','http://127.0.0.1:8086/path'])assert.equal((await request({headers:{origin}})).res.status,403);
 assert.equal((await request({method:'PATCH',url:'/api/account88/profile',body:{name:'Name'},headers:{origin:undefined,'content-type':'application/json'}})).res.status,403);
});
test('validates bounded strict JSON and rejects owner ids',async()=>{
 const base={url:'/api/account88/profile/complete',method:'POST',headers:{'content-type':'application/json'}};
 assert.equal((await request({...base,body:{name:'x'.repeat(17000)}})).res.status,413);
 assert.equal((await request({...base,body:'{invalid'})).res.status,400);
 assert.equal((await request({...base,body:{profileId:'owner'}})).res.status,400);
 assert.equal((await request({...base,body:{},headers:{'content-type':'text/plain'}})).res.status,415);
 const valid={name:'Synthetic Name',neighborhood:'Centro',city:'City',phone:'24999999999',cpf:'12345678909',privacyAccepted:true};
 assert.equal((await request({...base,body:valid})).res.status,200);
 assert.equal((await request({...base,body:{...valid,email:'injected@example.test'}})).res.status,400);
});
test('only the two link aliases forward scoped legacy cookie and CSRF',async()=>{
 for(const suffix of ['link-intents','link-intents/confirm']){
  const body=suffix.endsWith('/confirm')?{challenge:token}:{};
  const {res,sent}=await request({url:'/api/listener-account/account88/'+suffix,method:'POST',body,headers:{cookie:`ga=never; radio88_listener=${token}; admin=never`,'content-type':'application/json','x-csrf-token':'synthetic-csrf'}});
  assert.equal(res.status,200);assert.equal(sent.headers.Cookie,`radio88_listener=${token}`);assert.equal(sent.headers['X-CSRF-Token'],'synthetic-csrf');assert.equal(sent.headers['X-Listener-Client'],'web');assert.equal(sent.headers.Authorization,auth);
 }
 assert.equal((await request({url:'/api/account88/link-intents',method:'POST',body:{},headers:{'content-type':'application/json'}})).res.status,404);
 assert.equal((await request({url:'/api/listener-account/account88/me'})).res.status,404);
 const result=await request({url:'/api/listener-account/account88/link-intents',method:'POST',body:{},headers:{'content-type':'application/json',cookie:`radio88_listener=${token}; radio88_listener=${token}`,'x-csrf-token':'csrf'}});assert.equal(result.res.status,400);
});
test('allows only bounded pagination and explicit identified poll submission',async()=>{
 assert.equal((await request({url:'/api/account88/promotion-entries?page=2&pageSize=12'})).res.status,200);
 for(const query of ['page=0','pageSize=51','page=1&page=2','profileId=owner'])assert.equal((await request({url:'/api/account88/promotion-entries?'+query})).res.status,404);
 const params={url:'/api/account88/polls/123e4567-e89b-12d3-a456-426614174000/submit',method:'POST',headers:{'content-type':'application/json','x-device-token':'a'.repeat(64)},body:{submissionId:'123e4567-e89b-12d3-a456-426614174001',optionId:'123e4567-e89b-12d3-a456-426614174002',identified:true,privacyAccepted:true}};
 const fallback=await request({...params,headers:{...params.headers,'x-device-token':'fallback-12345678901234567890123456789012'}});assert.equal(fallback.res.status,200);
 const result=await request(params);assert.equal(result.res.status,200);assert.equal(result.sent.headers['X-Device-Token'],'a'.repeat(64));
 assert.equal((await request({...params,body:{...params.body,identified:false}})).res.status,400);
});
test('proxies only bounded music requests with an idempotency key and no client identity fields',async()=>{
 const query=await request({url:'/api/account88/music-requests?page=1&pageSize=10',upstream:new Response('{"items":[],"page":1,"pageSize":10,"total":0}')});
 assert.equal(query.res.status,200);assert.equal(query.sent.url,'http://127.0.0.1:3012/api/public/account88/music-requests?page=1&pageSize=10');
 for(const search of ['page=0','pageSize=51','page=1&page=2','profileId=other'])assert.equal((await request({url:'/api/account88/music-requests?'+search})).res.status,404);
 const body={songTitle:' Lugar Secreto ',artist:' Gabriela Rocha ',message:'Para o programa'};
 const headers={'content-type':'application/json','idempotency-key':'123e4567-e89b-12d3-a456-426614174000'};
 const sent=await request({url:'/api/account88/music-requests',method:'POST',headers,body,upstream:new Response('{"receipt":"88-A1B2C3D4","status":"received"}',{status:201})});
 assert.equal(sent.res.status,201);assert.equal(sent.sent.headers['Idempotency-Key'],headers['idempotency-key']);
 assert.deepEqual(JSON.parse(sent.sent.body),body);assert.equal(sent.sent.headers.Cookie,undefined);
 for(const invalid of [{...body,cpf:'12345678909'},{...body,profileId:'other'},{...body,songTitle:'<img>'},{...body,message:'x'.repeat(281)}])
  assert.equal((await request({url:'/api/account88/music-requests',method:'POST',headers,body:invalid})).res.status,400);
 assert.equal((await request({url:'/api/account88/music-requests',method:'POST',headers:{'content-type':'application/json'},body})).res.status,400);
 const duplicate=await request({url:'/api/account88/music-requests',method:'POST',headers,rawHeaders:['Idempotency-Key','123e4567-e89b-12d3-a456-426614174000','idempotency-key','123e4567-e89b-12d3-a456-426614174001'],body});
 assert.equal(duplicate.res.status,400);
});
test('passes only the quota retry timestamp while hiding other upstream error details',async()=>{
 const {res}=await request({url:'/api/account88/music-requests',method:'POST',headers:{'content-type':'application/json','idempotency-key':'123e4567-e89b-12d3-a456-426614174000'},body:{songTitle:'Canção',artist:'Artista'},upstream:new Response(JSON.stringify({code:'MUSIC_REQUEST_QUOTA_REACHED',details:{nextAllowedAt:'2026-12-17T13:00:00.000Z',email:'private@example.test'},message:'internal'}),{status:429})});
 assert.equal(res.status,429);assert.deepEqual(JSON.parse(res.body),{message:'Nao foi possivel concluir. Tente novamente.',code:'MUSIC_REQUEST_QUOTA_REACHED',details:{nextAllowedAt:'2026-12-17T13:00:00.000Z'}});
});
test('fails closed on redirects, provider failure, native tokens and oversized responses',async()=>{
 for(const upstream of [new Response('{}',{status:302,headers:{location:'https://evil.test'}}),new Response('{"nested":{"accessToken":"private"}}'),new Response('x'.repeat(300000))])assert.equal((await request({upstream})).res.status,502);
 const error=await request({upstream:new Response('{"code":"CPF_IN_USE","message":"private upstream detail","secret":"bad"}',{status:409})});assert.equal(error.res.status,409);assert.equal(JSON.parse(error.res.body).code,'CPF_IN_USE');assert.doesNotMatch(error.res.body,/private upstream|secret/);
 assert.equal((await request({fetcher:async()=>{throw Error('private upstream error');}})).res.status,502);
});
test('forwards a bounded Retry-After value for rate-limited Conta 88 requests',async()=>{
 const {res}=await request({upstream:new Response('{"code":"REQUEST_RATE_LIMITED","message":"private detail"}',{status:429,headers:{'retry-after':'45'}})});
 assert.equal(res.status,429);assert.equal(res.headers['Retry-After'],'45');assert.doesNotMatch(res.body,/private detail/);
});
