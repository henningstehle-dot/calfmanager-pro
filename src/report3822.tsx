import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import type {Plan} from './health3821'
import './report3822.css'

type Drug={id:string;name:string;dose_359:number|null;unit_359:string|null;notes:string|null}
export function Report3822({client,farm,animal,close}:{client:SupabaseClient;farm:string;animal:{id:string;ear_tag:string};close:(title?:string)=>void}){
 const ref=useRef<HTMLDialogElement>(null),saving=useRef(false)
 const [day]=useState(()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}))
 const date=(n=0)=>new Date(Date.parse(day)+86400000*n).toLocaleDateString('de-DE',{timeZone:'UTC'})
 const [list,set]=useState<Plan[]>(),[plan,pick]=useState<Plan>(),[drugs,fill]=useState<Record<string,Drug>>({})
 const [err,warn]=useState(''),[busy,lock]=useState(false),[query,filter]=useState('')
 useEffect(()=>{
  let live=true
  const dialog=ref.current!
  dialog.showModal()
  void Promise.all([client.rpc('health_catalog_get_3821',{p_farm_id:farm}),
   client.from('farm_treatment_templates_320').select('id,name,dose_359,unit_359,notes').eq('farm_id',farm).eq('archived_359',false)])
   .then(([a,b])=>{
    if(!live)return
    if(a.error||b.error||!Array.isArray(a.data))throw Error()
    fill(Object.fromEntries(b.data!.map(t=>[t.id,t])));set(a.data)
   }).catch(()=>{if(live)warn('Katalog nicht verfügbar. Verbindung prüfen und erneut öffnen.')})
  return ()=>{live=false;dialog.close()}
 },[client,farm])
 const meds=plan?.steps.filter(s=>s.kind==='treatment').map(s=>drugs[s.template])??[]
 const invalid=meds.some(t=>!t?.dose_359||!t.unit_359)
 async function save(){
  if(!plan||saving.current||invalid)return
  saving.current=true;lock(true);warn('')
  try{
   const {error,data}=await client.rpc('report_illness_3822',{p_farm_id:farm,p_calf_id:animal.id,p_code:plan.code,p_day:day,p_revision:plan.revision,
    p_templates:Object.fromEntries(meds.map(t=>[t.id,[t.name,t.dose_359,t.unit_359,t.notes??null]]))})
   if(error||!data){warn(error?.code==='P0001'?error.message:'Speicherung nicht bestätigt. Profil, Verbindung und Migration 3.8.22 prüfen.');return}
   close(plan.label)
  }catch{warn('Verbindung unterbrochen. Bitte das Kälberprofil prüfen.')}
  finally{lock(false);saving.current=false}
 }
 const results=list?.filter(p=>p.label.toLowerCase().includes(query.trim().toLowerCase()))
 return <dialog ref={ref} className="ill3822" aria-labelledby="illtitle" onCancel={e=>{e.preventDefault();if(!saving.current)close()}}>
  <header><h2 id="illtitle">{plan?'Maßnahmen prüfen':'Krankheit erfassen'}</h2><strong>{animal.ear_tag} · {date()}</strong></header>
  <div className="illbody" key={plan?.code}>
   {!plan?<><input aria-label="Krankheit suchen" placeholder="Krankheit suchen" type="search" value={query} onChange={e=>filter(e.target.value)}/>
    {!list&&!err&&<p>Katalog wird geladen …</p>}{results?.length===0&&<p>Keine Treffer</p>}
    {results?.map(p=><button key={p.code} className="outline" onClick={()=>pick(p)}>{p.label}<span>{p.steps.length?'Mit Plan ›':'›'}</span></button>)}</>:<>
    <h3>{plan.label}</h3>
    {!plan.steps.length&&<p>Kein Plan hinterlegt. Nur die Erkrankung wird im Profil gespeichert.</p>}
    {plan.steps.map((s,i)=>{
     const t=drugs[s.template]
     return <article key={i}><small>{{dose:'Behandlung',task:'Aufgabe',check:'Nachkontrolle',treatment:'Behandlung'}[s.kind]}</small>
      <strong>{s.kind==='treatment'?t?.name||'Vorlage fehlt':s.name}</strong>
      {t&&<div>{t.dose_359} {t.unit_359} je Anwendung<br/>{t.notes}</div>}
      <div>Ab {date(+s.offset)} · {s.days} {+s.days===1?'Tag':'Tage'} · {s.runs}× täglich</div>{s.note}</article>
    })}
    {invalid?<p role="alert">Bitte zuerst die Behandlungsvorlage mit Menge und Einheit vervollständigen. Es wurde nichts gespeichert.</p>:!!meds.length&&<p>Gaben werden geplant. Die Durchführung bestätigst du später in den Aufgaben.</p>}
   </>}
  </div>
  {err&&<p role="alert">{err}</p>}
  <footer><button className="outline" disabled={busy} onClick={()=>{if(plan){pick(undefined);warn('')}else close()}}>{plan?'Zurück':'Abbrechen'}</button>
   {plan&&<button disabled={busy||invalid} onClick={()=>void save()}>{busy?'Speichert …':plan.steps.length?'Erfassen & planen':'Erfassen'}</button>}</footer>
 </dialog>
}
