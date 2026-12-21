import {useEffect,useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {Link,useNavigate,useSearchParams} from 'react-router';
import {useAccount88} from '@/contexts/Account88Context';
import {safeListenerReturn} from '@/services/listener-return';
import {Button} from '@/components/ui/button';
import {Account88Access} from './Account88Access';
import {Account88Profile} from './Account88Profile';
import {LegacyAccountLink} from './LegacyAccountLink';
export function Account88Page({embedded=false}:{embedded?:boolean}){
 const account=useAccount88(),[search]=useSearchParams(),navigate=useNavigate(),[error,setError]=useState('');
 const returnTo=search.getAll('returnTo').length===1?safeListenerReturn(search.get('returnTo')):null;
 useEffect(()=>{if(account.state==='active'&&returnTo)navigate(returnTo,{replace:true});},[account.state,returnTo,navigate]);
 return <section aria-labelledby="listener-account-title" className={embedded?'listener-hub-account':'container max-w-5xl py-10 md:py-16'}><Helmet><title>Conta 88 | Rádio 88 FM</title><meta name="description" content="Seu cadastro de ouvinte da Rádio 88 FM."/><meta name="robots" content="noindex,nofollow,noarchive"/><meta name="referrer" content="no-referrer"/></Helmet>
  {!embedded&&<Link to="/" className="text-sm font-semibold text-radio-blue underline-offset-4 hover:underline">Voltar à rádio</Link>}
  <div className={embedded?'grid items-start gap-5':'mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12'}><header className={embedded?'hidden':'min-w-0'}><h1 id="listener-account-title" className="font-display text-3xl font-extrabold text-foreground md:text-4xl">Conta 88</h1><p className="mt-4 text-muted-foreground">Um só cadastro para participar com a 88.</p><p className="mt-5 text-sm leading-relaxed text-muted-foreground">Use a mesma conta nos sorteios e quando escolher se identificar nas enquetes dos programas.</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">Você pode continuar ouvindo e navegando sem entrar. Nas enquetes, a identificação é opcional.</p>{returnTo&&<p className="mt-5 text-sm font-semibold text-radio-blue-dark">Após entrar e concluir o cadastro, você volta à participação. Nenhum voto ou inscrição é enviado automaticamente.</p>}<nav aria-label="Participação do ouvinte" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold"><Link className="inline-flex min-h-11 items-center text-radio-blue-dark underline underline-offset-4" to="/promocoes">Ver promoções</Link><Link className="inline-flex min-h-11 items-center text-radio-blue-dark underline underline-offset-4" to="/minhas-inscricoes">Minhas inscrições</Link></nav></header>
   <div className={embedded?'listener-hub-account-content min-w-0':'min-w-0 space-y-5 rounded-2xl border border-radio-blue/20 bg-card p-5 sm:p-8'}>
    {account.state==='loading'?<p role="status">Verificando sua Conta 88...</p>:account.state==='error'?<><p role="alert">O acesso à Conta 88 está temporariamente indisponível. Você pode continuar ouvindo a rádio.</p><Button variant="outline" className="min-h-11 w-full" onClick={()=>void account.refresh()}>Tentar novamente</Button></>:account.state==='signed_out'?<><Account88Access initialMode={search.get('tab')==='signup'?'signup':'login'} returnTo={returnTo}/><Link to="/minha-conta?legacy=1" className="inline-flex min-h-11 items-center text-sm text-radio-blue underline">Cadastrei antes: acessar cadastro anterior</Link></>:<><Account88Profile key={account.identityKey}/>{account.state==='onboarding'&&<LegacyAccountLink key={'link-'+account.identityKey}/>}<Button type="button" variant="outline" className="min-h-11 w-full" onClick={()=>void account.signOut().catch(()=>setError('Não foi possível sair. Tente novamente.'))}>Sair da conta</Button></>}
    {account.state==='error'&&account.identityKey&&<Button variant="outline" className="min-h-11 w-full" onClick={()=>void account.signOut().catch(()=>setError('Não foi possível sair. Tente novamente.'))}>Sair da conta</Button>}{account.state==='error'&&<Link to="/minha-conta?legacy=1" className="inline-flex min-h-11 items-center text-sm text-radio-blue underline">Continuar com cadastro anterior</Link>}{error&&<p role="alert">{error}</p>}
   </div>
  </div>
 </section>;
}
