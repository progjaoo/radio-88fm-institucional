import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router';
import {HelmetProvider} from 'react-helmet-async';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import PromotionEntry from './PromotionEntry';
import MyPromotionEntries from './MyPromotionEntries';
import {promotionApi} from '@/services/promotion';
import {listenerAccount} from '@/services/listener-account';
import {account88Api} from '@/services/account88';
import {notifyListenerIdentity} from '@/services/listener-identity';
const mock=vi.hoisted(()=>({account:{state:'active',profile:{id:'profile_a',name:'Synthetic',neighborhood:'Centro',city:'City',phone:'24999999999',email:'synthetic@example.test',cpfMasked:'***.***.***-09',origin:'web'},identityKey:'session_a',getSessionToken:vi.fn(),refresh:vi.fn(),signOut:vi.fn(),actions:null}}));
vi.mock('@/contexts/Account88Context',()=>({useAccount88:()=>mock.account}));
vi.mock('@/services/listener-account',()=>({listenerAccount:{session:vi.fn()}}));
vi.mock('@/services/promotion',async original=>({...await original<typeof import('@/services/promotion')>(),promotionApi:{get:vi.fn(),enroll:vi.fn(),entries:vi.fn()}}));
vi.mock('@/services/account88',async original=>({...await original<typeof import('@/services/account88')>(),account88Api:{enroll:vi.fn(),entries:vi.fn()}}));
const promotion={slug:'fixture',title:'Synthetic promotion',version:1,regulation:'Synthetic regulation',externalRequirements:'',enrollmentEnabled:true,externalVerification:'manual_by_marketing' as const};
const receipt={created:true,receipt:'11111111-1111-4111-8111-111111111111',registrationNumber:'42',ruleVersion:1,acceptedAt:'2026-12-14T12:00:00Z'};
const entries={data:[],pagination:{page:1,pageSize:12,total:0,totalPages:0}};
function show(entriesPage=false){return render(<HelmetProvider><MemoryRouter initialEntries={[entriesPage?'/minhas-inscricoes':'/promocoes/fixture']}><Routes><Route path="/promocoes/:slug" element={<PromotionEntry/>}/><Route path="/minhas-inscricoes" element={<MyPromotionEntries/>}/></Routes></MemoryRouter></HelmetProvider>);}
beforeEach(()=>{vi.clearAllMocks();mock.account.state='active';mock.account.identityKey='session_a';mock.account.getSessionToken.mockResolvedValue('aaa.bbb.ccc');vi.mocked(promotionApi.get).mockResolvedValue(promotion);vi.mocked(listenerAccount.session).mockResolvedValue(null);vi.mocked(account88Api.enroll).mockResolvedValue(receipt);vi.mocked(account88Api.entries).mockResolvedValue(entries);});
afterEach(cleanup);
describe('Clerk promotions coexistence',()=>{
 it('requires fresh explicit acceptance and uses V2 without reading legacy session',async()=>{show();await screen.findByText(promotion.regulation);await waitFor(()=>expect(screen.queryByText('Verificando sua sessão…')).not.toBeInTheDocument());expect(account88Api.enroll).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Confirmar inscrição'}));await screen.findByText('Inscrição nº 000042');expect(account88Api.enroll).toHaveBeenCalledWith('aaa.bbb.ccc','fixture',{ruleVersion:1,accepted:true},expect.any(AbortSignal));expect(listenerAccount.session).not.toHaveBeenCalled();expect(promotionApi.enroll).not.toHaveBeenCalled();});
 it('never falls back to a valid legacy session for incomplete Clerk identity',async()=>{mock.account.state='onboarding';vi.mocked(listenerAccount.session).mockResolvedValue({profile:mock.account.profile,csrfToken:'legacy',expiresAt:'2099'});show();await screen.findByText(promotion.regulation);await screen.findByRole('link',{name:'Entrar ou criar minha conta'});expect(listenerAccount.session).not.toHaveBeenCalled();expect(account88Api.enroll).not.toHaveBeenCalled();});
 it('loads own entries with V2 and clears an old response after logout',async()=>{let resolve!:(value:unknown)=>void;vi.mocked(account88Api.entries).mockImplementationOnce(()=>new Promise(r=>resolve=r));const view=show(true);await waitFor(()=>expect(account88Api.entries).toHaveBeenCalledTimes(1));mock.account.state='signed_out';mock.account.identityKey=null;act(()=>notifyListenerIdentity('logout'));view.rerender(<HelmetProvider><MemoryRouter><MyPromotionEntries/></MemoryRouter></HelmetProvider>);await act(async()=>resolve(entries));await screen.findByText('Entre para consultar suas inscrições');expect(screen.queryByText('Você ainda não tem inscrições')).not.toBeInTheDocument();expect(promotionApi.entries).not.toHaveBeenCalled();});
});
