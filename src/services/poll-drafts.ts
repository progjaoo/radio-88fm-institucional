import {subscribeListenerIdentity} from './listener-identity';
interface PollDraft {optionId:string;message:string;}
const drafts=new Map<string,PollDraft>();let generation=0;
subscribeListenerIdentity(reason=>{if(reason!=='login'){++generation;drafts.clear();}});
export const pollDraftGeneration=()=>generation;
export const readPollDraft=(id:string)=>drafts.get(id);
export function savePollDraft(id:string,draft:PollDraft,expectedGeneration:number){if(generation===expectedGeneration)drafts.set(id,draft);}
export const discardPollDraft=(id:string)=>drafts.delete(id);
