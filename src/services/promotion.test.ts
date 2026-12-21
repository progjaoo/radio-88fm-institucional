import { afterEach,describe,it,expect,vi } from 'vitest';
import { promotionApi } from './promotion';
afterEach(()=>vi.unstubAllGlobals());
describe('promotion contracts',()=>{
 it('sends only versioned acceptance, cookie session and CSRF, never profile identity',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({created:true,receipt:'11111111-1111-4111-8111-111111111111',registrationNumber:'1',ruleVersion:2,acceptedAt:'2026-11-23T10:00:00Z'})));
  vi.stubGlobal('fetch',fetcher);await promotionApi.enroll('synthetic-promo',2,'csrf-fixture');
  const [url,options]=fetcher.mock.calls[0];expect(url).toBe('/api/listener-account/promotions/synthetic-promo/entries');
  expect(JSON.parse(options.body)).toEqual({ruleVersion:2,accepted:true});expect(options.credentials).toBe('same-origin');expect(options.headers['X-CSRF-Token']).toBe('csrf-fixture');
 });
 it('rejects path injection before fetch and rejects automatic verification claims',async()=>{
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);await expect(promotionApi.get('../session')).rejects.toThrow();expect(fetcher).not.toHaveBeenCalled();
  fetcher.mockResolvedValue(new Response(JSON.stringify({slug:'fixture',title:'Fixture',version:1,regulation:'Fixture',externalRequirements:'',enrollmentEnabled:true,externalVerification:'automatic'})));
  await expect(promotionApi.get('fixture')).rejects.toThrow();
 });
});

describe('public catalog and private entry contracts',()=>{
 it('keeps pagination allowlisted and strips unexpected catalog data',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({enabled:true,items:[{slug:'fixture',title:'Fixture',ruleVersion:1,winnerCount:1,alternateCount:0,startsAt:'2026-11-23T12:00:00Z',endsAt:null,enrollmentEnabled:true,email:'must-not-survive@example.test'}],pagination:{page:1,pageSize:12,total:1,totalPages:1}})));
  vi.stubGlobal('fetch',fetcher);const data=await promotionApi.catalog();expect(data.items[0]).not.toHaveProperty('email');
  expect(fetcher.mock.calls[0][0]).toBe('/api/listener-account/promotions?page=1&pageSize=12');expect(fetcher.mock.calls[0][1].cache).toBe('no-store');
  await expect(promotionApi.catalog(-1)).rejects.toThrow();expect(fetcher).toHaveBeenCalledTimes(1);
 });
 it('queries the owner endpoint without accepting a profile id',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({data:[],pagination:{page:2,pageSize:10,total:10,totalPages:1}})));vi.stubGlobal('fetch',fetcher);
  await promotionApi.entries(2);expect(fetcher.mock.calls[0][0]).toBe('/api/listener-account/promotion-entries?page=2&pageSize=10');
  expect(fetcher.mock.calls[0][1].credentials).toBe('same-origin');expect(fetcher.mock.calls[0][1].headers.Authorization).toBeUndefined();
 });
 it('never reflects a personal server error in the browser',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('private internal email and CPF',{status:403})));
  await expect(promotionApi.entries()).rejects.toThrow('Não foi possível consultar as promoções.');
 });
});
