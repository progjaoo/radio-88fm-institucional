import {useEffect,useRef,useState,type FormEvent} from 'react';
import {Link} from 'react-router';
import {useAccount88} from '@/contexts/Account88Context';
import {account88Api,Account88Error} from '@/services/account88';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {formatBrazilianPhone} from '@/lib/phone';
import {formatCpf,validCpf} from '@/lib/cpf';
const empty={name:'',neighborhood:'',city:'',phone:''};
export function Account88Profile(){
 const account=useAccount88(),profile=account.profile;const [form,setForm]=useState(profile?{name:profile.name,neighborhood:profile.neighborhood,city:profile.city,phone:profile.phone}:empty),[cpf,setCpf]=useState(''),[privacy,setPrivacy]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const control=useRef<AbortController|null>(null),pending=useRef(false);
 useEffect(()=>{setForm(account.profile?{name:account.profile.name,neighborhood:account.profile.neighborhood,city:account.profile.city,phone:account.profile.phone}:empty);setCpf('');setPrivacy(false);setError('');setNotice('');return()=>control.current?.abort();},[account.identityKey,account.profile?.id]);
 async function submit(event:FormEvent){event.preventDefault();if(pending.current)return;if(!profile&&!validCpf(cpf)){setError('Informe um CPF válido, com 11 dígitos.');return;}pending.current=true;setBusy(true);setError('');setNotice('');const request=new AbortController();control.current=request;
  try{const token=await account.getSessionToken();if(!token)throw new Account88Error(401);const values={...form,phone:form.phone.replace(/\D/g,'')};if(profile)await account88Api.updateProfile(token,values,request.signal);else await account88Api.completeProfile(token,{...values,cpf:cpf.replace(/\D/g,''),privacyAccepted:true},request.signal);setCpf('');await account.refresh();if(!request.signal.aborted)setNotice('Cadastro salvo.');}
  catch(cause){if(!request.signal.aborted)setError(cause instanceof Account88Error?cause.message:'Não foi possível salvar o cadastro. Tente novamente.');}
  finally{pending.current=false;if(!request.signal.aborted)setBusy(false);}
 }
 return <div className="space-y-5"><h2 className="font-display text-xl font-bold">{profile?'Seus dados':'Complete sua Conta 88'}</h2>{!profile&&<p className="text-sm text-muted-foreground">Preencha todos os campos para concluir seu cadastro. Seus dados serão reutilizados nos sorteios e quando você escolher se identificar em uma enquete.</p>}
  <form aria-label={profile?'Atualizar Conta 88':'Completar Conta 88'} onSubmit={submit} className="space-y-5"><fieldset disabled={busy} className="min-w-0 space-y-5"><div className="grid min-w-0 gap-5 sm:grid-cols-2">
   {([['name','Nome completo','name'],['neighborhood','Bairro','address-level3'],['city','Cidade','address-level2'],['phone','WhatsApp com DDD','tel-national']] as const).map(([key,label,autocomplete])=><div key={key} className={key==='name'||key==='phone'?'space-y-2 sm:col-span-2':'space-y-2'}><Label htmlFor={'a88-'+key}>{label}</Label><Input id={'a88-'+key} name={key} type={key==='phone'?'tel':'text'} autoComplete={autocomplete} required maxLength={key==='name'?160:key==='phone'?15:120} value={key==='phone'?formatBrazilianPhone(form[key]):form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></div>)}
  </div>
  {profile?<><div className="space-y-2"><Label htmlFor="a88-email">E-mail (não editável)</Label><Input id="a88-email" readOnly value={profile.email}/></div><div className="space-y-2"><Label htmlFor="a88-cpf">CPF (não editável)</Label><Input id="a88-cpf" readOnly value={profile.cpfMasked}/></div></>:<><div className="space-y-2"><Label htmlFor="a88-cpf">CPF</Label><Input id="a88-cpf" name="cpf" required inputMode="numeric" autoComplete="off" minLength={14} maxLength={14} placeholder="000.000.000-00" value={cpf} onChange={e=>{setCpf(formatCpf(e.target.value));setError('');}} onBlur={()=>{if(cpf&&!validCpf(cpf))setError('Informe um CPF válido, com 11 dígitos.');}}/></div><label className="flex items-start gap-3 text-sm"><input type="checkbox" name="privacyAccepted" required checked={privacy} onChange={e=>setPrivacy(e.target.checked)} className="mt-1 h-4 w-4 accent-radio-blue"/><span>Li e aceito o <Link to="/privacidade" target="_blank" rel="noopener noreferrer" className="text-radio-blue underline">aviso de privacidade</Link> para criar meu cadastro.</span></label></>}
  <Button className="min-h-11 w-full" type="submit">{busy?'Salvando...':profile?'Salvar alterações':'Concluir meu cadastro'}</Button></fieldset></form>
  {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}{notice&&<p role="status">{notice}</p>}
 </div>;
}
