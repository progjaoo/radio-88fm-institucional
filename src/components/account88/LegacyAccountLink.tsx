import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useAccount88} from '@/contexts/Account88Context';
import {account88Api} from '@/services/account88';
import {listenerAccount} from '@/services/listener-account';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
export function LegacyAccountLink(){
 const account=useAccount88();const [open,setOpen]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [intent,setIntent]=useState<{challenge:string;expiresAt:string;maskedSource:string;csrf:string}|null>(null),control=useRef<AbortController|null>(null),pending=useRef(false);
 useEffect(()=>{setIntent(null);setEmail('');setPassword('');setError('');setOpen(false);return()=>control.current?.abort();},[account.identityKey]);
 async function run(confirm=false){if(pending.current)return;pending.current=true;setBusy(true);setError('');const request=new AbortController();control.current=request;
  try{const token=await account.getSessionToken();if(!token)throw Error('No session');
   if(confirm){if(!intent||Date.parse(intent.expiresAt)<=Date.now())throw Error('Expired');await account88Api.confirmLinkIntent(token,intent.csrf,intent.challenge,request.signal);setIntent(null);await account.refresh();}
   else{const credentials=await listenerAccount.login({email:email.trim(),password},request.signal);setPassword('');const next=await account88Api.createLinkIntent(token,credentials.csrfToken,request.signal);if(!request.signal.aborted)setIntent({...next,csrf:credentials.csrfToken});}
  }catch{if(!request.signal.aborted){setIntent(null);setError('Não foi possível vincular. Confira o acesso anterior e tente novamente. Seus dados e inscrições foram preservados.');}}
  finally{pending.current=false;if(!request.signal.aborted)setBusy(false);}
 }
 return <div className="space-y-4 border-t border-radio-blue/20 pt-5"><p className="text-sm text-muted-foreground">Já tinha cadastro na rádio? Vincule-o para preservar seus dados, números e inscrições.</p>
  {!open?<Button type="button" variant="outline" className="min-h-11 w-full" onClick={()=>setOpen(true)}>Vincular meu cadastro anterior</Button>:intent?<><p className="text-sm">Confirme o vínculo do cadastro {intent.maskedSource} com sua Conta 88. Depois, o acesso será pela Conta 88.</p><Button type="button" className="min-h-11 w-full whitespace-normal" disabled={busy} onClick={()=>void run(true)}>Confirmar vínculo com a Conta 88</Button><Button variant="link" disabled={busy} onClick={()=>setIntent(null)}>Cancelar vínculo</Button></>:<form aria-label="Comprovar cadastro anterior" onSubmit={(e:FormEvent)=>{e.preventDefault();void run();}} className="space-y-4"><fieldset disabled={busy} className="space-y-4"><div className="space-y-2"><Label htmlFor="legacy-link-email">E-mail do cadastro anterior</Label><Input id="legacy-link-email" name="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="legacy-link-password">Senha do cadastro anterior</Label><Input id="legacy-link-password" name="password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></div><Button className="min-h-11 w-full" type="submit">{busy?'Verificando...':'Comprovar meu cadastro anterior'}</Button></fieldset></form>}
  {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
 </div>;
}
