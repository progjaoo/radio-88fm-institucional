import {act,cleanup,render,screen,waitFor,fireEvent} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {Account88Provider,useAccount88} from './Account88Context';
const sdk=vi.hoisted(()=>({auth:{isLoaded:true,userId:'user_a',sessionId:'sess_a',getToken:vi.fn()},signOut:vi.fn(),signIn:{},signUp:{},setActive:vi.fn()}));
vi.mock('@clerk/react',()=>({ClerkProvider:({children}:any)=>children,useAuth:()=>sdk.auth,useClerk:()=>({signOut:sdk.signOut}),useSignIn:()=>({isLoaded:true,signIn:sdk.signIn,setActive:sdk.setActive}),useSignUp:()=>({isLoaded:true,signUp:sdk.signUp,setActive:sdk.setActive}),HandleSSOCallback:()=>null}));
const profile={id:'profile_a',name:'Synthetic Name',neighborhood:'Centro',city:'City',phone:'24999999999',email:'synthetic@example.test',cpfMasked:'***.***.***-09',origin:'web'};
const fetcher=vi.fn();
let latest:ReturnType<typeof useAccount88>;
function Probe(){const account=useAccount88();latest=account;return <><p>{account.state}</p><p>{account.profile?.name}</p><button onClick={()=>void account.refresh()}>Refresh</button><button onClick={()=>void account.signOut()}>Logout</button><p>Public player</p></>;}
function mount(enabled=true,publishableKey='pk_test_Zml4dHVyZS5jbGVyay5hY2NvdW50cy5kZXY'){return render(<Account88Provider enabled={enabled} publishableKey={publishableKey}><Probe/></Account88Provider>);}
beforeEach(()=>{sdk.auth={isLoaded:true,userId:'user_a',sessionId:'sess_a',getToken:vi.fn().mockResolvedValue('aaa.bbb.ccc')};sdk.signOut.mockReset().mockResolvedValue(undefined);sdk.signIn={};sdk.signUp={};fetcher.mockReset().mockResolvedValue(new Response(JSON.stringify({state:'active',publicAccountId:'public_a',profile})));vi.stubGlobal('fetch',fetcher);});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('Account88 isolated authentication bridge',()=>{
 it('keeps public content usable with flag off and no key',async()=>{mount(false,'');expect(screen.getByText('disabled')).toBeInTheDocument();expect(screen.getByText('Public player')).toBeInTheDocument();expect(fetcher).not.toHaveBeenCalled();});
 it('keeps public content usable with enabled flag but absent key',async()=>{mount(true,'');await screen.findByText('error');expect(screen.getByText('Public player')).toBeInTheDocument();expect(fetcher).not.toHaveBeenCalled();});
 it('keeps an unverified email signup pending and does not fetch a business profile',async()=>{
  sdk.auth={...sdk.auth,userId:null,sessionId:null};
  Object.assign(sdk.signUp,{status:'missing_requirements',password:vi.fn().mockResolvedValue({error:null}),verifications:{sendEmailCode:vi.fn().mockResolvedValue({error:null})},finalize:vi.fn()});
  mount();await screen.findByText('signed_out');let step:string;
  await act(async()=>{step=await latest.actions!.signup('synthetic@example.test','long synthetic password');});
  expect(step!).toBe('verify_signup');expect((sdk.signUp as any).finalize).not.toHaveBeenCalled();expect(fetcher).not.toHaveBeenCalled();
 });
 it('starts the Clerk password recovery flow without storing account data',async()=>{
  const create=vi.fn().mockResolvedValue({error:null}),sendCode=vi.fn().mockResolvedValue({error:null});
  sdk.auth={...sdk.auth,userId:null,sessionId:null};
  Object.assign(sdk.signIn,{status:'needs_first_factor',create,resetPasswordEmailCode:{sendCode}});
  mount();await screen.findByText('signed_out');
  let step:string;
  await act(async()=>{step=await latest.actions!.startReset('synthetic@example.test');});
  expect(step!).toBe('reset_code');expect(create).toHaveBeenCalledWith({identifier:'synthetic@example.test'});expect(sendCode).toHaveBeenCalledTimes(1);
  expect(localStorage.length).toBe(0);expect(sessionStorage.length).toBe(0);
 });
 it('loads only the verified business profile and exposes no CPF in storage',async()=>{const storage=vi.spyOn(Storage.prototype,'setItem');mount();await screen.findByText(profile.name);expect(screen.getByText('active')).toBeInTheDocument();expect(storage).not.toHaveBeenCalled();storage.mockRestore();});
 it('never accepts an old account response after a session switch',async()=>{
  let resolve!:(value:Response)=>void;fetcher.mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));const view=mount();await waitFor(()=>expect(fetcher).toHaveBeenCalledTimes(1));
  sdk.auth={...sdk.auth,userId:'user_b',sessionId:'sess_b'};
  fetcher.mockResolvedValue(new Response(JSON.stringify({state:'onboarding',publicAccountId:'public_b',profile:null})));
  view.rerender(<Account88Provider enabled publishableKey="pk_test_Zml4dHVyZS5jbGVyay5hY2NvdW50cy5kZXY"><Probe/></Account88Provider>);
  await screen.findByText('onboarding');await act(async()=>resolve(new Response(JSON.stringify({state:'active',publicAccountId:'public_a',profile}))));
  expect(screen.queryByText(profile.name)).not.toBeInTheDocument();
 });
 it('clears private account state when the Clerk session expires',async()=>{
  const view=mount();await screen.findByText(profile.name);
  sdk.auth={...sdk.auth,userId:null,sessionId:null};
  view.rerender(<Account88Provider enabled publishableKey="pk_test_Zml4dHVyZS5jbGVyay5hY2NvdW50cy5kZXY"><Probe/></Account88Provider>);
  await screen.findByText('signed_out');
  expect(screen.queryByText(profile.name)).not.toBeInTheDocument();
  expect(latest.identityKey).toBeNull();
 });
 it('fails closed when Clerk cannot complete logout',async()=>{
  sdk.signOut.mockRejectedValueOnce(new Error('synthetic provider failure'));
  mount();await screen.findByText(profile.name);
  await act(async()=>{await expect(latest.signOut()).rejects.toThrow('Não foi possível entrar. Confira os dados ou tente novamente.');});
  expect(screen.queryByText(profile.name)).not.toBeInTheDocument();
  expect(latest.state).toBe('error');
 });
 it('logout clears private state and preserves the anonymous device token',async()=>{localStorage.setItem('radio88.listener-registration.v2.device-token','existing-opaque-device');mount();await screen.findByText(profile.name);fireEvent.click(screen.getByText('Logout'));await waitFor(()=>expect(sdk.signOut).toHaveBeenCalled());expect(localStorage.getItem('radio88.listener-registration.v2.device-token')).toBe('existing-opaque-device');expect(screen.queryByText(profile.name)).not.toBeInTheDocument();});
});
