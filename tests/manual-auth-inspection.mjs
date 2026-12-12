// Public read-only Auth settings; deliberately no signup or email send.
import {writeFileSync} from 'node:fs'
import {acceptanceEnv,approvedUrl} from './helpers/acceptance-config.mjs'
const env=acceptanceEnv();if(env.NEXT_PUBLIC_SUPABASE_URL!==approvedUrl)throw Error('TARGET_MISMATCH')
const r=await fetch(approvedUrl+'/auth/v1/settings',{headers:{apikey:env.NEXT_PUBLIC_SUPABASE_ANON_KEY},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('SETTINGS_UNAVAILABLE');const s=await r.json()
writeFileSync('docs/MANUAL_AUTH_INSPECTION.json',JSON.stringify({checkedAt:new Date().toISOString(),readOnly:true,status:'PARTIAL',settings:{emailEnabled:s.external?.email,mailAutoconfirm:s.mailer_autoconfirm,disableSignup:s.disable_signup},authLogs:'UNAVAILABLE: application secret key is not a management access token',smtpAndQuota:'UNVERIFIED: requires project-owner dashboard evidence',signupSent:false},null,2)+'\n');console.log('PUBLIC_AUTH_SETTINGS: READ_ONLY_PASS; LOG_ROOT_CAUSE_BLOCKED')
