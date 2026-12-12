import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import * as jsxRuntime from 'react/jsx-runtime'
function load(file,mocks={},env={}){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:name=>{if(name in mocks)return mocks[name];if(name==='react/jsx-runtime')return jsxRuntime;throw Error('Unexpected import '+name)},process:{env},URL});return exports}
const origin=env=>load('src/lib/auth/redirects.ts',{},env).authOrigin
function callback(options={}){
 const calls=[];const env={NODE_ENV:'production',SITE_URL:'https://confirmed.example',...options.env}
 class NextResponse extends Response {static redirect(url){return new NextResponse(null,{status:307,headers:{Location:String(url)}})}}
 const client={auth:{verifyOtp:async value=>{calls.push(['verify',value]);if(options.throw)throw Error('PRIVATE TOKEN DIAGNOSTIC');return{error:options.error||null}},exchangeCodeForSession:async code=>{calls.push(['exchange',code]);return{error:options.error||null}},getUser:async()=>({data:{user:options.user===null?null:{id:'owner'}},error:null})},from(table){assert.equal(table,'profiles');return{select(value){assert.equal(value,'role');return this},eq(){return this},single:async()=>({data:options.profile===null?null:{role:options.role||'student'}})}}}
 const route=load('src/app/(auth)/auth/callback/route.ts',{'next/server':{NextResponse},'@/lib/supabase/server':{createClient:async()=>client},'@/lib/auth/redirects':{authOrigin:origin(env)}},env)
 return{calls,get:query=>route.GET(new Request('https://attacker-host.example/auth/callback?'+query))}
}
test('production callbacks require a configured HTTPS canonical origin and reject unsafe values',()=>{
 assert.throws(()=>origin({NODE_ENV:'production'})('https://attacker.example'))
 for(const SITE_URL of ['http://public.example','https://user:pass@site.example','https://site.example/other','https://site.example?next=evil','javascript:alert(1)'])assert.throws(()=>origin({SITE_URL})('https://request.example'))
 assert.equal(origin({NODE_ENV:'production',SITE_URL:'https://confirmed.example'})('https://attacker.example'),'https://confirmed.example')
 assert.equal(origin({NODE_ENV:'development'})('http://localhost:3000/auth/callback'),'http://localhost:3000')
})
test('confirmation verifies a supported token, revalidates identity and uses only trusted profile role',async()=>{
 for(const role of ['student','teacher']){const c=callback({role}),r=await c.get('token_hash=fixture&'+new URLSearchParams({type:'email',next:'https://evil.example'}));assert.equal(r.headers.get('location'),'https://confirmed.example/'+role);assert.equal(c.calls[0][0],'verify');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.match(r.headers.get('cache-control'),/no-store/)}
 for(const options of [{profile:null},{user:null},{role:'admin'}])assert.equal(new URL((await callback(options).get('token_hash=fixture&type=signup')).headers.get('location')).pathname,'/auth/error')
})
test('recovery token uses the fixed password destination and never accepts an external next URL',async()=>{
 const c=callback(),r=await c.get('token_hash=fixture&type=recovery&next=//evil.example');assert.equal(r.headers.get('location'),'https://confirmed.example/update-password');assert.deepEqual(JSON.parse(JSON.stringify(c.calls)),[['verify',{token_hash:'fixture',type:'recovery'}]])
})
test('missing, ambiguous, oversized or unsupported email tokens never reach the provider',async()=>{
 for(const query of ['','token_hash=fixture&type=invite','token_hash=fixture&type=email&code=also','error=access_denied&token_hash=fixture&type=email','token_hash='+ 'x'.repeat(2049)+'&type=email']){const c=callback(),r=await c.get(query);assert.equal(new URL(r.headers.get('location')).pathname,'/auth/error');assert.equal(c.calls.length,0)}
})
test('expired, reused and unavailable provider links produce a token-free error destination',async()=>{
 for(const options of [{error:{message:'PRIVATE token expired'}},{throw:true}]){const r=await callback(options).get('token_hash=PRIVATE&type=recovery');assert.equal(r.headers.get('location'),'https://confirmed.example/auth/error');assert.ok(!(await r.text()).includes('PRIVATE'))}
})
test('legacy PKCE callback remains compatible with signup and fixed recovery redirects',async()=>{
 const c=callback();assert.equal((await c.get('code=fixture&next=/update-password')).headers.get('location'),'https://confirmed.example/update-password');assert.equal((await c.get('code=fixture&next=https://evil.example')).headers.get('location'),'https://confirmed.example/student');assert.equal(c.calls.length,2)
})
test('unconfigured production callback fails closed without exchanging a token',async()=>{const c=callback({env:{SITE_URL:undefined}}),r=await c.get('code=PRIVATE');assert.equal(r.status,503);assert.equal(c.calls.length,0);assert.ok(!(await r.text()).includes('PRIVATE'))})

