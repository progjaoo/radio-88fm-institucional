import {Component,createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {ClerkProvider,HandleSSOCallback,useAuth,useClerk,useSignIn,useSignUp} from '@clerk/react';
import {account88Api,account88Enabled,account88PublishableKey,type Account88Result} from '@/services/account88';
import type {ListenerProfile} from '@/services/listener-account';
import {notifyListenerIdentity} from '@/services/listener-identity';
import {safeListenerReturn} from '@/services/listener-return';
export type AuthStep='complete'|'verify_signup'|'verify_signin'|'reset_code'|'reset_password';
interface AuthActions{
 login(email:string,password:string):Promise<AuthStep>;signup(email:string,password:string):Promise<AuthStep>;
 verify(code:string,step:AuthStep):Promise<AuthStep>;google(returnTo?:string|null):Promise<void>;
 startReset(email:string):Promise<AuthStep>;finishReset(password:string):Promise<AuthStep>;
}
interface BridgeValue{loaded:boolean;key:string|null;getToken:()=>Promise<string|null>;signOut:()=>Promise<void>;actions:AuthActions;}
interface Account88ContextValue{
 state:'disabled'|'loading'|'signed_out'|'onboarding'|'active'|'error';profile:ListenerProfile|null;identityKey:string|null;
 getSessionToken:()=>Promise<string|null>;refresh:()=>Promise<void>;signOut:()=>Promise<void>;actions:AuthActions|null;
}
const initial:Account88ContextValue={state:'disabled',profile:null,identityKey:null,getSessionToken:async()=>null,refresh:async()=>{},signOut:async()=>{},actions:null};
const Context=createContext(initial);
export const useAccount88=()=>useContext(Context);
const authError=()=>new Error('Não foi possível entrar. Confira os dados ou tente novamente.');
function checked(result:{error?:unknown}|undefined){if(result?.error)throw authError();}
class BridgeBoundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true};}componentDidCatch(){this.props.onError();}render(){return this.state.failed?null:this.props.children;}
}
function ClerkBridge({publish}:{publish:(value:BridgeValue)=>void}){
 const auth=useAuth(),{signOut:clerkSignOut}=useClerk(),signin=useSignIn(),signup=useSignUp();
 const actions=useMemo<AuthActions>(()=>{
  const finish=async(resource:typeof signin.signIn|typeof signup.signUp):Promise<AuthStep>=>{
   if(resource.status!=='complete')throw authError();
   checked(await resource.finalize({navigate:()=>{}}));return 'complete';
  };
  const afterSignin=async():Promise<AuthStep>=>{
   if(signin.signIn.status==='complete')return finish(signin.signIn);
   if(signin.signIn.status==='needs_client_trust'||signin.signIn.status==='needs_second_factor'){
    checked(await signin.signIn.mfa.sendEmailCode());return 'verify_signin';
   }throw authError();
  };
  return {
   async login(email,password){checked(await signin.signIn.password({emailAddress:email,password}));return afterSignin();},
   async signup(email,password){checked(await signup.signUp.password({emailAddress:email,password}));if(signup.signUp.status==='complete')return finish(signup.signUp);checked(await signup.signUp.verifications.sendEmailCode());return 'verify_signup';},
   async verify(code,step){
    if(step==='verify_signup'){checked(await signup.signUp.verifications.verifyEmailCode({code}));return finish(signup.signUp);}
    if(step==='reset_code'){checked(await signin.signIn.resetPasswordEmailCode.verifyCode({code}));return 'reset_password';}
    checked(await signin.signIn.mfa.verifyEmailCode({code}));return afterSignin();
   },
   async google(returnTo){const target=safeListenerReturn(returnTo??null);checked(await signin.signIn.sso({strategy:'oauth_google',redirectCallbackUrl:target?'/minha-conta/sso-callback?returnTo='+encodeURIComponent(target):'/minha-conta/sso-callback',redirectUrl:target?'/minha-conta?returnTo='+encodeURIComponent(target):'/minha-conta'}));},
   async startReset(email){checked(await signin.signIn.create({identifier:email}));checked(await signin.signIn.resetPasswordEmailCode.sendCode());return 'reset_code';},
   async finishReset(password){checked(await signin.signIn.resetPasswordEmailCode.submitPassword({password}));return afterSignin();},
  };
 },[signin.signIn,signup.signUp]);
 useEffect(()=>{publish({loaded:auth.isLoaded,key:auth.userId&&auth.sessionId?auth.userId+':'+auth.sessionId:null,getToken:()=>auth.getToken(),signOut:()=>clerkSignOut(),actions});},[auth.isLoaded,auth.userId,auth.sessionId,auth.getToken,clerkSignOut,actions,publish]);
 return typeof window!=='undefined'&&window.location.pathname==='/minha-conta/sso-callback'?<HandleSSOCallback navigateToApp={()=>{const target=safeListenerReturn(new URLSearchParams(window.location.search).get('returnTo'));window.location.replace(target?'/minha-conta?returnTo='+encodeURIComponent(target):'/minha-conta');}} navigateToSignIn={()=>window.location.replace('/minha-conta')} navigateToSignUp={()=>window.location.replace('/minha-conta?tab=signup')}/>:null;
}
export function Account88Provider({children,enabled=account88Enabled,publishableKey=account88PublishableKey}:{children:ReactNode;enabled?:boolean;publishableKey?:string}){
 const [client,setClient]=useState(false),[bridge,setBridge]=useState<BridgeValue|null>(null),[failed,setFailed]=useState(false);
 const [data,setData]=useState<{key:string;value:Account88Result}|null>(null);
 const [loading,setLoading]=useState(false),[requestError,setRequestError]=useState(false);
 const live=useRef<BridgeValue|null>(null),controller=useRef<AbortController|null>(null),generation=useRef(0);
 useEffect(()=>{setClient(true);return()=>{++generation.current;controller.current?.abort();};},[]);
 const invalidate=useCallback(()=>{++generation.current;controller.current?.abort();setData(null);setRequestError(false);},[]);
 const publish=useCallback((next:BridgeValue)=>{
  if(live.current?.key!==next.key){invalidate();if(live.current?.loaded)notifyListenerIdentity(next.key?(live.current.key?'expired':'login'):'logout');}
  live.current=next;setBridge(next);
 },[invalidate]);
 const getSessionToken=useCallback(async()=>{
  const current=live.current,key=current?.key;if(!current?.loaded||!key)return null;
  const token=await current.getToken();if(live.current?.key!==key)throw new DOMException('Identity changed','AbortError');return token;
 },[]);
 const refresh=useCallback(async()=>{
  const current=live.current,key=current?.key;if(!current?.loaded||!key)return;
  const ticket=++generation.current;controller.current?.abort();const request=new AbortController();controller.current=request;setLoading(true);setData(null);setRequestError(false);
  try{const token=await getSessionToken();if(!token)throw authError();const value=await account88Api.me(token,request.signal);if(ticket===generation.current&&live.current?.key===key)setData({key,value});}
  catch(error){if(ticket===generation.current&&!request.signal.aborted)setRequestError(true);}
  finally{if(ticket===generation.current)setLoading(false);}
 },[getSessionToken]);
 useEffect(()=>{if(bridge?.loaded&&bridge.key)void refresh();},[bridge?.key,bridge?.loaded,refresh]);
 const signOut=useCallback(async()=>{invalidate();const current=live.current;setBridge(current?{...current,key:null}:null);live.current=null;notifyListenerIdentity('logout');try{await current?.signOut();}catch{setRequestError(true);setFailed(true);throw authError();}},[invalidate]);
 const bridgeError=useCallback(()=>{invalidate();setFailed(true);live.current=null;setBridge(null);},[invalidate]);
 const profile=!loading&&!requestError&&!failed&&data?.key===bridge?.key&&data?.value.state==='active'?data.value.profile:null;
 const state:Account88ContextValue['state']=!enabled?'disabled':!client?'loading':!publishableKey||failed||requestError?'error':!bridge?.loaded?'loading':!bridge.key?'signed_out':loading||data?.key!==bridge.key?'loading':data.value.state==='blocked'?'error':data.value.state;
 return <Context.Provider value={{state,profile,identityKey:bridge?.key??null,getSessionToken,refresh,signOut,actions:bridge?.actions??null}}>
  {children}
  {enabled&&client&&publishableKey&&!failed&&<BridgeBoundary onError={bridgeError}><ClerkProvider publishableKey={publishableKey}><ClerkBridge publish={publish}/></ClerkProvider></BridgeBoundary>}
 </Context.Provider>;
}
