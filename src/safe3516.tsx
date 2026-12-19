import {Report17,label17} from './report3517'
import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Database,ShieldCheck} from 'lucide-react'
import './safe3516.css'
type Copy={day:string;made:string;tested:string|null;missing:string[];sizes:Record<string,number>}
type Report={checked:string;alerts:string[];copies:Copy[]}
const stamp=(v:string)=>new Date(v).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
export function Safe16({client}:{client:SupabaseClient}){
 const [report,set]=useState<Report|null>(null),[day,choose]=useState(''),[msg,note]=useState(''),[busy,lock]=useState(false),[fail,failed]=useState(false)
 const read=async()=>{
  const {data,error}=await client.rpc('cm_safe_status_3516')
  failed(!!error||!data);set(error?null:data)
 }
 useEffect(()=>{
  void read()
  const check=()=>{if(!document.hidden)void read()}
  const timer=setInterval(check,60000)
  document.addEventListener('visibilitychange',check)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check)}
 },[client])
 const c=report?.copies.find(x=>x.day===day)||report?.copies[0]
 async function trial(){
  if(!c||busy)return
  lock(true);note('')
  try{
   const {error}=await client.rpc('cm_trial_3516',{p_day:c.day})
   note(error?error.code==='42501'?'Bitte mit zweitem Faktor anmelden.':'Probe fehlgeschlagen. Tabellenstruktur, Zeitlimit und Datenbankprotokoll prüfen.':'Probe abgeschlossen. Die Betriebsdaten blieben unverändert.')
   await read()
  }catch{note('Verbindung prüfen. Ergebnis noch unbekannt.')}
  finally{lock(false)}
 }
 if(!report)return <p role="status">{fail?'Sicherungsstatus nicht verfügbar. Verbindung und Migration 3.5.16 prüfen.':'Sicherungsstatus wird geladen …'}</p>
 const alerts=[...report.alerts]
 if(Date.now()-Date.parse(report.checked)>35*60000)alerts.unshift('Systemprüfung überfällig.')
 return <section className="safe16">
 <article><h3><ShieldCheck size={21}/> Systemprüfung</h3>
 <strong className={alerts.length?'warn16':'ok17'}>{alerts.length?'Prüfung erforderlich':'Keine Warnungen'}</strong>
 <p>Zuletzt geprüft am {stamp(report.checked)} · alle 15 Minuten</p>
 {alerts.map(a=><p className="error17" role="status" key={a}>{a}</p>)}
 <details><summary>Umfang der Prüfung</summary><p>Alter der Sicherung, Zeitplan, Registrierungsversand, Konfiguration des Zugriffsschutzes und Zeilenschutz der vier Kerntabellen. Hinweise erscheinen hier im Dashboard.</p></details>
 </article>
 <article><h3><Database size={21}/> Datensicherung</h3>
 {c?<><label>Stand auswählen<select disabled={busy} value={c.day} onChange={e=>{choose(e.target.value);note('')}}>{report.copies.map(x=><option key={x.day} value={x.day}>{stamp(x.made)}</option>)}</select></label>
 <p>{c.sizes.farms} Betriebe · {c.sizes.calves} Kälber inkl. Archiv · {Object.keys(c.sizes).length} Tabellen</p>
 <details><summary>{c.missing.length?'Umfang prüfen · '+c.missing.length+' Tabellen fehlen':'Gesicherte Tabellen'}</summary>
 {c.missing.length>0&&<p className="warn16">Im Schema nicht gefunden oder keine Tabelle · {c.missing.map(label17).join(', ')}</p>}
 {Object.entries(c.sizes).map(([k,n])=><div className="row17" key={k}><span title={k}>{label17(k)}</span><b>{n}</b></div>)}</details>
 <p>{c.tested?'Probe erfolgreich am '+stamp(c.tested):'Dieser Stand wurde noch nicht geprüft.'}</p>
 <button type="button" className="outline" disabled={busy} onClick={trial}>{busy?'Probe läuft …':'Wiederherstellung testen'}</button>
 {msg&&<p role="status" className={msg.startsWith('Probe abgeschlossen')?'ok17':'error17'}>{msg}</p>}
 <small>Die Probe verwendet temporäre Kopien. Die täglichen Sicherungen bleiben bis zu sieben Kalendertage im selben Projekt. Externe Sicherung separat einrichten.</small></>:<p>Kein Sicherungsstand verfügbar.</p>}
 </article><Report17 client={client}/></section>
}
