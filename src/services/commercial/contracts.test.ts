import { describe, expect, it } from 'vitest';
import { commercialDestination, inquirySchema } from './contracts';
const valid = { schemaVersion:1, contact:{name:'Contato de teste',email:'TEST@example.test',company:'Empresa de teste',city:'Volta Redonda',phone:null,role:null},campaign:{programId:null,format:null,desiredPeriod:null,message:null},preferences:{commercialUpdatesRequested:false},privacyVersion:'commercial-v1'};
describe('commercial contracts',()=>{
 it('keeps one local page until an explicit HTTPS origin exists',()=>{expect(commercialDestination(undefined)).toBe('/anuncie');expect(commercialDestination('https://comercial.example')).toBe('https://comercial.example');for(const value of ['javascript:alert(1)','http://example.test','https://user:pass@example.test','https://example.test/redirect','https://example.test?url=evil'])expect(commercialDestination(value)).toBe('/anuncie');});
 it('normalizes contact email and keeps marketing optional',()=>{const parsed=inquirySchema.parse(valid);expect(parsed.contact.email).toBe('test@example.test');expect(parsed.preferences.commercialUpdatesRequested).toBe(false);});
 it('rejects unrecognized and listener data',()=>{expect(inquirySchema.safeParse({...valid,cpf:'12345678900'}).success).toBe(false);expect(inquirySchema.safeParse({...valid,privacyVersion:'unknown'}).success).toBe(false);});
});
