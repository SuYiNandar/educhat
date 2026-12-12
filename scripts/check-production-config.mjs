import { pathToFileURL } from 'node:url'
export function checkProductionConfig(env) {
 const problems=[]
 try{const url=new URL(env.SITE_URL||'');if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.hostname.endsWith('.example'))throw Error()}catch{problems.push('Set SITE_URL to the confirmed HTTPS production origin without a path, query or credentials.')}
 if(env.NEXT_PUBLIC_SUPABASE_URL!=='https://botfwrnpemrhopjjqcjn.supabase.co')problems.push('Supabase URL must match the approved student-support-assistant project.')
 for(const name of ['NEXT_PUBLIC_SUPABASE_ANON_KEY'])if(!env[name]?.trim()||env[name].startsWith('replace-with-'))problems.push('Configure the public Supabase key.')
 const serverKey=env.SUPABASE_SECRET_KEY?.trim()||env.SUPABASE_SERVICE_ROLE_KEY?.trim()
 if(!serverKey||serverKey.startsWith('replace-with-'))problems.push('Configure a server-only Supabase secret key.')
 const publicKey=env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
 let publicRole;try{publicRole=JSON.parse(Buffer.from((publicKey||'').split('.')[1],'base64url').toString()).role}catch{/* Publishable keys are opaque. */}
 if(publicKey&&(publicKey===serverKey||publicKey.startsWith('sb_secret_')||publicRole==='service_role'))problems.push('The public Supabase key must not be a server secret or service-role key.')
 const numbered=Array.from({length:32},(_,i)=>env['GEMINI_API_KEYS'+(i+1)]?.trim()).filter(Boolean),keys=numbered.length?numbered:[env.GEMINI_API_KEY?.trim()].filter(Boolean)
 if(!keys.length||keys.some(k=>k.startsWith('replace-with-')))problems.push('Configure server-only Gemini credentials.')
 if(Object.keys(env).some(k=>k.startsWith('NEXT_PUBLIC_')&&/GEMINI|SUPABASE_(?:SECRET|SERVICE_ROLE)|SMTP|RESEND_API/i.test(k)))problems.push('Remove server credentials from public environment variables.')
 for(const key of ['CAMPUS_SCHEMA_READY','CAMPUS_ASSISTANT_ENABLED'])if(env[key]!==undefined&&!['true','false'].includes(env[key]))problems.push('Campus flags must be true or false.')
 if(env.CAMPUS_ASSISTANT_ENABLED==='true'&&env.CAMPUS_SCHEMA_READY!=='true')problems.push('Campus generation requires a verified campus schema.')
 return problems
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const problems=checkProductionConfig(process.env);for(const message of problems)console.error(message);if(problems.length)process.exitCode=1;else console.log('Production environment checks passed. This does not verify SMTP delivery, migration approval or hosted end-to-end acceptance.')}
