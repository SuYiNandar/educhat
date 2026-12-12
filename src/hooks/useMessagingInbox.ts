'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
import {loadInbox,type InboxRow,type MessageRole} from '@/lib/messaging/data';
export function useMessagingInbox(owner: string|undefined, role:MessageRole) {
  const [state,setState]=useState<{owner:string;rows:InboxRow[];error:boolean;ready:boolean}|null>(null),[revision,setRevision]=useState(0);
  useEffect(()=>{
    if(!owner)return;
    const client=createClient();let active=true,busy=false,again=false;
    async function refresh(){if(busy){again=true;return}busy=true;try{const rows=await loadInbox(client,owner!,role);if(active)setState({owner:owner!,rows,error:false,ready:true})}catch{if(active)setState(previous=>({owner:owner!,rows:previous && previous.owner===owner?previous.rows:[],error:true,ready:true}))}finally{busy=false;if(again&&active){again=false;void refresh()}}}
    let timer:ReturnType<typeof setTimeout>;
    const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(active)void refresh()},120)};
    const visible=()=>{if(document.visibilityState==='visible')schedule()};
    void refresh();
    const channel=client.channel(`inbox-${role}-${owner}`).on('postgres_changes',{event:'*',schema:'public',table:'direct_messages'},schedule).on('postgres_changes',{event:'*',schema:'public',table:'conversations'},schedule).subscribe(status=>{if(status==='SUBSCRIBED')schedule()});
    const interval=setInterval(visible,15000);
    window.addEventListener('educhat:messages-changed',schedule);window.addEventListener('focus',visible);window.addEventListener('online',schedule);document.addEventListener('visibilitychange',visible);
    return()=>{active=false;clearTimeout(timer);clearInterval(interval);window.removeEventListener('educhat:messages-changed',schedule);window.removeEventListener('focus',visible);window.removeEventListener('online',schedule);document.removeEventListener('visibilitychange',visible);void client.removeChannel(channel)};
  },[owner,role,revision]);
  const current=state?.owner===owner?state:null;
  return {rows:current?.rows??[],error:current?.error??false,loading:!current?.ready,retry:()=>setRevision(n=>n+1)};
}
