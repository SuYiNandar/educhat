// Approved provider diagnostic. Reports only status/category, never raw errors or keys.
import { GoogleGenAI } from '@google/genai'
import { acceptanceEnv } from './helpers/acceptance-config.mjs'
const env=acceptanceEnv()
const numbered=Object.entries(env).filter(([name,value])=>/^GEMINI_API_KEYS([1-9]|[12][0-9]|3[0-2])$/.test(name)&&value.trim()).map(([,value])=>value.trim())
const keys=[...new Set(numbered.length?numbered:[env.GEMINI_API_KEY?.trim()].filter(Boolean))]
console.log(`SERVER_GEMINI_KEYS_PRESENT: ${keys.length>0?'YES':'NO'}`)
console.log(`MODEL_CONFIGURATION: ${env.GEMINI_MODEL?.trim()||'gemini-2.5-flash'}`)
for(let i=0;i<keys.length;i++){
 const ai=new GoogleGenAI({apiKey:keys[i],httpOptions:{timeout:14000}})
 try{
  const model=await ai.models.get({model:env.GEMINI_MODEL?.trim()||'gemini-2.5-flash'})
  console.log(`KEY_${i+1}_MODEL_ACCESS: ${model.name?'PASS':'UNKNOWN'}`)
  if(process.argv.includes('--generate')){
   const response=await ai.models.generateContent({model:env.GEMINI_MODEL?.trim()||'gemini-2.5-flash',contents:'Reply with OK.',config:{maxOutputTokens:64}})
   console.log(`KEY_${i+1}_GENERATE: ${response.text?.trim()?'PASS':'EMPTY_OUTPUT'}`)
  }
 }catch(error){
  const status=Number(error?.status)||0
  const message=String(error?.message||'').toLowerCase()
  const category=message.includes('leaked')?'KEY_REPORTED_LEAKED':message.includes('expired')?'KEY_EXPIRED':message.includes('api key not valid')?'KEY_INVALID':status===429?'RATE_OR_QUOTA':status===404?'MODEL_NOT_FOUND':status===403?'PERMISSION_DENIED':status>=500?'PROVIDER_SERVER_ERROR':'OTHER_OR_TRANSPORT'
  console.log(`KEY_${i+1}_PROVIDER_STATUS: ${status}`)
  console.log(`KEY_${i+1}_PROVIDER_CATEGORY: ${category}`)
  const safeName=/^[A-Za-z]+$/.test(error?.name||'')?error.name:'UNKNOWN'
  console.log(`KEY_${i+1}_ERROR_TYPE: ${safeName}`)
  for(const [label,pattern] of [['RETRY_CONFIG',/retry|attempt/],['NETWORK',/fetch failed|network|enotfound|econn|certificate/],['TIMEOUT',/timeout|timed out/],['ARGUMENT',/invalid|argument|must be|not supported/]]) console.log(`KEY_${i+1}_${label}: ${pattern.test(message)?'YES':'NO'}`)
 }
}
