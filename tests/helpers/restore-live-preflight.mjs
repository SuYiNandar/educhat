const identifier=value=>'"'+value.replaceAll('"','""')+'"'
const tables=['profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events']
const principals=['PUBLIC','anon','authenticated','service_role','postgres']
// Local test only: reconstruct exported grants and exact reviewed function bodies.
// The caller has already created the supported schema in a fresh isolated DB.
export async function restoreLivePreflight(db,rows) {
 for(const row of rows.filter(r=>r.section==='03_FUNCTIONS'))await db.query(row.details.definition)
 for(const table of tables){
  await db.query(`REVOKE ALL ON TABLE public.${identifier(table)} FROM ${principals.join(',')}`)
  const columns=(await db.query('SELECT attname FROM pg_attribute WHERE attrelid=$1::regclass AND attnum>0 AND NOT attisdropped',[`public.${table}`])).rows.map(r=>identifier(r.attname)).join(',')
  await db.query(`REVOKE ALL (${columns}) ON TABLE public.${identifier(table)} FROM ${principals.join(',')}`)
 }
 for(const row of rows.filter(r=>r.section==='04_TABLE_ACL')){
  const [table,role]=row.object.split(':');const {privilege,grantable}=row.details
  if(!tables.includes(table)||!principals.includes(role)||!['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'].includes(privilege))throw Error('Unexpected ACL in export')
  await db.query(`GRANT ${privilege} ON TABLE public.${identifier(table)} TO ${role==='PUBLIC'?'PUBLIC':identifier(role)}${grantable?' WITH GRANT OPTION':''}`)
 }
 for(const row of rows.filter(r=>r.section==='05_COLUMN_ACL')){
  const [path,role]=row.object.split(':');const [table,column]=path.split('.')
  const {privilege,grantable}=row.details
  if(!tables.includes(table)||!principals.includes(role)||!['SELECT','INSERT','UPDATE','REFERENCES'].includes(privilege))throw Error('Unexpected column ACL')
  await db.query(`GRANT ${privilege} (${identifier(column)}) ON TABLE public.${identifier(table)} TO ${identifier(role)}${grantable?' WITH GRANT OPTION':''}`)
 }
 for(const row of rows.filter(r=>r.section==='03_FUNCTIONS'))await db.query(`REVOKE ALL ON FUNCTION public.${row.object} FROM ${principals.join(',')}`)
 for(const row of rows.filter(r=>r.section==='06_FUNCTION_ACL')){
  const [signature,role]=row.object.split(':')
  if(!rows.some(r=>r.section==='03_FUNCTIONS'&&r.object===signature)||!principals.includes(role)||row.details.privilege!=='EXECUTE')throw Error('Unexpected function ACL')
  await db.query(`GRANT EXECUTE ON FUNCTION public.${signature} TO ${identifier(role)}${row.details.grantable?' WITH GRANT OPTION':''}`)
 }
}
