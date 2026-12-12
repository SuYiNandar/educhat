import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { createClient } from '@supabase/supabase-js'
export const approvedUrl = 'https://botfwrnpemrhopjjqcjn.supabase.co'
export function acceptanceEnv() {
 const env = { ...process.env }
 for (const file of ['.env.acceptance.local', '.env.local', '.env']) if (existsSync(file)) {
  for (const [name,value] of Object.entries(parseEnv(readFileSync(file,'utf8')))) env[name] ??= value
 }
 return env
}
export function adminClient(env) {
 if (env.NEXT_PUBLIC_SUPABASE_URL !== approvedUrl) throw Error('PROJECT_URL_MISMATCH')
 const key = env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim()
 if (!key) throw Error('SERVER_KEY_MISSING')
 return createClient(approvedUrl,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(20000)})}})
}
export async function inspect(admin,env) {
 const publicKey=env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 let ref='NON_JWT_PUBLIC_KEY'
 try { ref=JSON.parse(Buffer.from(publicKey.split('.')[1],'base64url').toString()).ref } catch {}
 if(ref !== 'NON_JWT_PUBLIC_KEY' && ref !== 'botfwrnpemrhopjjqcjn') throw Error('PUBLIC_KEY_PROJECT_MISMATCH')
 const settings=await fetch(`${approvedUrl}/auth/v1/settings`,{headers:{apikey:publicKey},signal:AbortSignal.timeout(20000)})
 if(!settings.ok) throw Error(`PUBLIC_KEY_READ_${settings.status}`)
 const read=await admin.from('ai_chat_requests').select('request_id').limit(1)
 if(read.error) throw Error(`SERVER_KEY_READ_${read.status}`)
 const users=[]
 for(let page=1;page<=100;page++) {
  const result=await admin.auth.admin.listUsers({page,perPage:100})
  if(result.error) throw Error(`AUTH_ADMIN_READ_${result.error.status ?? 'ERROR'}`)
  users.push(...result.data.users)
  if(result.data.users.length<100) return {users,ref:'botfwrnpemrhopjjqcjn'}
 }
 throw Error('USER_PAGINATION_LIMIT')
}
