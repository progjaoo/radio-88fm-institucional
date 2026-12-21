import { isIP } from 'node:net';
const ACTIONS = new Map([
 ['signup','POST'],['login','POST'],['session','GET'],['session-summary','GET'],['profile','PATCH'],['logout','POST'],
 ['forgot-password','POST'],['request-verification','POST'],['verify-email','POST'],['reset-password','POST'],['promotion-entries','GET'],
]);
const MAX_BYTES=16_384;
const generic={message:'Nao foi possivel concluir. Tente novamente.'};
export async function listenerAccountHandler(req,res,{baseUrl=process.env.LISTENER_ACCOUNT_API_URL,fetcher=fetch,proxySecret=process.env.LISTENER_WEB_PROXY_SECRET}={}) {
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
  const previewStage=(stage,status)=>{if(process.env.TEAM_PREVIEW_ENABLED==='true'){res.setHeader('X-Preview-Listener-Stage',stage);if(status!==undefined)res.setHeader('X-Preview-Upstream-Status',String(status));}};
  previewStage('start');
  const send=(status,value=generic,extraHeaders={})=>{res.writeHead(status,{'Content-Type':'application/json',...extraHeaders});res.end(JSON.stringify(value));};
  const url=new URL(req.url??'/','http://localhost');
  if(url.pathname+url.search!==req.url || url.hash){previewStage('request-url-validation');return send(404);}
  const catalog=url.pathname==='/api/listener-account/promotions';
  const sweepstakeCatalog=url.pathname==='/api/listener-account/sweepstakes';
  const sweepstake=/^\/api\/listener-account\/sweepstakes\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(url.pathname)?.[1];
  const publicSweepstake=sweepstakeCatalog||Boolean(sweepstake);
  const action=/^\/api\/listener-account\/([a-z-]+)$/.exec(url.pathname)?.[1];
  const promotion=/^\/api\/listener-account\/(promotions\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/entries)?)$/.exec(url.pathname)?.[1];
  const promotionMethod=promotion?.endsWith('/entries')?'POST':'GET';
  const paginated=catalog||sweepstakeCatalog||action==='promotion-entries';
  if(paginated){
    if(req.method!=='GET'){previewStage('method-validation');return send(404);}
    for(const key of url.searchParams.keys()){
      const value=url.searchParams.get(key);
      if(sweepstakeCatalog&&key==='state'&&url.searchParams.getAll(key).length===1&&['upcoming','open','paused','closed'].includes(value))continue;
      if(!['page','pageSize'].includes(key)){previewStage(key===''?'query-empty-name':'query-unsupported-name');return send(404);}
      if(url.searchParams.getAll(key).length!==1){previewStage('query-duplicate');return send(404);}
      if(!/^\d+$/.test(value)){previewStage('query-value');return send(404);}
      if(Number(value)<1||Number(value)>(key==='page'?1000000:50)){previewStage('query-range');return send(404);}
    }
  }else if(url.search || (sweepstake ? req.method!=='GET'||sweepstake.length>100 : promotion ? req.method!==promotionMethod || promotion.split('/')[1].length>100 : !ACTIONS.has(action)||ACTIONS.get(action)!==req.method)){previewStage('route-validation');return send(404);}
  const upstreamAction=promotion??action;
  if(!baseUrl || (!publicSweepstake && (!proxySecret || proxySecret.length<32)))return send(503,{message:'O acesso de ouvintes ainda nao esta disponivel.'});
  let target;try{target=new URL(baseUrl);if(target.username||target.password||target.search||target.hash||target.pathname!=='/'||!['http:','https:'].includes(target.protocol))return send(503);}catch{return send(503);}
  // Never forward caller-controlled destinations, Authorization, internal headers or unrelated cookies.
  if(req.headers['x-listener-client']!=='web'||req.headers.authorization)return send(400);
  if(req.method!=='GET' && !String(req.headers['content-type']??'').toLowerCase().startsWith('application/json'))return send(415);
  const clientIp=process.env.VERCEL ? req.headers['x-vercel-forwarded-for'] : req.socket?.remoteAddress;
  if(typeof clientIp!=='string'||!isIP(clientIp))return send(503);
  const headers=publicSweepstake?{Accept:'application/json'}:{'X-Listener-Client':'web',Accept:'application/json','X-Listener-Proxy-Authorization':proxySecret,'X-Listener-Client-IP':clientIp};
  if(!publicSweepstake&&req.headers.origin)headers.Origin=req.headers.origin;
  if(!publicSweepstake&&req.headers['x-csrf-token'])headers['X-CSRF-Token']=req.headers['x-csrf-token'];
  const cookie=String(req.headers.cookie??'').split(';').map(v=>v.trim()).filter(v=>/^radio88_listener=[A-Za-z0-9_-]{43}$/.test(v));
  if(cookie.length>1)return send(400);
  if(!catalog&&!publicSweepstake&&cookie.length===1)headers.Cookie=cookie[0];
  let body;
  if(req.method!=='GET'){
    headers['Content-Type']='application/json';
    try{
      if(req.body!==undefined)body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
      else{const parts=[];let size=0;for await(const chunk of req){size+=Buffer.byteLength(chunk);if(size>MAX_BYTES)return send(413);parts.push(Buffer.from(chunk));}body=Buffer.concat(parts).toString('utf8');}
      if(Buffer.byteLength(body)>MAX_BYTES)return send(413);
      JSON.parse(body);
    }catch{return send(400);}
  }
  try{
    const upstreamPath=publicSweepstake?'/api/public/sweepstakes'+(sweepstake?'/'+sweepstake:''):catalog?'/api/public/promotions':'/api/public/listener-account/'+upstreamAction;
    const response=await fetcher(new URL(upstreamPath+url.search,target),{method:req.method,headers,body,redirect:'error',signal:AbortSignal.timeout(12000)});
    previewStage('upstream-response',response.status);
    const cookies=response.headers.getSetCookie?.()??[];
    if(!catalog&&!publicSweepstake&&cookies.length)res.setHeader('Set-Cookie',cookies);
    if(response.status===204){res.writeHead(204);res.end();return;}
    const text=await response.text();
    if(Buffer.byteLength(text)>(paginated?262144:promotion||publicSweepstake?131072:MAX_BYTES))return send(502);
    const payload=JSON.parse(text);
    // A native token must never accidentally cross this web-only facade.
    if(payload?.accessToken)return send(502);
    if(response.status===429){const code=typeof payload?.code==='string'&&/^[A-Z][A-Z0-9_]{0,79}$/.test(payload.code)?payload.code:undefined;const retryAfter=response.headers.get('retry-after');const boundedRetryAfter=retryAfter&&/^\d{1,5}$/.test(retryAfter)&&Number(retryAfter)>=1&&Number(retryAfter)<=86400?retryAfter:undefined;return send(429,{...generic,...(code?{code}:{})},boundedRetryAfter?{'Retry-After':boundedRetryAfter}:{});}
    return send(response.status,payload);
  }catch{previewStage('upstream-error');return send(502);}
}
