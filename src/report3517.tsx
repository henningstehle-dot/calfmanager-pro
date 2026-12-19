import {ask18} from './dialog3518'
import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Mail,TrendingUp} from 'lucide-react'
const labels:Record<string,string>={
 farms:'Betriebe',calves:'Kälber',farm_boxes:'Boxen',calf_events:'Kälberereignisse',farm_members:'Betriebsmitgliedschaften',
 calf_box_moves:'Boxenwechsel',calf_followups:'Nachkontrollen',farm_medicines:'Medikamente',calf_treatments:'Behandlungen',
 farm_milk_curves:'Tränkekurven',calf_health_cases:'Krankheitsfälle',calf_vaccinations:'Impfungen',farm_mat_settings:'MAT-Einstellungen',
 farm_work_done_340:'Erledigte Arbeiten',calf_feeding_rounds:'Fütterungsrunden',farm_growth_settings:'Wachstumseinstellungen',
 farm_work_orders_340:'Arbeitsaufträge',treatment_archive_353:'Behandlungsarchiv',farm_task_templates_322:'Aufgabenvorlagen',
 calf_task_assignments_322:'Aufgabenzuweisungen',farm_treatment_settings_320:'Behandlungseinstellungen',farm_treatment_templates_320:'Behandlungsvorlagen'}
export const label17=(k:string)=>labels[k]||k
type Point={day:string;bytes:number;copies:number}
type Data={history:Point[];checked:string;ready:boolean;problems:string[];test:boolean;accepted:string|null;requested:string|null;attempts:number;claimed:boolean}
const size=(n:number)=>(n/1048576).toLocaleString('de-DE',{maximumFractionDigits:2})+' MiB'
const stamp=(v:string)=>new Date(v).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
export function Report17({client}:{client:SupabaseClient}){
 const [data,set]=useState<Data|null>(null),[busy,lock]=useState(false),[message,note]=useState(''),[fail,bad]=useState(false)
 async function read(){
  const {data,error}=await client.rpc('cm_report_3517')
  bad(!!error||!data);set(error?null:data)
 }
 useEffect(()=>{
  void read()
  const check=()=>{if(!document.hidden)void read()}
  const timer=setInterval(check,60000)
  document.addEventListener('visibilitychange',check)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check)}
 },[client])
 async function test(){
  if(!await ask18('Eine Testmail an die hinterlegte Admin-Adresse senden?'))return
  lock(true)
  try{
   const {error}=await client.rpc('cm_test_3517')
   note(error?'Test nicht möglich. Zweiten Faktor, Warnungen und Wartezeit prüfen.':'')
   await read()
  }finally{lock(false)}
 }
 if(!data)return <article><h3>Systemwarnungen</h3><p>{fail?'Verbindung und Migration 3.5.17 prüfen.':'Wird geladen …'}</p></article>
 const h=data.history||[],last=h[h.length-1],peak=Math.max(...h.map(x=>x.bytes),1)
 const age=data.requested?Date.now()-Date.parse(data.requested):Infinity
 const stale=!data.checked||Date.now()-Date.parse(data.checked)>15*60000
 const pending=data.test||data.problems.length>0
 const failed=pending&&!data.accepted&&!!data.requested&&(data.attempts>=3||data.claimed)&&age>120000
 const status=stale?'Prüfung des Mailversands überfällig':!data.ready?'Empfänger oder Projektadresse prüfen':failed?'Versand unbestätigt · Funktion und SMTP prüfen':data.accepted?(data.test?'Testmail':'Warnmail')+' vom Mailserver angenommen · '+stamp(data.accepted):pending?(data.test?'Testmail':'Warnmail')+' vorgemerkt':'Zeitplan aktiv'
 return <>
 <article><h3><Mail size={21}/> Systemwarnungen</h3>
 <strong className={stale||!data.ready||failed?'error17':pending&&!data.accepted?'warn16':'ok17'}>{status}</strong>
 {data.problems.map(t=><p key={t} className="warn16">{t}</p>)}
 <p>Prüfung alle 5 Minuten · bei unveränderten Warnungen einmaliger Versand nach Annahme.</p>
 <button type="button" className="outline" disabled={busy||stale||!data.ready||!!data.problems.length||age<600000||(data.test&&!data.requested)} onClick={test}>Testmail senden</button>
 <small> Mit zweitem Faktor · mindestens 10 Minuten Abstand</small>
 {message&&<p role="status" className="error17">{message}</p>}
 </article>
 <article><h3><TrendingUp size={21}/> Datenbankgröße</h3>
 {last?<><strong className="total17">{size(last.bytes)}</strong>
 <p>Davon {size(last.copies)} für die internen Sicherungen</p>
 {h.length>1?<><div className="bars17" aria-hidden="true">{h.map(p=><i key={p.day} title={p.day.split('-').reverse().join('.')+' · '+size(p.bytes)} style={{height:100*p.bytes/peak+'%'}}/>)}</div>
 <p>Seit {h[0].day.split('-').reverse().join('.')} · {last.bytes>h[0].bytes?'+':''}{size(last.bytes-h[0].bytes)}</p></>:<p>Ab der zweiten Tagesmessung erscheint hier der Verlauf.</p>}
 <details><summary>Tageswerte · bis zu 30 Tage</summary>{[...h].reverse().map(p=><div className="row17" key={p.day}>{p.day.split('-').reverse().join('.')}<b>{size(p.bytes)}</b></div>)}</details>
 <small>Messung pro UTC-Tag. Ohne Dateispeicher und ohne Tarifberechnung.</small></>:<p>Noch keine Messung vorhanden.</p>}
 </article></>
}
