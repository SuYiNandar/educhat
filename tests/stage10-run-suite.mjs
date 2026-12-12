// Reuse accepted suites verbatim apart from evidence destinations and fixture references.
// Child modules execute from the repository root, with private config loaded only by existing helpers.
import{readFileSync,mkdirSync}from'node:fs'
import{spawn}from'node:child_process'
const presets={
 public:['stage8-browser.mjs',[['docs/STAGE8_PUBLIC_BROWSER.json','docs/STAGE10_PUBLIC_BROWSER.json'],['docs/screenshots/stage8/','docs/screenshots/stage10/public/']]],
 theme:['stage8-theme-navigation.mjs',[['docs/STAGE8_THEME_BROWSER.json','docs/STAGE10_THEME_BROWSER.json']]],
 student:['stage10-student-browser.mjs',[]],
 history:['stage4-history-long.mjs',[['docs/STAGE4_HISTORY_','docs/STAGE10_HISTORY_'],['docs/STAGE4_STUDENT_INITIAL_RESULTS.json','docs/STAGE10_HISTORY_INITIAL_RESULTS.json'],['screenshots/stage4/${file}','screenshots/stage10/history/${file}'],["shots='docs/screenshots/stage4'","shots='docs/screenshots/stage10/history'"]]],
 teacher:['stage7-teacher-browser.mjs',[['docs/STAGE7_TEACHER_BROWSER.json','docs/STAGE10_TEACHER_BROWSER.json'],['docs/screenshots/stage7/','docs/screenshots/stage10/teacher/'],['Stage 7 browser acceptance ','Stage 10 browser acceptance ']]],
 dialogs:['stage7-dialog-browser.mjs',[['docs/STAGE7_TEACHER_BROWSER.json','docs/STAGE10_TEACHER_BROWSER.json'],['docs/STAGE7_DIALOG_BROWSER.json','docs/STAGE10_DIALOG_BROWSER.json'],['docs/screenshots/stage7/','docs/screenshots/stage10/teacher/']]],
 interactions:['stage9-interactions.mjs',[['docs/STAGE9_INTERACTIONS.json','docs/STAGE10_INTERACTIONS.json'],['docs/screenshots/stage9/','docs/screenshots/stage10/final-interactions/']]],
 layout:['stage9-ai-layout.mjs',[['docs/STAGE9_AI_LAYOUT_','docs/STAGE10_AI_LAYOUT_'],['docs/screenshots/stage9/','docs/screenshots/stage10/']]],
 performance:['stage9-performance.mjs',[['docs/STAGE9_PERFORMANCE_','docs/STAGE10_PERFORMANCE_']]],
 webkit:['stage9-webkit-runtime.mjs',[['docs/STAGE9_WEBKIT_RUNTIME.json','docs/STAGE10_WEBKIT_RUNTIME.json']]],
 handoff:['stage9-handoff-browser.mjs',[['docs/STAGE9_HANDOFF_BROWSER.json','docs/STAGE10_HANDOFF_BROWSER.json']]],
 api:['phase1b-live-acceptance.mjs',[['docs/PHASE1B_LIVE_RESULTS.json','docs/STAGE10_API_RESULTS.json']]]
}
const key=process.argv[2];if(!presets[key])throw Error('UNKNOWN_SUITE');let [file,replacements]=presets[key],source=readFileSync('tests/'+file,'utf8');for(const [a,b]of replacements)source=source.replaceAll(a,b);source=source.replaceAll("'./helpers/","'./tests/helpers/").replaceAll('"./helpers/','"./tests/helpers/');for(const p of ['public','student','history','teacher'])mkdirSync('docs/screenshots/stage10/'+p,{recursive:true});const child=spawn(process.execPath,['--input-type=module'],{stdio:['pipe','inherit','inherit'],env:process.env});child.stdin.end(source);child.on('exit',code=>{process.exitCode=code??1})
