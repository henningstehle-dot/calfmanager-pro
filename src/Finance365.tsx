import React,{useEffect,useState} from 'react'
import {ArrowDownLeft,ArrowUpRight,CalendarDays,Scale,Clock,Database} from 'lucide-react'
import type {SupabaseClient} from '@supabase/supabase-js'
import './finance365.css'
type Source={revision?:number,sync?:{state:'working'|'blocked'|'retry'|'pending',attempts:number,available:string,error?:string},provider:string|null,success:string|null,from:string|null,to:string|null,state:string}
type Cents=number|null
type Figures={sources:{books:Source,billing:Source},income:Cents,expenses:Cents,balance:Cents,due:Cents,planned:Cents,
 receipts:Cents,refunds:Cents,returns:Cents,fees:Cents,operating:Cents,unclear:number,details:{ref:string,day:string,cents:number}[]}
const states:Record<string,string>={missing:'Nicht verbunden',stale:'Älter als 24 Stunden',partial:'Zeitraum unvollständig',error:'Abgleich fehlgeschlagen',unresolved:'Zuordnung offen',ok:'Abgeglichen'}
const money=(n:Cents)=>n==null?'–':(n/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'})
const date=(v:string)=>v.split('-').reverse().join('.')
const nowBerlin=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})
function SourceRow({title,s}:{title:string,s:Source}){
 return <div className="source365"><div><strong>{title}</strong><small>{s.provider||'Anbieter offen'}</small></div>
 <div><b data-state={s.state}>{states[s.state]||'Status unklar'}</b>
 <small>{s.success?'Letzter Erfolg · '+new Date(s.success).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Berlin'})+' Uhr':'Noch kein erfolgreicher Abgleich'}</small>
 {!!s.revision&&<small>Übernommener Stand · {s.revision}</small>}
 {s.sync&&<div role="status"><strong>{{working:'Abruf läuft',blocked:'Abgleich blockiert',retry:'Wiederholung vorgesehen',pending:'Abruf ausstehend'}[s.sync.state]}</strong>
 <small>Versuche · {s.sync.attempts} von 6</small>
 {s.sync.error&&<small>{s.sync.error==='unavailable'?'Quelle nicht erreichbar':s.sync.error==='timeout'?'Zeitüberschreitung':'Lieferung unvollständig oder ungültig'}</small>}
 {s.sync.state==='retry'&&<small>Erneut möglich ab {new Date(s.sync.available).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Berlin'})}</small>}
 <small>Der letzte bestätigte Stand bleibt erhalten.</small></div>}
 {s.from&&s.to&&<small>Abdeckung · {date(s.from)} bis {date(s.to)}</small>}</div></div>
}
export function Finance365({client}:{client:SupabaseClient}){
 const today=nowBerlin()
 const [mode,choose]=useState('Monat'),[month,setMonth]=useState(today.slice(0,7)),[year,setYear]=useState(today.slice(0,4))
 const [start,setStart]=useState(today.slice(0,8)+'01'),[end,setEnd]=useState(today)
 const yearOK=/^[1-9]\d{3}$/.test(year)
 const from=mode==='Monat'?(month?month+'-01':''):mode==='Jahr'?(yearOK?year+'-01-01':''):start
 const to=mode==='Monat'?(month?month+'-'+new Date(Date.UTC(+month.slice(0,4),+month.slice(5,7),0)).getUTCDate():''):mode==='Jahr'?(yearOK?year+'-12-31':''):end
 const valid=!!from&&!!to&&from<=to&&to<=(Number(from.slice(0,4))+10)+from.slice(4)
 const [status,set]=useState<{key:string,figures?:Figures,error?:string}>({key:''})
 const [retry,bump]=useState(0)
 const key=from+'_'+to+'_'+retry
 useEffect(()=>{
  set({key})
  if(!valid)return
  let alive=true,n=0,controller:AbortController|undefined
  async function load(){
   if(document.hidden||!navigator.onLine||controller)return
   controller=new AbortController()
   const i=++n
   try{
    const {data,error}=await client.rpc('cm_finance_365',{p:{from,to}}).abortSignal(controller.signal)
    if(!alive||i!==n)return
    if(error||!data?.sources?.books||!data.sources.billing){
     set({key,error:error?.code==='42501'?'Finanzrecht und zweiten Faktor prüfen.':error?.code==='PGRST202'?'Die Finanzverwaltung ist noch nicht eingerichtet.':'Finanzdaten konnten nicht geladen werden.'});return
    }
    set({key,figures:data})
   }catch{if(alive&&i===n)set({key,error:'Keine Verbindung zur Finanzverwaltung.'})}
   finally{if(i===n)controller=undefined}
  }
  let delay:number
  function reset(){
   ++n
   controller?.abort()
   controller=undefined
   window.clearTimeout(delay)
   set({key,error:!navigator.onLine?'Offline · Finanzdaten sind ausgeblendet.':undefined})
   if(navigator.onLine&&!document.hidden)delay=window.setTimeout(load,180)
  }
  reset()
  const timer=setInterval(load,120000)
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('online',reset)
  window.addEventListener('offline',reset)
  return()=>{
   alive=false;controller?.abort();window.clearTimeout(delay);clearInterval(timer)
   document.removeEventListener('visibilitychange',reset)
   window.removeEventListener('online',reset);window.removeEventListener('offline',reset)
  }
 },[client,key,valid])
 const v=status.key===key?status.figures:undefined
 const error=status.key===key?status.error:null
 return <section className="f365" aria-label="Finanzübersicht">
 <header><h2>Finanzen · CalfManager Pro</h2><small>Nur CalfManager Pro · keine Firmenbilanz</small></header>
 <div className="period365"><div className="modes365" role="group" aria-label="Zeitraum">{['Monat','Jahr','Freie Auswahl'].map(x=><button key={x} className={x===mode?'primary':'outline'} aria-pressed={x===mode} onClick={()=>choose(x)}>{x}</button>)}</div>
 {mode==='Monat'?<label>Monat<input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label>:mode==='Jahr'?<label>Jahr<input type="number" min="1000" max="9999" value={year} onChange={e=>setYear(e.target.value)}/></label>:<>
 <label>Von<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Bis<input type="date" value={end} onChange={e=>setEnd(e.target.value)}/></label></>}</div>
 {!valid?<p role="alert">Bitte Anfang und Ende prüfen. Maximal zehn Jahre auswählen.</p>:error?<p role="alert">{error} <button className="outline" onClick={()=>bump(i=>i+1)}>Erneut versuchen</button></p>:!v?<p role="status">Finanzdaten werden geladen …</p>:<>
 <p className="range365">{date(from)} bis {date(to)} · Beträge in Euro</p>
 {!v.sources.books.success&&!v.sources.billing.success?<p className="info365" role="status">Noch keine Finanzdaten verfügbar. Nach der Anbindung erscheinen hier die abgeglichenen Beträge.</p>:
 Object.values(v.sources).some(s=>s.state!=='ok')&&<p className="info365" role="status">Datenstand unvollständig oder veraltet. Die Werte zeigen nur den verfügbaren Stand. Bitte die Datenquellen prüfen.</p>}
 <div className="cards365">
 <article><span><ArrowDownLeft/>Einnahmen</span><strong>{money(v.income)}</strong><small>Nach Erstattungen und Rücklastschriften</small></article>
 <article><span><ArrowUpRight/>Ausgaben</span><strong>{money(v.expenses)}</strong><small>Einschließlich Zahlungsgebühren</small></article>
 <article className={v.balance!=null&&v.balance<0?'negative365':'net365'}><span><Scale/>Saldo</span><strong>{money(v.balance)}</strong><small>{v.balance==null?'Noch nicht berechenbar':v.balance<0?'Fehlbetrag':v.balance>0?'Überschuss':'Ausgeglichen'}</small></article>
 </div>
 <details><summary>Zusammensetzung des Saldos</summary><dl>{Object.entries({'Zahlungseingänge':v.receipts,'Erstattungen':v.refunds,'Rücklastschriften':v.returns,'Betriebsausgaben ohne Gebühren':v.operating,'Zahlungsgebühren':v.fees}).map(([k,n])=><div key={k}><dt>{k}</dt><dd>{money(n)}</dd></div>)}</dl></details>
 <div className="cards365 secondary365">
 <article><span><Clock/>Offene Forderungen</span><strong>{money(v.due)}</strong><small>Heute noch offen aus Rechnungen dieses Zeitraums</small></article>
 <article><span><CalendarDays/>Abo-Ausblick</span><strong>{money(v.planned)}</strong><small>Erwartete Zahlungen ab heute im Zeitraum</small></article>
 </div>
 <small>Beide Beträge bleiben außerhalb des Saldos. Ein Strich bedeutet, dass kein Betrag verfügbar ist.</small>
 {v.unclear>0&&<details className="info365" open><summary>Zuordnung prüfen ({v.unclear})</summary><p>Diese Posten sind nicht eingerechnet. Bitte in der Buchhaltung zuordnen.{v.unclear>100?' Die neuesten 100 Posten werden angezeigt.':''}</p>
 <dl>{v.details.map(x=><div key={x.ref}><dt>{date(x.day)} · {x.ref}</dt><dd>{money(x.cents)}</dd></div>)}</dl></details>}
 <section className="sources365"><h3><Database size={19}/> Datenquellen</h3>
 <SourceRow s={v.sources.books} title="Buchhaltung und Bankabgleich"/><SourceRow s={v.sources.billing} title="Abrechnung und Abos"/>
 <details><summary>Wie werden Zahlungen gezählt?</summary><p>Nur zugeordnete Bankbuchungen fließen in den Saldo ein. Erstattungen und Rücklastschriften mindern die Einnahmen. Gebühren zählen zu den Ausgaben.</p><p>Rechnungen und Abo-Prognosen werden getrennt angezeigt. Unklare Zuordnungen bleiben bis zur Klärung außerhalb des Saldos.</p><p>Die automatische Verbindung zu externen Anbietern ist noch nicht aktiviert.</p></details>
 <small>Datumsgrenzen und Uhrzeiten in Berliner Zeit</small></section></>}
 </section>
}
export function StaffFinance365({client}:{client:SupabaseClient}){
 const [open,set]=useState(false)
 return <details className="panel" onToggle={e=>set(e.currentTarget.open)}><summary>Finanzen</summary>{open&&<Finance365 client={client}/>}</details>
}