test('password page requires a server-verified user and passes only own identity fields',async()=>{
 const page=user=>load('src/app/(auth)/update-password/page.tsx',{'@/lib/supabase/server':{createClient:async()=>({auth:{getUser:async()=>({data:{user},error:null})}})},'@/components/auth/UpdatePasswordForm':{default:'fixture-password-form'},'next/link':{default:'a'}}).default()
 assert.equal((await page(null)).type,'section');const result=await page({id:'owner',email:'owner@example.test',access_token:'PRIVATE'});assert.equal(result.type,'fixture-password-form');assert.deepEqual(Object.keys(result.props).sort(),['email','userId']);assert.equal(result.props.userId,'owner');assert.ok(!JSON.stringify(result).includes('PRIVATE'))
})

test('production configuration rejects unconfirmed placeholders, exposed secrets and inconsistent campus gates',async()=>{
 const {checkProductionConfig}=await import('../scripts/check-production-config.mjs');const valid={SITE_URL:'https://confirmed.example.org',NEXT_PUBLIC_SUPABASE_URL:'https://botfwrnpemrhopjjqcjn.supabase.co',NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-public-key',SUPABASE_SECRET_KEY:'synthetic-private-key',GEMINI_API_KEY:'synthetic-gemini-key',CAMPUS_SCHEMA_READY:'false',CAMPUS_ASSISTANT_ENABLED:'false'};assert.deepEqual(checkProductionConfig(valid),[]);for(const patch of[{SITE_URL:''},{SITE_URL:'http://localhost:3000'},{SITE_URL:'https://user:pass@site.example.org'},{NEXT_PUBLIC_SUPABASE_URL:'https://other.supabase.co'},{SUPABASE_SECRET_KEY:'replace-with-server-key'},{NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-private-key'},{NEXT_PUBLIC_SUPABASE_ANON_KEY:'sb_secret_synthetic'},{NEXT_PUBLIC_GEMINI_API_KEY:'synthetic-key'},{CAMPUS_ASSISTANT_ENABLED:'true'},{CAMPUS_SCHEMA_READY:'yes'}])assert.ok(checkProductionConfig({...valid,...patch}).length>0)
})

test('real SSR SDK verifies an email token, writes secure cookies and authenticates the next request without live network',async()=>{
 const {createServerClient}=await import('@supabase/ssr'),jar=new Map(),cookieOptions=[],user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'owner@example.test',app_metadata:{provider:'email',providers:['email']},user_metadata:{},created_at:'2026-01-01T00:00:00Z'}
 const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),token=encode({alg:'HS256',typ:'JWT'})+'.'+encode({sub:user.id,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000)})+'.synthetic-signature';let used=false,reads=0
 const fetch=async(url,init)=>{const path=new URL(url).pathname;if(path.endsWith('/verify')){assert.equal(JSON.parse(init.body).type,'email');if(used)return Response.json({code:'otp_expired',msg:'Synthetic reused token'},{status:403});used=true;return Response.json({access_token:token,refresh_token:'synthetic-refresh-token',expires_in:3600,token_type:'bearer',user})}assert.ok(path.endsWith('/user'));assert.equal(new Headers(init.headers).get('authorization'),'Bearer '+token);reads++;return Response.json(user)}
 const factory=load('src/lib/supabase/server.ts',{'next/headers':{cookies:async()=>({getAll:()=>[...jar].map(([name,value])=>({name,value})),set:(name,value,options)=>{jar.set(name,value);cookieOptions.push(options)}})},'@supabase/ssr':{createServerClient:(url,key,options)=>createServerClient(url,key,{...options,global:{fetch}})}},{SITE_URL:'https://confirmed.example.org',NEXT_PUBLIC_SUPABASE_URL:'https://isolated.supabase.test',NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-public-key'})
 const client=await factory.createClient();assert.equal((await client.auth.verifyOtp({token_hash:'synthetic-token',type:'email'})).error,null);assert.ok(jar.size>0);assert.ok(cookieOptions.every(o=>o.secure===true&&o.sameSite==='lax'));const next=await factory.createClient();assert.equal((await next.auth.getUser()).data.user.id,user.id);assert.ok(reads>0);assert.ok((await client.auth.verifyOtp({token_hash:'synthetic-token',type:'email'})).error)
})
