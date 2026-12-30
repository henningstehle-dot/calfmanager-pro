import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import './recovery3823.css'

type Entry={id:string;calf_id?:string;status?:string;onset_date?:string;notes?:string;[k:string]:unknown}
const names:Record<string,string>={open:'Offen',in_treatment:'In Behandlung',recovered:'Genesen',closed:'Abgeschlossen',done:'Erledigt',cancelled:'Abgesagt'}
const fmt=(day:unknown)=>day?String(day).split('-').reverse().join('.'):'Datum fehlt'
export function CaseHistory({row,checks,treatments}:{row:Entry;checks:Entry[];treatments:Entry[]}){
 const linked=(r:Entry)=>r.health_case_id===row.id&&r.calf_id===row.calf_id
 const events=[
  {day:row.onset_date,text:'Krankheitsbeginn'},
  ...treatments.filter(linked).map(t=>({day:t.started_on,text:'Behandlung · '+String(t.medicine_name||'')+(t.ended_on?' bis '+fmt(t.ended_on):'')})),
  ...checks.filter(linked).map(c=>({day:c.due_on,text:'Nachkontrolle · '+String(c.title)+' · '+(names[c.status||'']||'')+(c.completed_on?' am '+fmt(c.completed_on):'')})),
  ...(row.resolved_on?[{day:row.resolved_on,text:row.status==='recovered'?'Genesen':'Abgeschlossen'}]:[])
 ].sort((a,b)=>String(a.day).localeCompare(String(b.day)))
 return <div className="case3823">
  <b>{names[row.status||'']||row.status}{row.resolved_on?' am '+fmt(row.resolved_on):''}</b>
  <details><summary>Verlauf</summary>
   <ol>{events.map((e,i)=><li key={i}><time>{fmt(e.day)}</time> {e.text}</li>)}</ol>
   {!!row.symptoms&&<p>Symptome · {String(row.symptoms)}</p>}
   {row.notes&&<p><strong>Verlauf / Hinweise</strong>{row.notes}</p>}
  </details>
 </div>
}
export function Recovery({client,farm,row,ear,title,today,checks,close}:{client:SupabaseClient;farm:string;row:Entry;ear:string;title:string;today:string;checks:Entry[];close:(saved:boolean)=>void}){
 const ref=useRef<HTMLDialogElement>(null),pending=useRef(false)
 const [day,setDay]=useState(today),[busy,lock]=useState(false),[error,warn]=useState('')
 useEffect(()=>{const dialog=ref.current!;dialog.showModal();return ()=>dialog.close()},[])
 const open=checks.filter(c=>c.health_case_id===row.id&&c.calf_id===row.calf_id&&c.status==='open')
 async function save(){
  if(pending.current||!row.calf_id||!row.onset_date||!['open','in_treatment'].includes(row.status||''))return
  if(!day||day<row.onset_date||day>today){warn('Bitte ein Datum zwischen Krankheitsbeginn und heute wählen.');return}
  pending.current=true;lock(true);warn('')
  try{
   const result=await client.from('calf_health_cases').update({status:'recovered',resolved_on:day})
    .eq('farm_id',farm).eq('calf_id',row.calf_id).eq('id',row.id).eq('status',row.status)
    .eq('onset_date',row.onset_date).select('id')
   if(result.error)throw result.error
   if(result.data?.length!==1){warn('Fall wurde inzwischen geändert. Bitte schließen und neu öffnen.');return}
   close(true)
  }catch{warn('Speicherung nicht bestätigt. Bitte Verbindung und Krankheitsverlauf prüfen.')}
  finally{pending.current=false;lock(false)}
 }
 return <dialog className="recover3823" ref={ref} aria-labelledby="recover-title" onCancel={e=>{e.preventDefault();if(!pending.current)close(false)}}>
 <h2 id="recover-title">Gesund melden</h2>
 <strong>{ear} · {title}</strong>
 <p>Erkrankt seit {fmt(row.onset_date)}</p>
 <label>Genesen am<input type="date" disabled={busy} min={row.onset_date} max={today} value={day} onChange={e=>setDay(e.target.value)}/></label>
 <div>Nur dieser Fall wird abgeschlossen. Die Ampel und alle offenen Aufgaben, Nachkontrollen und geplanten Gaben bleiben unverändert.</div>
 {open.length>0&&<p>Offene Nachkontrollen zu diesem Fall · {open.length}</p>}
 {error&&<p role="alert">{error}</p>}
 <footer><button className="outline" disabled={busy} onClick={()=>close(false)}>Abbrechen</button><button className="primary" disabled={busy||!day||day>today||day<(row.onset_date||'')} onClick={()=>void save()}>{busy?'Speichert …':'Gesund melden'}</button></footer>
 </dialog>
}
