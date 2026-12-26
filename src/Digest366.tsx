import React,{useEffect,useState} from 'react'
import {Mail,AlertTriangle} from 'lucide-react'
import {ask18} from './dialog3518'
import './digest366.css'
type Data=Record<string,any>
const words:Record<string,string>={ready:'Vorgemerkt',requested:'Aufruf gestartet',sending:'Wird versendet',accepted:'Vom Mailserver angenommen',unknown:'Annahme unklar · Postfach prüfen',retry:'Erneuter Versuch geplant',failed:'Versand fehlgeschlagen',expired:'Abgelaufen',paused:'Pausiert',dispatch:'Funktion nicht erreicht',config:'SMTP-Konfiguration prüfen',smtp:'SMTP-Versand fehlgeschlagen'}
const date=(v:string)=>new Date(v).toLocaleString('de-DE',{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'short'})
export function problem(d:Data){
 if(!d.configured)return 'Projektadresse im Vault prüfen.'
 if(!d.checked||!Number.isFinite(Date.parse(d.checked))||Date.now()-Date.parse(d.checked)>12*60000)return 'Zeitplan noch nicht bestätigt. Letzten Lauf prüfen.'
 const last=d.jobs.find((j:Data)=>!j.test)
 if(last&&['unknown','failed','retry','expired'].includes(last.status))return words[last.status]
 return ''
}
export function Warnings366({b}:{b:Data}){
 const d=b.d.digest
 if(!d)return <p className="warn366" role="status">Tagesübersicht nicht abrufbar. Verbindung und Einrichtung unter Systemstatus prüfen.</p>
 const text=problem(d)
 if(!text&&!d.alerts?.length)return null
 return <section className="warn366" role="status"><strong><AlertTriangle size={18}/> Weitere Systemhinweise</strong>
 {text&&<p>Tagesübersicht · {text} Details unter Systemstatus.</p>}
 {d.alerts.map((a:Data,i:number)=><p key={i}>{a.area} · {a.description}</p>)}</section>
}
export function Digest366({b}:{b:Data}){
 const data=b.d.digest
 const [draft,set]=useState<Data|null>(null),[busy,lock]=useState(false),[note,tell]=useState('')
 const [open,expand]=useState(false)
 useEffect(()=>{if(!draft&&data)set({time:data.time,enabled:data.enabled,version:data.version})},[data,draft])
 if(!data)return <p role="status">Tagesübersicht nicht verfügbar. Einrichtung prüfen.</p>
 const d=draft||data,stale=data.version!==d.version
 const last=data.jobs[0]
 const waiting=data.jobs.some((j:Data)=>j.test&&['ready','requested','sending','retry'].includes(j.status))||Date.parse(data.testAfter)>Date.now()
 async function act(op:'test'|'save'){
  if(busy)return
  const text=op==='test'?'Eine Testmail an webmaster@calfmanager-pro.de senden?':d.enabled?'Täglich ab '+d.time+' Uhr (Berlin) eine Übersicht an webmaster@calfmanager-pro.de senden? Wenn die Uhrzeit bereits vorbei ist, kann die erste Mail heute noch versendet werden.':'Tagesübersicht pausieren? Bereits laufende Sendungen können noch ankommen.'
  if(!await ask18(text,op==='test'?'Test anfordern':'Bestätigen','Tagesübersicht'))return
  lock(true);tell('')
  try{
   const {error,data:updated}=await b.db.rpc('cm_digest_366',{p:op==='test'?{op}:{op,time:d.time,enabled:d.enabled,version:d.version}})
   if(error){tell(error.message==='CM366_WAIT'?'Test bereits vorgemerkt oder Wartezeit noch nicht abgelaufen.':error.message==='CM366_CONFLICT'?'Einstellung wurde geändert. Bitte neu laden.':'Aktion nicht bestätigt. Bitte Zeitplan und Verbindung prüfen.');b.reload();return}
   if(op==='save')set({time:updated.time,enabled:updated.enabled,version:updated.version})
   tell(op==='test'?'Testmail vorgemerkt. Der Versand startet beim nächsten Lauf.':'Einstellungen gespeichert.')
   b.reload()
  }catch{tell('Status unklar. Bitte das Versandprotokoll prüfen.')}finally{lock(false)}
 }
 return <section className="panel digest366"><h2><Mail size={22}/> Tägliche Admin-Übersicht</h2>
 <p>webmaster@calfmanager-pro.de</p>
 <div className="meta366"><div><small>Zeitplan · Berlin</small><strong>{data.enabled?'Aktiv':'Pausiert'} · {data.time} Uhr</strong></div><div><small>Zuletzt geprüft · alle 5 Minuten</small><strong>{data.checked?date(data.checked):'Ausstehend'}</strong></div></div>
 {problem(data)&&<p className="warn366">{problem(data)}</p>}
 <p>Die Tagesmail fasst offene Hinweise, Betriebsbetreuung und anstehende Fristen zusammen. Die Testmail prüft nur den Versand. Sofortwarnungen bleiben unabhängig davon aktiv.</p>
 <form onSubmit={e=>{e.preventDefault();void act('save')}}>
 <label>Versandzeit<input type="time" max="23:55" required step={60} value={d.time} onChange={e=>{set({...d,time:e.target.value});tell('')}}/></label>
 <label><input type="checkbox" checked={d.enabled} onChange={e=>{set({...d,enabled:e.target.checked});tell('')}}/> Tägliche Mail aktivieren</label>
 <button className="primary" disabled={busy||stale||(!data.configured&&d.enabled)}>Zeitplan speichern</button>
 </form>
 {stale&&<button className="outline" onClick={()=>set(null)}>Aktuellen Zeitplan übernehmen</button>}
 <button type="button" className="outline" disabled={busy||waiting||!data.configured} onClick={()=>act('test')}>Tagesübersicht testen</button>
 <small>Test auch bei pausiertem Zeitplan möglich · mindestens 10 Minuten Abstand</small>
 {note&&<p role="status">{note}</p>}
 {last&&<p>{last.test?'Letzter Test':'Letzte Tagesübersicht'} · {words[last.status]}</p>}
 <details><summary>Versandprotokoll · bis zu 90 Tage</summary>
 {!last&&<p>Noch kein Versand angefordert.</p>}
 {data.jobs.slice(0,open?60:5).map((j:Data)=><article key={j.id}><strong>{j.test?'Testmail':'Tagesübersicht'} · {date(j.created)}</strong>
 <p>{words[j.status]}{j.finished&&' · '+date(j.finished)}</p>
 {j.status==='retry'&&<small>Frühestens ab {date(j.due)} Uhr</small>}
 {j.history?.map((e:Data,i:number)=><small key={i}>Versuch {i+1} · {date(e.at)} · {words[e.outcome]}</small>)}</article>)}
 {data.jobs.length>5&&<button className="outline" onClick={()=>expand(!open)}>{open?'Weniger anzeigen':'Letzte 60 anzeigen'}</button>}
 <small>Eine Annahme durch den Mailserver bestätigt noch keinen Eingang im Postfach.</small></details></section>
}
