import {ask18} from './dialog3518'
import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Eye,EyeOff} from 'lucide-react'
type Props={client:SupabaseClient}
const stamp=(v:string)=>new Date(v).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
export function Password15(props:React.InputHTMLAttributes<HTMLInputElement>){
 const [show,set]=useState(false)
 return <span className="password15"><input {...props} type={show?'text':'password'} onBlur={()=>set(false)}/>
 <button type="button" aria-label={show?'Passwort ausblenden':'Passwort anzeigen'} onMouseDown={e=>e.preventDefault()} onClick={()=>set(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></span>
}
type Visit={device:string;started:string;open:boolean;here:boolean}
export function Account15({client,admin}:Props&{admin:boolean}){
 const [list,set]=useState<Visit[]>([])
 const [ready,ok]=useState(false)
 const [msg,note]=useState('')
 const refresh=async()=>{
  const {data,error}=await client.rpc('cm_devices_3515')
  ok(!error);set(data??[])
 }
 useEffect(()=>{void refresh()},[client])
 async function revoke(){
  if(!await ask18('Alle anderen Sitzungen abmelden? Bereits ausgestellte Zugangstoken bleiben bis zu ihrem Ablauf gültig.'))return
  const {error}=await client.auth.signOut({scope:'others'})
  note(error?'Abmeldung fehlgeschlagen.':'Andere Sitzungen abgemeldet. Bereits ausgestellte Zugangstoken gelten bis zum Ablauf.')
  await refresh()
 }
 return <div className="security15">
 <details><summary>Geräte und Anmeldungen</summary>
 <p>Erfasste Sitzungen der letzten 30 Tage. Gerätetypen sind Schätzungen.</p>
 {!ready&&<p>Sitzungsliste nicht verfügbar.</p>}
 {list.map((x,i)=><div className="line15" key={i}><b>{x.device} · {x.here?'Hier':x.open?'Offen':'Beendet'}</b><small>{stamp(x.started)}</small></div>)}
 <button type="button" className="outline" onClick={revoke}>Andere Sitzungen abmelden</button>
 <p role="status">{msg}</p></details>
 {admin&&ready&&<details><summary>Zwei-Faktor-Anmeldung</summary><Factor client={client}/></details>}
 </div>
}
export function Factor({client,challenge=false}:Props&{challenge?:boolean}){
 const [id,choose]=useState(''),[qr,image]=useState(''),[code,enter]=useState('')
 const [busy,lock]=useState(true),[msg,note]=useState(''),[loaded,ready]=useState(false)
 const m=client.auth.mfa
 useEffect(()=>{void m.listFactors().then(({data,error})=>{
  if(error)note('Faktoren nicht verfügbar.')
  else {choose(data.totp[0]?.id??'');ready(true)}
  lock(false)
 })},[client])
 async function action(){
  if(busy)return
  lock(true);note('')
  try{
   if(!id&&!challenge){
    const {data,error}=await m.enroll({factorType:'totp',issuer:'CalfManager Pro'})
    if(error)throw error
    image(data.totp.qr_code);choose(data.id)
   }else if(qr||challenge){
    if(!/^\d{6}$/.test(code)||!id){note('Bitte den sechsstelligen Code eingeben.');return}
    const {error}=await m.challengeAndVerify({factorId:id,code})
    if(error)throw error
    if(challenge){location.reload();return}
    enter('');image('');note('Zweiter Faktor bestätigt.')
   }else if(await ask18('Zweiten Faktor wirklich entfernen? Danach genügt wieder dein Passwort.')){
    const {error}=await m.unenroll({factorId:id})
    if(error)throw error
    choose('');note('Zweiter Faktor entfernt.')
   }
  }catch{note(qr||challenge?'Prüfung fehlgeschlagen. Aktuellen Code und Uhrzeit prüfen.':'Einrichtung nicht möglich. Verbindung und Auth-Einstellungen prüfen.')}
  finally{lock(false)}
 }
 return <section className="factor15">
 {qr&&<><p>Mit deiner Authenticator-App scannen. Den QR-Code geheim halten. Sichere vor der Bestätigung den Zugriff auf deine Authenticator-App.</p><img width="210" height="210" src={qr} alt="Persönlicher QR-Code für die Authenticator-App"/></>}
 {!challenge&&!qr&&<p>{id?'Zweiter Faktor aktiv.':'Optionaler Schutz mit einem zeitbasierten Code aus deiner Authenticator-App.'}</p>}
 {(challenge||qr)&&<label>Authenticator-Code<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>enter(e.target.value.replace(/\D/g,''))} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void action()}}}/></label>}
 <button type="button" className="outline" onClick={action} disabled={busy||!loaded}>{qr||challenge?'Code bestätigen':id?'Zweiten Faktor entfernen':'Einrichtung starten'}</button>
 <p role="status">{msg}</p></section>
}
type Window15={starts:string;ends:string}
type Audit={at:string;actor:string;action:string}
function local(min:number){
 const d=new Date(Date.now()+min*60000)
 return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
export function Maintenance({client,actorId,actorName,actors}:Props&{actorId:string;actorName:string;actors:Record<string,string>}){
 const [w,set]=useState<Window15|null>(null),[log,show]=useState<Audit[]>([])
 const [start,from]=useState(()=>local(10)),[end,to]=useState(()=>local(40))
 const [msg,note]=useState(''),[busy,lock]=useState(true)
 async function read(){
  const [a,b]=await Promise.all([client.rpc('cm_window_3515'),client.rpc('cm_audit_3515')])
  if(a.error||b.error){note('Wartung nicht verfügbar. Migration und Verbindung prüfen.');return}
  set(a.data);show(b.data||[]);lock(false)
 }
 useEffect(()=>{void read()},[client])
 async function change(cancel:boolean){
  const s=new Date(start),e=new Date(end)
  if(!cancel&&(!start||!end||!(+s<+e)||+e<=Date.now()||+e-+s>86400000)){note('Gültigen Zeitraum von höchstens 24 Stunden wählen.');return}
  if(!await ask18(cancel?'Wartung jetzt aufheben?':'Wartungszeit ersetzen? In diesem Zeitraum pausiert der Datenzugriff für alle normalen Nutzer.'))return
  lock(true)
  const {error}=await client.rpc('cm_plan_3515',{p_start:cancel?null:s.toISOString(),p_end:cancel?null:e.toISOString()})
  note(error?'Änderung fehlgeschlagen.':cancel?'Wartung aufgehoben.':'Zeitraum gespeichert.')
  await read()
 }
 return <section className="panel security15"><h3>Wartung</h3>
 {w&&<p>{stamp(w.starts)} bis {stamp(w.ends)}</p>}
 <div className="times15"><label>Beginn · Ortszeit<input type="datetime-local" value={start} onChange={e=>from(e.target.value)}/></label>
 <label>Ende · Ortszeit<input type="datetime-local" value={end} onChange={e=>to(e.target.value)}/></label></div>
 <button className="primary" disabled={busy} onClick={()=>change(false)}>Wartung planen</button>
 {w&&<button className="outline" disabled={busy} onClick={()=>change(true)}>Wartung aufheben</button>}
 <p role="status">{msg}</p>
 <details><summary>Protokoll · Wartung und Not-Aus</summary>{log.length===0&&<p>Keine Einträge geladen.</p>}
 {log.map((x,i)=><div className="line15" key={i}><b>{x.action} · {stamp(x.at)}</b><details className="audit19"><summary>{actors[x.actor]||(x.actor===actorId?actorName:'Name nicht verfügbar')} · ID anzeigen</summary><code>{x.actor}</code></details></div>)}</details></section>
}
export function WindowHint({client}:Props){
 const [w,set]=useState<Window15|null>(null)
 useEffect(()=>{
 let alive=true
 const check=async()=>{
 if(!navigator.onLine||document.hidden)return
 const {data,error}=await client.rpc('cm_window_3515')
 if(alive)set(error?.code==='PT503'?{starts:'',ends:error.message}:data??null)
 }
 void check();const timer=setInterval(check,120000);document.addEventListener('visibilitychange',check)
 return ()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',check)}
 },[client])
 return w?<div role="status" className="hint15">{w.starts?'Wartung geplant · '+stamp(w.starts)+' bis '+stamp(w.ends)+' · Bitte vorher speichern.':w.ends}</div>:null
}
