import {test} from 'node:test'
import assert from 'node:assert/strict'
import {subscribeReady} from './helpers/realtime-subscription.mjs'
test('acceptance waits for PostgreSQL readiness instead of an early websocket join',async()=>{
 let ready,settled=false
 const channel={on(){return this},subscribe(callback){ready=callback;return this}}
 const promise=subscribeReady({channel(_name,options){assert.equal(options.config.postgres_changes_options.wait,true);return channel}},'direct_messages','conversation_id=eq.synthetic').then(result=>{settled=true;return result})
 await Promise.resolve();assert.equal(settled,false)
 ready('SUBSCRIBED');assert.equal((await promise).channel,channel)
})
