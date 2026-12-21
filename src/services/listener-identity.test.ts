import { afterEach, describe, expect, it, vi } from 'vitest';
import { listenerAccount } from './listener-account';
import { notifyListenerIdentity } from './listener-identity';
afterEach(() => vi.unstubAllGlobals());
describe('shared private identity invalidation', () => {
  it('does not treat simultaneous anonymous summary/profile requests as an account error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', {status:401})));
    expect(await Promise.all([listenerAccount.summary(), listenerAccount.session()])).toEqual([null,null]);
  });
  it('drops a delayed parsed profile after logout instead of restoring personal data', async () => {
    let finish!: (value:unknown) => void;
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok:true, json:() => new Promise(resolve => {finish=resolve;}) })));
    const pending=listenerAccount.session();
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    notifyListenerIdentity('logout');
    finish({csrfToken:'synthetic',expiresAt:'2026-12-01T12:00:00Z',profile:{id:'owner',name:'Synthetic',city:'City',neighborhood:'Area',phone:'000',email:'fixture@example.test',cpfMasked:'***',origin:'web'}});
    await expect(pending).rejects.toMatchObject({name:'AbortError'});
  });
  it('decodes only summary fields even if upstream accidentally adds a full profile', async () => {
    vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({authenticated:true,subject:'11111111-1111-4111-8111-111111111111',displayName:'Synthetic',csrfToken:'synthetic',expiresAt:'2026-12-01T12:00:00Z',profile:{email:'must-not-propagate@example.test'}}))));
    const result=await listenerAccount.summary();expect(result).not.toHaveProperty('profile');
  });
});
