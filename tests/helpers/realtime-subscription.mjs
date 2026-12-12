import {randomUUID} from 'node:crypto'
/** SUBSCRIBED must mean the PostgreSQL listener is ready before a test writes. */
export async function subscribeReady(client,table,filter,onChannel=()=>{}) {
 const received=[];let channel
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('REALTIME_SUBSCRIBE_TIMEOUT')),22000)
  channel=client.channel(`acceptance-${randomUUID()}`,{config:{postgres_changes_options:{wait:true,timeout:15000}}})
   .on('postgres_changes',{event:'*',schema:'public',table,filter},payload=>received.push(payload))
   .subscribe(status=>{
    if(status==='SUBSCRIBED'){clearTimeout(timer);resolve()}
    if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){clearTimeout(timer);reject(Error('REALTIME_CHANNEL_ERROR'))}
   })
  onChannel(channel)
 })
 return {received,channel}
}
export async function waitForEvent(subscription,id,timeout=15000) {
 const deadline=Date.now()+timeout
 while(Date.now()<deadline){if(subscription.received.some(payload=>payload.new?.id===id))return;await new Promise(resolve=>setTimeout(resolve,100))}
 throw Error('REALTIME_EVENT_TIMEOUT')
}
