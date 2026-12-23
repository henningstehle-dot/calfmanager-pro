import {problem,Digest366,Warnings366} from './Digest366'
import {StaffFinance365} from './Finance365'
import {Sign364,Filters364,Tariff364,match364} from './Tariff364'
import {AdminStatus363} from './Portal363'
import React,{useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Factor} from './security3515'
import './admin362.css'
type Row=Record<string,any>
const titles:Record<string,string>={service:'Betriebsbetreuung',tech:'Technik',finance:'Finanzen (Leserecht)'}
const when=(v:string)=>v?new Date(v).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'–'
const who=(v:Row)=>[v.first_name,v.last_name].filter(Boolean).join(' ')||v.email||v.uid
export function useAdmin362(db:SupabaseClient|null,uid:string,online:boolean){
 const [state,set]=useState<Row>({}),[n,bump]=useState(0),[busy,lock]=useState(false)
 const [filter364,select364]=useState('')
 const pending=useRef(false)
 const reload=()=>bump(i=>i+1)
 async function overview(){if(db&&online){const {data,error}=await db.rpc('cm_portal_363',{p:{op:'overview'}});if(!error)return data}}
 async function call(p:Row){
  if(!db||!online)throw Error('Verbindung prüfen')
  const {data,error}=await db.rpc('cm_admin_362',{p})
  if(error)throw error
  return data
 }
 useEffect(()=>{
  if(!uid||!online)return
  let alive=true,seq=0,repeat=true
  async function load(){
   const i=++seq
   try{
    const v=await call({op:'read'})
    if(v?.rights?.some((r:string)=>r==='service'||r==='finance')){
     const [a,t]=await Promise.all([v.rights.includes('service')?overview().catch(()=>null):null,db?.rpc('cm_tariff_364',{p:{op:'read'}})])
     v.portal=a;v.tariff=t?.data
    }
    if(v?.root&&db){try{const result=await db.rpc('cm_digest_366',{p:{op:'read'}});if(!result.error&&result.data?.jobs)v.digest=result.data}catch{}}
    if(alive&&i===seq){repeat=!!v?.rights;set({uid,...v})}
   }catch(e:any){if(alive&&i===seq)set({uid,failed:e.code==='PGRST202'?'Verwaltung noch nicht eingerichtet.':'Verwaltung konnte nicht geladen werden.'})}
  }
  load()
  const poll=()=>{if(repeat&&!document.hidden)load()}
  const timer=setInterval(poll,60000)
  document.addEventListener('visibilitychange',poll)
  return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',poll)}
 },[uid,online,n])
 const d:Row=state.uid===uid&&online?state:{}
 async function change(p:Row){
  if(pending.current)return false
  pending.current=true;lock(true)
  try{await call(p);reload();return true}
  catch(e:any){window.alert(e.message||'Speichern fehlgeschlagen');reload();return false}
  finally{pending.current=false;lock(false)}
 }
 return {filter364,select364,d,db,busy,change,call,reload,n,farms:(d.farms||[]) as Row[],tickets:(d.tickets||[]) as Row[]}
}
type Admin=ReturnType<typeof useAdmin362>
function Log({rows}:{rows:Row[]}){
 return <div className="a362log">{rows.map(r=><article key={r.id}><strong>{r.action}</strong> · {when(r.at)}<small>{r.who||r.actor||'System'}</small><div style={{whiteSpace:'pre-wrap'}}>{r.reason}</div>
 {Object.keys(r.changes||{}).length>0&&<details><summary>Details</summary>{Object.entries(r.changes).map(([k,v])=><p key={k}>{k} · {Array.isArray(v)?v.map(a=>titles[a]||a).join(', ')||'Keine':String(v??'–')}</p>)}</details>}</article>)}</div>
}
function Compose({b,f}:{b:Admin,f?:string}){
 const [mode,set]=useState(f?'note':'create')
 return <form onSubmit={async e=>{
  e.preventDefault();const form=e.currentTarget,fields=new FormData(form)
  if(await b.change({op:mode,farm:f,text:fields.get('text'),priority:fields.get('priority')}))form.reset()
 }}>
 {f&&<label>Eintrag<select value={mode} onChange={e=>set(e.target.value)}><option value="note">Interne Notiz</option><option value="create">Supporthinweis</option></select></label>}
 {mode==='create'&&<label>Dringlichkeit<select name="priority" defaultValue="2"><option value="3">Kritisch</option><option value="2">Wichtig</option><option value="1">Normal</option></select></label>}
 <label>{mode==='note'?'Nur für die Betriebsbetreuung':'Hinweis für die Verwaltung'}<textarea name="text" required minLength={3} maxLength={1500} placeholder="Kurze Beschreibung ohne Zugangsdaten" disabled={b.busy}/></label>
 <button className="primary" disabled={b.busy}>{mode==='note'?'Notiz speichern':'Hinweis erstellen'}</button></form>
}
function Ticket({b,t,open}:{b:Admin,t:Row,open?:(id:string)=>void}){
 const [resolve,set]=useState(false)
 const name=b.farms.find(f=>f.id===t.farm)?.name
 return <article className={'a362p'+t.priority}>
 <small>{['','Normal','Wichtig','Kritisch'][t.priority]} · {when(t.opened)} · {t.closed?'Behoben':t.assigned?'In Bearbeitung':'Offen'}</small>
 {open&&name?<button className="tag-link" onClick={()=>open(t.farm)}>{name}</button>:<strong>{name||'System'}</strong>}
 <p>{t.message}</p><small>{t.who?'Zuständig · '+t.who:'Noch nicht zugewiesen'}{t.closed&&' · '+when(t.closed)}</small>
 {!t.closed&&<><button className="outline" disabled={b.busy} onClick={()=>b.change({op:'claim',id:t.id,version:t.version})}>Übernehmen</button>
 {t.automatic?<small>Schließt nach Entwarnung der Systemprüfung.</small>:<button className="outline" onClick={()=>set(!resolve)}>{resolve?'Abbrechen':'Als behoben markieren'}</button>}
 {resolve&&<form onSubmit={e=>{e.preventDefault();b.change({op:'close',id:t.id,version:t.version,reason:new FormData(e.currentTarget).get('reason')})}}><label>Lösung<input required minLength={3} maxLength={500} name="reason"/></label><button disabled={b.busy} className="primary">Abschließen</button></form>}</>}
 </article>
}
export function Notices362({b,open}:{b:Admin,open:(id:string)=>void}){
 const [past,set]=useState(false),[all,more]=useState(false),[filter,choose]=useState('all')
 if(!b.d.rights?.some((v:string)=>v!=='finance'))return null
 const list=b.tickets.filter(t=>!!t.closed===past)
 const rows=list.filter(t=>past||filter==='all'||(filter==='critical'?t.priority===3:filter==='open'?!t.assigned:!!t.assigned))
 if(!past)rows.sort((a,b)=>b.priority-a.priority||Date.parse(b.opened)-Date.parse(a.opened))
 const stale367=b.d.root&&(!b.d.checked||!Number.isFinite(Date.parse(b.d.checked))||Date.now()-Date.parse(b.d.checked)>45*60000)
 return <section className="a362 panel"><div className="a362head"><h2>{past?'Behoben · 90 Tage':'Aktuelle Hinweise'} ({rows.length})</h2><button className="outline" onClick={()=>{set(!past);more(false);choose("all")}}>{past?'Aktuelle Hinweise':'Historie'}</button></div>
 {!past&&(list.length>1||filter!=='all')&&<select aria-label="Hinweise filtern" value={filter} onChange={e=>{choose(e.target.value);more(false)}}><option value="all">Alle Hinweise ({list.length})</option><option value="critical">Kritisch</option><option value="open">Offen</option><option value="working">In Bearbeitung</option></select>}
 {!rows.length&&filter!=='all'&&<p role="status">Keine Treffer für diesen Filter.</p>}
 {!past&&stale367&&!rows.some(r=>r.message?.includes('Systemprüfung seit'))&&<p className="warn366">Systemprüfung nicht aktuell. Letzten Lauf unter Systemstatus prüfen.</p>}{!past&&b.d.root&&<Warnings366 b={b}/>}{b.d.checked&&<small>Systemprüfung · {when(b.d.checked)}</small>}
 {!list.length&&(past||!b.d.root||(!stale367&&b.d.digest&&!problem(b.d.digest)&&!b.d.digest.alerts?.length))&&<p>{past?'Keine abgeschlossenen Hinweise.':'Keine offenen Hinweise.'}</p>}
 {rows.slice(0,all?undefined:4).map(t=><Ticket key={t.version} b={b} t={t} open={open}/>)}
 {rows.length>4&&<button className="outline" onClick={()=>more(!all)}>{all?'Weniger anzeigen':'Alle anzeigen'}</button>}
 {b.d.rights.includes('tech')&&!past&&<details><summary>Technischen Hinweis erstellen</summary><Compose b={b}/></details>}</section>
}
export function Farm362({b,id}:{b:Admin,id:string}){
 const [log,set]=useState<Row[]|null>(null),[failed,fail]=useState(false)
 const [query,search]=useState(''),[notes,onlyNotes]=useState(false)
 const matches=log?.filter(r=>(!notes||r.action==='Notiz')&&[r.action,r.reason,r.who,r.actor,when(r.at)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const farm=b.farms.find(f=>f.id===id)
 useEffect(()=>{let alive=true
 if(farm)b.call({op:'history',farm:id}).then(rows=>{if(alive){set(rows);fail(false)}}).catch(()=>{if(alive){set(null);fail(true)}})
 return()=>{alive=false}
 },[id,b.n,!!farm])
 if(!farm)return null
 const rows=b.tickets.filter(r=>r.farm===id&&!r.closed)
 return <section className="a362 farm369"><small>Erstellt am {when(farm.created)}</small>
 <AdminStatus363 s={b.d.portal?.[id]} status={b.d.tariff?.status?.[id]}/><div className="a362cells"><div><strong>{rows.length}</strong>Offene Hinweise</div><div><strong>{farm.notes}</strong>Interne Notizen</div></div>
 {b.d.root&&<Exceptions369 b={b} id={id}/> }
 {rows.map(t=><Ticket key={t.version} t={t} b={b}/>)}
 <details><summary>Notiz oder Supporthinweis hinzufügen</summary><Compose b={b} f={id}/></details>
 <details><summary>Betriebshistorie · letzte 200 Einträge</summary>{failed?'Historie nicht verfügbar':!log?'Wird geladen …':log.length?<><input aria-label="Historie durchsuchen" placeholder="Aktion, Text oder Person suchen" value={query} onChange={e=>search(e.target.value)}/><label><input type="checkbox" checked={notes} onChange={e=>onlyNotes(e.target.checked)}/>Nur interne Notizen</label>{matches?.length?<Log rows={matches}/>:<p>Keine passenden Einträge.</p>}</>:'Noch keine Einträge.'}</details>
 </section>
}
export function Badge362({b,id}:{b:Admin,id:string}){
 const count=b.tickets.filter(t=>t.farm===id&&!t.closed).length
 return <><Sign364 s={b.d.tariff?.status?.[id]}/>{count>0&&<span className="a362badge">{count} offen</span>}</>
}
function Roles({b,users}:{b:Admin,users:Row[]}){
 const [id,pick]=useState(''),[list,set]=useState<string[]>([]),[version,rev]=useState<string|undefined>()
 const team:Row[]=b.d.team||[]
 const options=Array.from(new Map([...team,...users].map(u=>[u.id||u.uid,u])).values())
 function select(uid:string){const a=team.find(s=>s.uid===uid);pick(uid);set(a?.rights||[]);rev(a?.version)}
 return <details className="panel a362"><summary>Persönliche Admin-Rechte</summary>
 <p>Plattformadmins behalten ihre bisherigen Vollrechte. Zusatzrechte gelten nur für die hier aufgeführten Bereiche und erfordern einen zweiten Faktor.</p>
 {team.map(a=><article key={a.uid}><button className="tag-link" onClick={()=>select(a.uid)}>{a.email||a.uid}</button><small>{a.rights.map((r:string)=>titles[r]).join(' · ')}</small></article>)}
 <form onSubmit={async e=>{e.preventDefault();const reason=new FormData(e.currentTarget).get('reason')
 const user=options.find(u=>(u.id||u.uid)===id)
 if(!user||!window.confirm((user.email||id)+'\nNeue Zusatzrechte: '+(list.map(r=>titles[r]).join(', ')||'Alle entziehen')+'?'))return
 if(await b.change({op:'roles',uid:id,rights:list,reason,version}))select('')
 }}>
 <label>Persönliches Konto<select value={id} required onChange={e=>select(e.target.value)}><option value="">Konto auswählen</option>{options.map(u=><option key={u.id||u.uid} value={u.id||u.uid}>{who(u)} {who(u)!==u.email?u.email:''} {u.blocked?'· Gesperrt':''}</option>)}</select></label>
 {id&&<fieldset key={id}><legend>Neue Rechte</legend>{Object.keys(titles).map(r=><label key={r}><input type="checkbox" checked={list.includes(r)} onChange={e=>set(e.target.checked?[...list,r]:list.filter(x=>x!==r))}/>{titles[r]}</label>)}
 <small>Finanzen erlaubt das Lesen der Finanzübersicht und interner Preisentwürfe. Ohne Auswahl werden alle Zusatzrechte entzogen.</small>
 <label>Begründung<input required minLength={3} maxLength={500} name="reason"/></label><button className="primary" disabled={b.busy}>Rechte speichern</button></fieldset>}</form>
 <details><summary>Änderungsprotokoll · letzte 150 Aktionen</summary><Log rows={b.d.audit||[]}/></details></details>
}
export function Tools362({b,root,users}:{b:Admin,root:boolean,users:Row[]}){
 const [id,pick]=useState(''),[q,search]=useState('')
 const ref=useRef<HTMLDetailsElement>(null)
 if(b.d.failed)return root?<p role="status">{b.d.failed} <button className="outline" onClick={b.reload}>Erneut versuchen</button></p>:null
 if(b.d.verify&&b.db)return <section className="panel a362"><strong>Admin-Verwaltung</strong>{b.d.verify==='code'?<Factor client={b.db} challenge/>:<p>Bitte zuerst im eigenen Konto die Zwei-Faktor-Anmeldung einrichten und erneut anmelden.</p>}</section>
 if(!b.d.rights)return null
 if(root)return b.d.root?<><Digest366 b={b}/><Tariff364 b={b}/><Roles b={b} users={users}/></>:null
 return <details className="panel a362"><summary>Administration · {b.d.rights.map((v:string)=>titles[v]).join(' · ')}</summary>
 <Notices362 b={b} open={f=>{b.select364('');pick(f);search('');if(ref.current){ref.current.open=true;ref.current.scrollIntoView()}}}/>
 {b.d.rights.includes('service')&&<details ref={ref}><summary>Betriebsbetreuung</summary>
 <input placeholder="Betrieb suchen" aria-label="Betrieb suchen" value={q} onChange={e=>{search(e.target.value);pick('')}}/>
 <Filters364 b={b}/>{b.farms.filter(f=>match364(b.d.tariff?.status?.[f.id],b.filter364)&&f.name.toLowerCase().includes(q.toLowerCase())).map(f=><div key={f.id}><button className="tag-link" onClick={()=>pick(id===f.id?'':f.id)}>{f.name}</button><Badge362 b={b} id={f.id}/>{f.id===id&&<Farm362 b={b} id={id}/>}</div>)}</details>}
 {b.d.rights.includes('finance')&&b.db&&<><StaffFinance365 client={b.db}/><Tariff364 b={b}/></>}</details>
}

function Exceptions369({b,id}:{b:Admin,id:string}){
 const [state,set]=useState<Row|null>(null),[busy,lock]=useState(false),[message,tell]=useState(''),[tick,refresh]=useState(0)
 const [cancel,stop]=useState(false)
 useEffect(()=>{
  let alive=true
  async function load(){
   try{
    const r=await b.db!.rpc('cm_exception_369',{p:{op:'read',farm:id}})
    if(alive)set(r.error||!r.data?{error:true}:r.data)
   }catch{if(alive)set({error:true})}
  }
  void load()
  return()=>{alive=false}
 },[id,b.db,tick])
 const entry=state?.entry,active=entry&&Date.parse(entry.until_at)>Date.now()
 const s=b.d.tariff?.status?.[id]
 return <details className="ex369"><summary>Sonderfreigabe · {state?.error?'Nicht verfügbar':!state?'Wird geladen':active?'bis '+when(entry.until_at):entry?'Beendet':'Keine'}</summary>
 <p>Nur für die Plattformadministration. Vertrags- und Zahlungsstatus bleiben unverändert. Abo-Sperren sind derzeit deaktiviert.</p>
 {state?.error?<button className="outline" onClick={()=>refresh(tick+1)}>Erneut laden</button>:state&&<>
 {entry&&<article><strong>{entry.kind==='trial'?'Testverlängerung':'Befristeter Zugang'} · {active?'bis':'beendet am'} {when(entry.until_at)}</strong><p>{entry.reason}</p></article>}
 <form key={String(cancel)+String(entry?.version)} onSubmit={async e=>{
  e.preventDefault()
  if(busy||!b.db)return
  const fields=new FormData(e.currentTarget)
  const until=new Date(String(fields.get('end')))
  if(!cancel&&!(until.getTime()>Date.now()))return tell('Bitte einen zukünftigen Zeitpunkt wählen.')
  if(!window.confirm((cancel?'Freigabe beenden':active?'Bisherige Freigabe ersetzen':'Freigabe hinterlegen')+'?'))return
  lock(true);tell('')
  try{
   const {data,error}=await b.db.rpc('cm_exception_369',{p:{op:cancel?'cancel':'save',farm:id,kind:fields.get('kind'),reason:fields.get('why'),until:cancel?null:until.toISOString(),version:entry?.version??null}})
   if(error||!data?.entry){tell(error?.message||'Speichern nicht bestätigt. Bitte erneut öffnen.');return}
   set(data);stop(false);tell('Änderung protokolliert.');b.reload()
  }catch{tell('Übertragung unklar. Betriebsdetails erneut öffnen.')}finally{lock(false)}
 }}>
 {!cancel&&<><label>Art der Freigabe<select name="kind"><option value="access">Befristeter Zugang</option>{s?.trialEnd&&!s.start&&<option value="trial">Testphase verlängern</option>}</select></label>
 <label>Gültig bis · Ortszeit<input type="datetime-local" name="end" required/></label></>}
 <label>Begründung<textarea required minLength={3} maxLength={500} name="why"/></label>
 <button disabled={busy} className="primary">{cancel?'Beendigung bestätigen':active?'Freigabe ersetzen':'Freigabe speichern'}</button>
 {(active||cancel)&&<button disabled={busy} type="button" className="outline" onClick={()=>{stop(!cancel);tell('')}}>{cancel?'Abbrechen':'Vorzeitig beenden'}</button>}
 </form></>}
 {message&&<p role="status">{message}</p>}</details>
}
