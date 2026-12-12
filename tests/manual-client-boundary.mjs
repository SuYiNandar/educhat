import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {acceptanceEnv} from './helpers/acceptance-config.mjs'
const env=acceptanceEnv(),values=Object.entries(env).filter(([k,v])=>v&&!k.startsWith('NEXT_PUBLIC_')&&/(SECRET|SERVICE_ROLE|GEMINI_API_KEY|PASSWORD)/.test(k)).flatMap(([,v])=>v.split(/[\s,]+/)).filter(v=>v.length>=8)
function files(root){return readdirSync(root,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(root,e.name)):[join(root,e.name)])}
const chunks=files('.next/static').filter(f=>/\.(js|map)$/.test(f)),pass=chunks.every(f=>{const text=readFileSync(f,'utf8');return values.every(v=>!text.includes(v))});writeFileSync(process.env.CLIENT_BOUNDARY_REPORT||'docs/MANUAL_CLIENT_BOUNDARY.json',JSON.stringify({pass,clientChunksScanned:chunks.length,method:'Private server key and password values compared in memory; none printed'},null,2)+'\n');console.log(pass?'CLIENT_BOUNDARY: PASS':'CLIENT_BOUNDARY: FAIL');if(!pass)process.exitCode=1
