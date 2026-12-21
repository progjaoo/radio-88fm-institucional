import test from 'node:test';
import assert from 'node:assert/strict';
import {commercialInquiryHandler} from './commercial.mjs';
const key='12345678-1234-4234-8234-123456789abc';
async function request(override={}, options={}) {
 const req={url:'/api/commercial/inquiries',method:'POST',headers:{origin:'https://radio.example','content-type':'application/json','idempotency-key':key},body:{schemaVersion:1},...override};
 let called=false;const res={status:0,payload:null,setHeader(){},writeHead(status){this.status=status;},end(body){this.payload=JSON.parse(body);}};
 await commercialInquiryHandler(req,res,{enabled:true,baseUrl:'https://api.example',appOrigin:'https://radio.example',fetcher:async(url,init)=>{called=true;assert.equal(url.href,'https://api.example/api/public/commercial/inquiries');assert.equal(init.headers.Cookie,undefined);return Response.json({receipt:'88-'+'a'.repeat(32),status:'received',private:'not returned'});},...options});return {res,called};
}
test('commercial facade returns only the receipt and never forwards cookies',async()=>{const r=await request();assert.equal(r.res.status,200);assert.deepEqual(r.res.payload,{receipt:'88-'+'a'.repeat(32),status:'received'});});
test('disabled capture fails closed',async()=>{const r=await request({}, {enabled:false});assert.equal(r.res.status,503);assert.equal(r.called,false);});
test('strict path origin media and size boundaries',async()=>{for(const override of [{url:'/api/commercial/inquiries?target=evil'},{method:'GET'},{headers:{origin:'https://evil.example'}},{body:'x'.repeat(17000)}]){const r=await request(override);assert.ok(r.res.status>=400);assert.equal(r.called,false);}});
test('upstream private payload is not forwarded',async()=>{const r=await request({}, {fetcher:async()=>Response.json({email:'private@example.test'})});assert.equal(r.res.status,502);assert.equal(JSON.stringify(r.res.payload).includes('private@example'),false);});
