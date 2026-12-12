import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GoogleGenAI } from '@google/genai'

test('installed Gemini transport preserves provider status and makes one HTTP attempt without SDK retries', async()=>{
 const original=globalThis.fetch
 try {
  for(const status of [404,429,503]){
   let calls=0
   globalThis.fetch=async()=>{calls++;return Response.json({error:{code:status,message:'Synthetic provider error',status:status===404?'NOT_FOUND':status===429?'RESOURCE_EXHAUSTED':'UNAVAILABLE'}},{status})}
   const ai=new GoogleGenAI({apiKey:'synthetic-test-only',httpOptions:{timeout:1000}})
   await assert.rejects(ai.models.generateContent({model:'synthetic',contents:'test'}),error=>error.status===status)
   assert.equal(calls,1)
  }
 } finally {globalThis.fetch=original}
})
