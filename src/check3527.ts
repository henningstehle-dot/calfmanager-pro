type Entry={id:string;farm_id:string;ear_tag:string;birth_date:string;birth_weight_kg?:number|null;status:string;box_id?:string|null;sex:string}
export const tagKey=(value:string)=>String(value??'').replace(/\s/g,'').toUpperCase()
export function birthIssue(value:string,today:string){
 if(!value)return 'Geburtsdatum fehlt.'
 const parsed=new Date(value+'T00:00:00Z')
 if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)return 'Geburtsdatum ist ungültig.'
 return value>today?'Geburtsdatum liegt in der Zukunft.':''
}
export function duplicate(rows:Entry[],farm:string,tag:string,except?:string){
 const key=tagKey(tag)
 return rows.some(row=>row.farm_id===farm&&row.id!==except&&tagKey(row.ear_tag)===key)
}
export function checkStock(farm:string,all:Entry[],boxes:{id:string}[]|null,events:{calf_id:string}[]|null,today:string){
 const rows=all.filter(row=>row.farm_id===farm)
 const tags=new Map<string,number>()
 const validBoxes=new Set(boxes?.map(b=>b.id))
 const ids=new Set(rows.map(c=>c.id))
 for(const c of rows){
  const key=tagKey(c.ear_tag)
  tags.set(key,(tags.get(key)??0)+1)
 }
 const findings:{id:string;label:string;message:string}[]=[]
 for(const c of rows){
  const key=tagKey(c.ear_tag)
  const problems=[!key?'Ohrmarke fehlt.':(tags.get(key)??0)>1?'Ohrmarke mehrfach vorhanden.':'',birthIssue(c.birth_date,today)]
  if(!c.sex)problems.push('Geschlecht fehlt.')
  if(c.birth_weight_kg!=null&&(!(c.birth_weight_kg>0)||c.birth_weight_kg>2000))problems.push('Geburtsgewicht prüfen.')
  if(boxes&&c.status==='active'&&c.box_id&&!validBoxes.has(c.box_id))problems.push('Zugeordnete Box fehlt in den aktiven Boxen.')
  if(problems.some(Boolean))findings.push({id:c.id,label:key?c.ear_tag:'Ohne Ohrmarke',message:problems.filter(Boolean).join(' ')})
 }
 return {findings,unlinked:events?.filter(e=>e.calf_id&&!ids.has(e.calf_id)).length??0}
}
