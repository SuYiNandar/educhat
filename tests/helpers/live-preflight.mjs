import { createHash } from 'node:crypto'

// Supabase's pasted Markdown doubles JSON backslashes. Restore that transport
// escaping, retain the original file untouched, and verify the exported SQL hashes.
export function parseLivePreflight(text) {
  const lines=text.split(/\r?\n/)
  if (!lines.at(-1)?.trim()) lines.pop()
  if (!lines[0]?.startsWith('| section')) throw new Error('Unexpected preflight header')
  const rows=lines.slice(2).map((line,index)=>{
    const cells=line.split('|',5)
    if(cells.length!==5)throw new Error(`Invalid inspection row ${index+3}`)
    // split(limit) loses suffix when function bodies contain ||; slice by the
    // fourth delimiter instead so every SQL character is retained.
    let offset=0
    for(let i=0;i<4;i++)offset=line.indexOf('|',offset)+1
    const payload=line.slice(offset).trimStart().replaceAll('\\\\','\\')
    // Find the JSON object's end respecting quoted strings and escaped characters.
    let depth=0,quoted=false,escaped=false,end=-1
    for(let i=0;i<payload.length;i++){
      const ch=payload[i]
      if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false}
      else if(ch==='"')quoted=true
      else if(ch==='{')depth++
      else if(ch==='}'&&--depth===0){end=i+1;break}
    }
    if(end<0)throw new Error(`Invalid details in row ${index+3}`)
    return {line:index+3,section:cells[1].trim(),object:cells[2].trim(),status:cells[3].trim(),details:JSON.parse(payload.slice(0,end))}
  })
  const md5=s=>createHash('md5').update(s).digest('hex')
  for(const row of rows.filter(r=>r.section==='03_FUNCTIONS')){
    const d=row.details
    if(md5(d.definition)!==d.definition_hash)throw new Error(`Definition hash mismatch: ${row.object}`)
    const body=d.definition.split('$function$')
    if(body.length!==3||md5(body[1])!==d.body_hash)throw new Error(`Body hash mismatch: ${row.object}`)
  }
  return rows
}
