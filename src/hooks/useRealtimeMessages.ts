'use client';
import {useCallback,useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
import {mergeMessages} from '@/lib/messages';
import {acknowledgeReadMessages} from '@/lib/messaging/data';
import type {DirectMessage} from '@/types';
export function useRealtimeMessages(conversationId:string, initialMessages:DirectMessage[], currentUserId:string) {
  const key=`${currentUserId}:${conversationId}`;
  const [state,setState]=useState<{key:string;rows:DirectMessage[];loading:boolean;error:string}|null>(null);
  const addMessage=useCallback((row:DirectMessage)=>{if(row.conversation_id===conversationId)setState(previous=>previous?.key===key?{...previous,rows:mergeMessages(previous.rows,[row])}:previous)},[key,conversationId]);
  useEffect(()=>{
    if(!currentUserId||!conversationId)return;
    const client=createClient();let active=true,busy=false,again=false;
    async function catchUp(){
      if(busy){again=true;return}busy=true;
      setState(previous=>previous?.key===key?previous:{key,rows:[],loading:true,error:''});
      try{
        let offset=0;const snapshot:DirectMessage[]=[];
        while(active){const result=await client.from('direct_messages').select('*').eq('conversation_id',conversationId).order('created_at').order('id').range(offset,offset+499).retry(false);if(result.error||!Array.isArray(result.data)||result.data.some(row=>row.conversation_id!==conversationId))throw Error('Unavailable');snapshot.push(...result.data as DirectMessage[]);if(result.data.length<500)break;offset+=500}
        if(!active)return;
        setState(previous=>({key,rows:mergeMessages(previous?.key===key?previous.rows:[],snapshot),loading:false,error:''}));
        await markRead();
      }catch{if(active)setState(previous=>({key,rows:previous?.key===key?previous.rows:[],loading:false,error:'Messages could not refresh. Retrying automatically.'}))}
      finally{busy=false;if(again&&active){again=false;void catchUp()}}
    }
    async function markRead(){
      try{const changed=await acknowledgeReadMessages(client,conversationId,currentUserId);if(active&&changed)window.dispatchEvent(new Event('educhat:messages-changed'))}
      catch{if(active)setState(previous=>previous?.key===key?{...previous,error:'Read status could not be saved. Reconnecting will retry.'}:previous)}
    }
    void catchUp();
    const channel=client.channel(`dm-${conversationId}`).on('postgres_changes',{event:'*',schema:'public',table:'direct_messages',filter:`conversation_id=eq.${conversationId}`},payload=>{if(!active||!('id'in payload.new)||payload.new.conversation_id!==conversationId)return;addMessage(payload.new as DirectMessage);if(payload.new.sender_id!==currentUserId&&!payload.new.is_read)void markRead();window.dispatchEvent(new Event('educhat:messages-changed'))}).subscribe(status=>{if(!active)return;if(status==='SUBSCRIBED')void catchUp();else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')setState(previous=>({key,rows:previous?.key===key?previous.rows:[],loading:previous?.key===key?previous.loading:true,error:'Live updates unavailable. Messages will refresh automatically.'}))});
    const interval=setInterval(()=>{void catchUp()},15000),resume=()=>{void catchUp()};window.addEventListener('online',resume);window.addEventListener('focus',resume);
    return()=>{active=false;clearInterval(interval);window.removeEventListener('online',resume);window.removeEventListener('focus',resume);void client.removeChannel(channel)};
  },[conversationId,currentUserId,key,addMessage]);
  const current=state?.key===key?state:null;
  return {messages:currentUserId?mergeMessages(initialMessages,current?.rows??[]).filter(m=>m.conversation_id===conversationId):[],addMessage,connectionError:current?.error??'',loading:current?.loading??true};
}
