import {useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {addTaskDays,type FarmTask} from './task-model'
import './review3829.css'

export const isCheck29=(r:FarmTask)=>r.source==='followup'||(r.source==='assignment'&&r.name.startsWith('Nachkontrolle · '))
export type Review29={row:FarmTask;outcome:string;next:string|null}
export function review29(row:FarmTask,today:string){
 return new Promise<Review29|null>(resolve=>{
  const dlg=document.createElement('dialog')
  dlg.className='recover3823 result29'
  dlg.setAttribute('aria-label','Nachkontrolle abschließen')
  const heading=document.createElement('h2'),label=document.createElement('p')
  heading.textContent=row.ear_tag
  label.textContent=row.name
  dlg.append(heading,label)
  const finish=(value:Review29|null)=>{dlg.close();dlg.remove();resolve(value)}
  dlg.oncancel=e=>{e.preventDefault();finish(null)}
  const date=document.createElement('input')
  date.type='date';date.required=true;date.min=addTaskDays(today,1);date.value=date.min
  date.setAttribute('aria-label','Nächste Nachkontrolle')
  const button=(title:string,css:string,fn:()=>void)=>{
   const b=document.createElement('button');b.type='button';b.className=css;b.textContent=title;b.onclick=fn;dlg.append(b);return b
  }
  const choice=(outcome:string,next:string|null=null)=>finish({row,outcome,next})
  button('Genesen','primary',()=>choice('well'))
  const check=button('Weitere Nachkontrolle','outline again29',()=>{date.hidden=false;save.hidden=false;date.focus()})
  date.hidden=true;dlg.append(date)
  const save=button('Termin speichern','primary',()=>{if(date.reportValidity())choice('check',date.value)})
  save.hidden=true
  button('Weitere Behandlung erforderlich','outline more29',()=>choice('treat'))
  const info=document.createElement('small')
  info.textContent='Bei weiterem Behandlungsbedarf entsteht heute die Aufgabe „Weitere Behandlung festlegen“.'
  dlg.append(info)
  button('Abbrechen','outline',()=>finish(null))
  document.body.append(dlg);dlg.showModal();check.focus()
 })
}

type Case29={id:string;diagnosis:string;onset_date:string}
const fmt=(s:string)=>s.split('-').reverse().join('.')
export function Course29({client,farm,calf,rows,revision}:{client:SupabaseClient;farm:string;calf:string;rows:FarmTask[];revision:number}){
 const [cases,set]=useState<Case29[]>([])
 const [error,warn]=useState(false)
 useEffect(()=>{
  let live=true
  void client.from('calf_health_cases').select('id,diagnosis,onset_date,status').eq('farm_id',farm).eq('calf_id',calf).then(({data,error})=>{
   if(live){warn(!!error);set((data||[]).filter(r=>['open','in_treatment'].includes(r.status)))}
  })
  return ()=>{live=false}
 },[client,farm,calf,revision])
 const open=rows.filter(r=>r.calf_id===calf&&r.category!=='completed').sort((a,b)=>a.due_date.localeCompare(b.due_date)||(a.occurrence||0)-(b.occurrence||0))
 const meds=new Map<string,FarmTask>()
 for(const r of open)if(r.is_treatment&&!meds.has(r.group_id||r.name))meds.set(r.group_id||r.name,r)
 const check=open.find(isCheck29)
 if(!cases.length&&!meds.size&&!check&&!error)return null
 return <section className="course29"><strong>Behandlungsstand</strong>
 {error&&<small>Erkrankungen konnten nicht geladen werden.</small>}
 {cases.map(r=><div key={r.id}>{r.diagnosis} · seit {fmt(r.onset_date)}</div>)}
 {[...meds.values()].map(r=><div key={r.event_id}><b>{r.name}</b>
 <small>{r.treatment_day?"Beginn "+fmt(addTaskDays(r.due_date,1-r.treatment_day))+" · ":""}Nächste Gabe · {fmt(r.due_date)}{r.treatment_day&&r.treatment_days?' · Tag '+r.treatment_day+' von '+r.treatment_days:''}</small></div>)}
 {check&&<div>Nächste Nachkontrolle · {fmt(check.due_date)}</div>}</section>
}
