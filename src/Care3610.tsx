import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {ClipboardList} from 'lucide-react'
import './care3610.css'

type Config={inactive:number;setup_days:number;warning:number;version:string}
type Farm={id:string;name:string;seen:string|null;idle:boolean;missing:string[];trial:string|null;expiry:string|null;kind:string|null;granted:string|null}
type Care={config:Config;farms:Farm[]}
const date=(v:string)=>new Date(v).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})
export function useVisit3610(db:SupabaseClient|null,farm?:string){
 useEffect(()=>{
  if(!db||!farm)return
  let next=0
  function report(){
   if(document.visibilityState!=='visible'||Date.now()<next)return
   next=Date.now()+600000
   void Promise.resolve(db!.rpc('cm_visit_3610',{f:farm})).then(r=>{if(r.error)next=Date.now()+60000}).catch(()=>{next=Date.now()+60000})
  }
  report()
  const events=['visibilitychange','pointerdown','keydown']
  events.forEach(e=>document.addEventListener(e,report))
  return()=>events.forEach(e=>document.removeEventListener(e,report))
 },[db,farm])
}
const fields=[['inactive','Inaktiv seit',1,365],['setup_days','Einrichtung prüfen nach',0,365],['warning','Vorlauf vor Ablauf',1,90]] as const
function flags(f:Farm){return [f.missing.length>0,f.idle,!!f.trial,!!f.expiry]}
export function Care3610({db,open,revision}:{db:SupabaseClient;open:(id:string)=>void;revision:number}){
 const [data,set]=useState<Care>(),[filter,choose]=useState(-1),[retry,reload]=useState(0),[saving,lock]=useState(false),[message,tell]=useState(''),[failed,fail]=useState(false)
 useEffect(()=>{
  let alive=true,seq=0
  async function load(){
   if(document.hidden)return
   const i=++seq
   try{
    const r=await db.rpc('cm_care_3610',{p:{op:'read'}})
    if(r.error||!r.data?.farms)throw Error()
    if(alive&&i===seq){set(r.data);fail(false)}
   }catch{if(alive&&i===seq){fail(true);set(undefined)}}
  }
  if(saving)return
  void load()
  const timer=setInterval(load,300000)
  document.addEventListener('visibilitychange',load)
  return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',load)}
 },[db,retry,revision,saving])
 const c=data?.config
 const rows=data?.farms.filter(f=>filter===-2||(filter===-1?flags(f).some(Boolean):flags(f)[filter]))||[]
 return <section className="care3610">
 <h3><ClipboardList size={20}/> Betriebsbetreuung</h3>
 {failed?<p role="status">Hinweise nicht verfügbar. Verbindung und Migration 3.6.10 prüfen. <button className="outline" onClick={()=>reload(retry+1)}>Erneut versuchen</button></p>:!c||!data?<p>Hinweise werden geladen …</p>:<>
 <div className="careFilters" role="group" aria-label="Betreuung filtern">
 {['Einrichtung offen','Inaktiv','Testende','Freigabe endet'].map((name,i)=><button key={i} aria-pressed={filter===i} onClick={()=>choose(filter===i?-1:i)}><strong>{data.farms.filter(f=>flags(f)[i]).length}</strong>{name}</button>)}
 </div>
 <div className="careLine"><b>{filter===-2?'Alle Betriebe':filter===-1?'Betriebe mit Hinweisen':'Gefilterte Betriebe'} ({rows.length})</b><button className="tag-link" onClick={()=>choose(filter===-2?-1:-2)}>{filter===-2?'Nur Hinweise':'Alle Betriebe'}</button></div>
 <div className="careRows">{rows.map(f=><article key={f.id}>
 <button className="tag-link" onClick={()=>open(f.id)}>{f.name||'Betrieb ohne Namen'} ↗</button>
 <small>{f.seen?'Letzter Besuch · '+date(f.seen):'Noch kein Messwert'}</small>
 {f.idle&&<p>Seit mindestens {c.inactive} Tagen kein Besuch gemeldet</p>}
 {!!f.missing.length&&<p>Einrichtung offen · {f.missing.join(', ')}</p>}
 {f.trial&&<p>Reguläres Testende · {date(f.trial)}</p>}
 {f.granted&&<p>{f.kind==='trial'?'Testverlängerung':'Sonderfreigabe'} bis {date(f.granted)}</p>}
 </article>)}{!rows.length&&<p>Keine Betriebe für diese Auswahl.</p>}</div>
 <details><summary>Fristen und Erfassung</summary>
 <p>Tage ab Betriebserstellung für Name, Adresse und Inhaber. Besuche werden ab Version 3.6.10 bei bestehender Verbindung erfasst. Ältere Versionen und Offline-Nutzung können zu Lücken führen. Ohne Messwert gibt es keine Inaktivitätsmeldung.</p>
 <form key={c.version} onSubmit={async e=>{
  e.preventDefault()
  if(saving)return
  const p={...Object.fromEntries(new FormData(e.currentTarget)),op:'save',version:c.version}
  lock(true);tell('')
  try{
   const r=await db.rpc('cm_care_3610',{p})
   if(r.error||!r.data?.config)throw Error()
   set(r.data);tell('Fristen gespeichert.')
  }catch{tell('Speichern nicht bestätigt. Bitte aktuelle Werte prüfen.')}finally{lock(false)}
 }}>
 {fields.map(([key,title,min,max])=><label key={key}>{title} (Tage)<input type="number" name={key} min={min} max={max} required defaultValue={c[key]}/></label>)}
 <button className="primary" disabled={saving}>Fristen speichern</button>
 </form>{message&&<p role="status">{message}</p>}</details></>}
 </section>
}
