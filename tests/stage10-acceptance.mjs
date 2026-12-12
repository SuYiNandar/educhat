// Sequential dedicated-account runs: global logout cannot interfere with another suite.
import{spawn}from'node:child_process';import{openSync,closeSync,writeFileSync,readFileSync,mkdirSync}from'node:fs';import{acceptanceEnv,approvedUrl}from'./helpers/acceptance-config.mjs';const e=acceptanceEnv();if(e.ACCEPTANCE_PROJECT_URL!==approvedUrl||e.ACCEPTANCE_BASE_URL!=='http://localhost:3000'||e.ACCEPTANCE_STAGING_CONFIRMED!=='true')throw Error('APPROVED_TARGET');const a=JSON.parse(readFileSync('docs/STAGE10_AUDIT_AFTER.json')),w=JSON.parse(readFileSync('docs/STAGE10_WEBKIT_BOUNDARIES.json')),c=JSON.parse(readFileSync('docs/STAGE10_ACCESSIBILITY_REVIEW.json')),s=JSON.parse(readFileSync('docs/STAGE10_SEMANTICS.json'));if(a.violationInstances||a.counts.FAIL||a.counts.BLOCKED||w.counts.FAIL||c.counts.FAIL||c.counts.BLOCKED||s.counts.FAIL)throw Error('PREREQUISITE_NOT_SATISFIED');for(const dir of['routes','markdown','pending'])mkdirSync('docs/screenshots/stage10/'+dir,{recursive:true});const common={...process.env},runs=[
 ['languages',['tests/stage10-live-languages.mjs'],{}],
 ['public',['tests/stage10-run-suite.mjs','public'],{}],
 ['theme',['tests/stage10-run-suite.mjs','theme'],{}],
 ['routes',['tests/stage4-browser.mjs'],{BROWSER_REPORT:'docs/STAGE10_ROUTES_BROWSER.json',BROWSER_SHOTS:'docs/screenshots/stage10/routes'}],
 ['student',['tests/stage10-student-browser.mjs'],{}],
 ['history',['tests/stage10-run-suite.mjs','history'],{}],
 ['teacher',['tests/stage10-run-suite.mjs','teacher'],{}],
 ['dialogs',['tests/stage10-run-suite.mjs','dialogs'],{}],
 ['interactions',['tests/stage10-run-suite.mjs','interactions'],{}],
 ['markdown',['tests/stage10-markdown-browser.mjs'],{STAGE51_REPORT:'docs/STAGE10_MARKDOWN_BROWSER.json',STAGE51_SHOTS:'docs/screenshots/stage10/markdown',STAGE9_MARKDOWN_AXE:'1'}],
 ['message-fixtures',['tests/stage6-fixture-browser.mjs'],{STAGE6_FIXTURE_REPORT:'docs/STAGE10_MESSAGING_FIXTURES.json',STAGE6_FIXTURE_SHOTS:'docs/screenshots/stage10'}],
 ['live-messaging',['tests/stage6-live-browser.mjs'],{STAGE6_LIVE_REPORT:'docs/STAGE10_LIVE_MESSAGING.json'}],
 ['ai-resume',['tests/stage5-live-browser.mjs'],{AI_BROWSER_REPORT:'docs/STAGE10_AI_RESUME_BROWSER.json',AI_BROWSER_SHOTS:'docs/screenshots/stage10'}],
 ['ai-pending',['tests/manual-remediation-browser.mjs'],{MANUAL_BROWSER_REPORT:'docs/STAGE10_AI_PENDING_BROWSER.json',MANUAL_BROWSER_SHOTS:'docs/screenshots/stage10/pending'}],
 ['handoff',['tests/stage10-run-suite.mjs','handoff'],{}],
 ['layout',['tests/stage10-run-suite.mjs','layout'],{STAGE9_PHASE:'after',HEADFUL:'1'}],
 ['performance',['tests/stage10-run-suite.mjs','performance'],{STAGE9_PHASE:'after'}],
 ['webkit',['tests/stage10-run-suite.mjs','webkit'],{PLAYWRIGHT_BROWSERS_PATH:'/private/tmp/educhat-stage9-browsers'}],
 ['api',['tests/stage10-run-suite.mjs','api'],{}]
],report={buildId:readFileSync('.next/BUILD_ID','utf8').trim(),startedAt:new Date().toISOString(),method:'New sequential executions; past counts are not added. All records retained; no destructive live success.',runs:[]};for(const [name,args,env]of runs){const log='/private/tmp/educhat-stage10-'+name+'.log',fd=openSync(log,'w'),start=Date.now();console.log('START '+name);const code=await new Promise(resolve=>{const p=spawn(process.execPath,args,{env:{...common,...env},stdio:['ignore',fd,fd]});p.on('error',()=>resolve(99));p.on('exit',code=>resolve(code??99))});closeSync(fd);report.runs.push({name,entrypoint:args,environmentOptions:env,startedAt:new Date(start).toISOString(),durationMs:Date.now()-start,exitCode:code,log});writeFileSync('docs/STAGE10_EXECUTIONS.json',JSON.stringify(report,null,2)+'\n');console.log('END '+name+' exit='+code)}report.finishedAt=new Date().toISOString();writeFileSync('docs/STAGE10_EXECUTIONS.json',JSON.stringify(report,null,2)+'\n');if(report.runs.some(x=>x.exitCode))process.exitCode=1
