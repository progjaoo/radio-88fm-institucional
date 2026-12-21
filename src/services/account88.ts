import {receiptSchema,ownEntriesSchema} from './promotion';
import {z} from 'zod';
import type {ListenerProfile,ProfileChanges} from './listener-account';
import {listenerIdentityEpoch} from './listener-identity';
export const account88Enabled=import.meta.env.VITE_ACCOUNT88_ENABLED==='true';
export const account88PollsEnabled=account88Enabled&&import.meta.env.VITE_ACCOUNT88_IDENTIFIED_POLLS_ENABLED==='true';
export const account88MusicRequestsEnabled=account88Enabled&&import.meta.env.VITE_MUSIC_REQUESTS_ENABLED==='true';
export const account88PublishableKey=import.meta.env.VITE_ACCOUNT88_CLERK_PUBLISHABLE_KEY??'';
const profileSchema=z.object({id:z.string(),name:z.string(),neighborhood:z.string(),city:z.string(),phone:z.string(),email:z.string(),cpfMasked:z.string(),origin:z.string()});
const stateSchema=z.object({state:z.enum(['onboarding','active','blocked']),publicAccountId:z.string().nullable(),profile:profileSchema.nullable()});
const musicRequestStatusSchema=z.enum(['received','reviewing','attended','not_attended']);
const musicRequestSchema=z.object({id:z.string().uuid(),receipt:z.string(),songTitle:z.string(),artist:z.string(),message:z.string().nullable(),programName:z.string().nullable(),status:musicRequestStatusSchema,createdAt:z.string(),statusChangedAt:z.string().optional()});
const musicRequestListSchema=z.object({items:z.array(musicRequestSchema),page:z.number(),pageSize:z.number(),total:z.number()});
const musicRequestReceiptSchema=z.object({id:z.string().uuid(),receipt:z.string(),status:musicRequestStatusSchema,createdAt:z.string(),nextAllowedAt:z.string(),replayed:z.boolean()});
export type Account88Result=z.infer<typeof stateSchema>;
export type Account88MusicRequest=z.infer<typeof musicRequestSchema>;
export type Account88MusicRequestReceipt=z.infer<typeof musicRequestReceiptSchema>;
export type CompleteProfileInput=ProfileChanges&{cpf:string;privacyAccepted:true};
export class Account88Error extends Error{
 constructor(public status:number,public code?:string,public details?:unknown){super(code==='MUSIC_REQUEST_QUOTA_REACHED'?'Você já enviou um pedido recentemente. Aguarde o horário indicado para tentar novamente.':code==='ACCOUNT88_CPF_IN_USE'||code==='CPF_ALREADY_REGISTERED'||code==='ACCOUNT88_PROFILE_CONFLICT'?'Este CPF já possui cadastro. Use “Cadastrei antes” para vincular com segurança.':code==='POLL_ALREADY_SUBMITTED'?'Você já participou desta enquete. Cada enquete aceita uma participação por dispositivo ou Conta 88.':status===401?'Sua sessão expirou. Entre novamente.':status===409?'Não foi possível concluir. Confira seu cadastro ou use “Cadastrei antes”.':status===429?'Muitas tentativas. Aguarde alguns minutos.':'Não foi possível concluir. Tente novamente.');}
}
async function request(token:string,path:string,method='GET',body?:unknown,signal?:AbortSignal,csrfToken?:string,deviceToken?:string,idempotencyKey?:string){
 const epoch=listenerIdentityEpoch();if(!token)throw new Account88Error(401);
 const link=path.startsWith('/link-intents');
 const response=await fetch((link?'/api/listener-account/account88':'/api/account88')+path,{method,signal,credentials:link?'same-origin':'omit',cache:'no-store',headers:{Accept:'application/json',Authorization:'Bearer '+token,...(body!==undefined?{'Content-Type':'application/json'}:{}),...(csrfToken?{'X-CSRF-Token':csrfToken}:{}),...(deviceToken?{'X-Device-Token':deviceToken}:{}),...(idempotencyKey?{'Idempotency-Key':idempotencyKey}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const value=await response.json().catch(()=>null);
 if(signal?.aborted||epoch!==listenerIdentityEpoch())throw new DOMException('Identity changed','AbortError');
 if(!response.ok)throw new Account88Error(response.status,typeof value?.code==='string'?value.code:undefined,value?.details);
 return value;
}
export const account88Api={
 async me(token:string,signal?:AbortSignal):Promise<Account88Result>{return stateSchema.parse(await request(token,'/me','GET',undefined,signal));},
 async completeProfile(token:string,input:CompleteProfileInput,signal?:AbortSignal):Promise<ListenerProfile>{return profileSchema.parse(await request(token,'/profile/complete','POST',input,signal));},
 async updateProfile(token:string,input:ProfileChanges,signal?:AbortSignal):Promise<ListenerProfile>{return profileSchema.parse(await request(token,'/profile','PATCH',input,signal));},
 async createLinkIntent(token:string,csrf:string,signal?:AbortSignal):Promise<{challenge:string;expiresAt:string;maskedSource:string}>{return request(token,'/link-intents','POST',{},signal,csrf);},
 async confirmLinkIntent(token:string,csrf:string,challenge:string,signal?:AbortSignal):Promise<ListenerProfile>{return profileSchema.parse(await request(token,'/link-intents/confirm','POST',{challenge},signal,csrf));},
 async entries(token:string,page=1,signal?:AbortSignal){return ownEntriesSchema.parse(await request(token,`/promotion-entries?page=${page}&pageSize=12`,'GET',undefined,signal));},
 async enroll(token:string,slug:string,input:{ruleVersion:number;accepted:true},signal?:AbortSignal){return receiptSchema.parse(await request(token,`/promotions/${encodeURIComponent(slug)}/entries`,'POST',input,signal));},
 async submitIdentifiedPoll(token:string,pollId:string,deviceToken:string,input:unknown,signal?:AbortSignal){return request(token,`/polls/${encodeURIComponent(pollId)}/submit`,'POST',input,signal,undefined,deviceToken);},
 async myMusicRequests(token:string,page=1,signal?:AbortSignal){return musicRequestListSchema.parse(await request(token,`/music-requests?page=${page}&pageSize=10`,'GET',undefined,signal));},
 async musicRequests(token:string,input:{songTitle:string;artist:string;message?:string},idempotencyKey:string,signal?:AbortSignal){return musicRequestReceiptSchema.parse(await request(token,'/music-requests','POST',input,signal,undefined,undefined,idempotencyKey));},
};
