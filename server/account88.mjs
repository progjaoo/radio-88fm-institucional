import {isIP} from 'node:net';
const MAX_BYTES=16_384;
const generic={message:'Nao foi possivel concluir. Tente novamente.'};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const opaque=/^[A-Za-z0-9_-]{43}$/;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const strict=(body,keys)=>object(body)&&Object.keys(body).every(key=>keys.includes(key));
const text=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max;
const profileFields=['name','neighborhood','city','phone'];
function validBody(action,body){
 if(action==='link-intents')return strict(body,[])&&Object.keys(body).length===0;
 if(action==='link-intents/confirm')return strict(body,['challenge'])&&opaque.test(body.challenge??'');
 if(action==='profile/complete')return strict(body,[...profileFields,'cpf','privacyAccepted'])&&profileFields.every(key=>text(body[key],2,key==='name'?160:key==='phone'?30:120))&&text(body.cpf,11,18)&&body.privacyAccepted===true;
 if(action==='profile')return strict(body,profileFields)&&Object.keys(body).length>0&&Object.keys(body).every(key=>text(body[key],2,key==='name'?160:key==='phone'?30:120));
 if(action.startsWith('promotions/'))return strict(body,['ruleVersion','accepted'])&&Number.isSafeInteger(body.ruleVersion)&&body.ruleVersion>0&&body.accepted===true;
 if(action.startsWith('polls/'))return strict(body,['submissionId','optionId','message','identified','privacyAccepted'])&&uuid.test(body.submissionId??'')&&body.identified===true&&body.privacyAccepted===true&&(body.optionId===undefined||uuid.test(body.optionId))&&(body.message===undefined||text(body.message,1,4000));
 if(action==='music-requests')return strict(body,['songTitle','artist','message'])&&text(body.songTitle,1,120)&&text(body.artist,1,120)&&(body.message===undefined||text(body.message,0,280))&&!/[<>\u0000-\u001f\u007f]/u.test(body.songTitle+body.artist+(body.message??''));
 return false;
}
function hasSecret(value){
 if(Array.isArray(value))return value.some(hasSecret);
 if(!object(value))return false;
 return Object.entries(value).some(([key,item])=>/^(accessToken|refreshToken|idToken|password|passwordHash|cpf|cpfCiphertext|cpfLookup)$/i.test(key)||hasSecret(item));
}
async function readResponse(response,limit){
 if(!response.body)return '';
 const parts=[];let size=0;
 for await(const chunk of response.body){size+=chunk.byteLength;if(size>limit)throw Error('Response limit');parts.push(Buffer.from(chunk));}
 return Buffer.concat(parts).toString('utf8');
}
export function isAccount88Path(path){return path.startsWith('/api/account88/')||path.startsWith('/api/listener-account/account88/');}
export async function account88Handler(req,res,{baseUrl=process.env.ACCOUNT88_API_URL??process.env.LISTENER_ACCOUNT_API_URL,fetcher=fetch,proxySecret=process.env.LISTENER_WEB_PROXY_SECRET}={}){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Pragma','no-cache');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
 const send=(status,value=generic,extraHeaders={})=>{res.writeHead(status,{'Content-Type':'application/json',...extraHeaders});res.end(JSON.stringify(value));};
 let url;try{url=new URL(req.url??'/','http://localhost');}catch{return send(404);}
 if(url.pathname+url.search!==req.url||url.hash)return send(404);
 const alias=/^\/api\/listener-account\/account88\/(link-intents(?:\/confirm)?)$/.exec(url.pathname);
 let action=alias?.[1]??/^\/api\/account88\/(.+)$/.exec(url.pathname)?.[1];
 if(!action)return send(404);
 const link=Boolean(alias);
 const methods=new Map([['me','GET'],['profile/complete','POST'],['profile','PATCH'],['promotion-entries','GET'],['music-requests','GET']]);
 let expected=link?'POST':methods.get(action);
 if(action==='music-requests'&&req.method==='POST')expected='POST';
 if(!expected&&/^promotions\/[a-z0-9]+(?:-[a-z0-9]+)*\/entries$/.test(action)&&action.split('/')[1].length<=100)expected='POST';
 const pollId=/^polls\/([^/]+)\/submit$/.exec(action)?.[1];
 if(!expected&&pollId&&uuid.test(pollId))expected='POST';
 if(!expected||expected!==req.method)return send(404);
 if(action==='promotion-entries'){
  for(const key of url.searchParams.keys()){
   const value=url.searchParams.get(key);
   if(!['page','pageSize'].includes(key)||url.searchParams.getAll(key).length!==1||!/^\d+$/.test(value)||Number(value)<1||Number(value)>(key==='page'?1000000:50))return send(404);
  }
 }else if(action==='music-requests'){
  for(const key of url.searchParams.keys()){
   const value=url.searchParams.get(key);
   if(!['page','pageSize'].includes(key)||url.searchParams.getAll(key).length!==1||!/^[0-9]+$/.test(value)||Number(value)<1||Number(value)>(key==='page'?100000:50))return send(404);
  }
 }else if(url.search)return send(404);
 let upstream;try{upstream=new URL(baseUrl);if(upstream.username||upstream.password||upstream.search||upstream.hash||upstream.pathname!=='/'||!['http:','https:'].includes(upstream.protocol))return send(503);}catch{return send(503);}
 const authorization=req.headers.authorization;
 if(typeof authorization!=='string'||authorization.length>8192||!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization))return send(401);
 if(req.rawHeaders?.filter((_,index)=>index%2===0&&req.rawHeaders[index].toLowerCase()==='authorization').length>1)return send(401);
 const host=req.headers.host;
 if(typeof host!=='string'||!host||/[\s/@\\?#]/.test(host))return send(403);
 let ownOrigin;try{ownOrigin=new URL(`${process.env.VERCEL||req.socket?.encrypted?'https':'http'}://${host}`).origin;}catch{return send(403);}
 const origin=req.headers.origin;
 if((origin!==undefined&&origin!==ownOrigin)||(req.method!=='GET'&&origin!==ownOrigin))return send(403);
 const headers={Accept:'application/json',Authorization:authorization,Origin:ownOrigin};
 if(!proxySecret||proxySecret.length<32)return send(503);
 const clientIp=process.env.VERCEL?req.headers['x-vercel-forwarded-for']:req.socket?.remoteAddress;
 if(typeof clientIp!=='string'||!isIP(clientIp))return send(503);
 Object.assign(headers,{'X-Listener-Client':'web','X-Listener-Proxy-Authorization':proxySecret,'X-Listener-Client-IP':clientIp});
 if(link){
  const cookie=String(req.headers.cookie??'').split(';').map(v=>v.trim()).filter(v=>v.startsWith('radio88_listener='));
  const csrf=req.headers['x-csrf-token'];
  if(cookie.length!==1||!opaque.test(cookie[0].slice('radio88_listener='.length))||typeof csrf!=='string'||!text(csrf,1,256))return send(400);
  Object.assign(headers,{Cookie:cookie[0],'X-CSRF-Token':csrf});
 }
 if(pollId){const device=req.headers['x-device-token'];if(typeof device!=='string'||!/^[A-Za-z0-9_-]{32,256}$/.test(device))return send(400);headers['X-Device-Token']=device;}
 if(action==='music-requests'&&req.method==='POST'){
  const key=req.headers['idempotency-key'];
  if(typeof key!=='string'||!uuid.test(key)||req.rawHeaders?.filter((_,index)=>index%2===0&&req.rawHeaders[index].toLowerCase()==='idempotency-key').length>1)return send(400);
  headers['Idempotency-Key']=key;
 }
 let body;
 if(req.method!=='GET'){
  if(String(req.headers['content-type']??'').split(';')[0].trim().toLowerCase()!=='application/json')return send(415);
  try{
   if(req.body!==undefined)body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
   else{const parts=[];let size=0;for await(const chunk of req){size+=Buffer.byteLength(chunk);if(size>MAX_BYTES)return send(413);parts.push(Buffer.from(chunk));}body=Buffer.concat(parts).toString('utf8');}
   if(Buffer.byteLength(body)>MAX_BYTES)return send(413);
   if(!validBody(action,JSON.parse(body)))return send(400);
  }catch{return send(400);}
  headers['Content-Type']='application/json';
 }
 try{
  const response=await fetcher(new URL('/api/public/account88/'+action+url.search,upstream),{method:req.method,headers,body,redirect:'error',signal:AbortSignal.timeout(12000)});
  if(response.status>=300&&response.status<400)return send(502);
  if(response.status===204){res.writeHead(204);res.end();return;}
  const raw=await readResponse(response,['promotion-entries','music-requests'].includes(action)?262144:MAX_BYTES);
  const payload=JSON.parse(raw);
  if(hasSecret(payload))return send(502);
  if(response.status>=400){const code=typeof payload?.code==='string'&&/^[A-Z][A-Z0-9_]{0,79}$/.test(payload.code)?payload.code:undefined;const details=code==='MUSIC_REQUEST_QUOTA_REACHED'&&typeof payload?.details?.nextAllowedAt==='string'&&Number.isFinite(Date.parse(payload.details.nextAllowedAt))?{nextAllowedAt:payload.details.nextAllowedAt}:undefined;const retryAfter=response.headers.get('retry-after');const boundedRetryAfter=retryAfter&&/^\d{1,5}$/.test(retryAfter)&&Number(retryAfter)>=1&&Number(retryAfter)<=86400?retryAfter:undefined;return send(response.status,{...generic,...(code?{code}:{}),...(details?{details}:{})},boundedRetryAfter?{'Retry-After':boundedRetryAfter}:{});}
  return send(response.status,payload);
 }catch{return send(502);}
}
