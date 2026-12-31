import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {dateInFarmTime} from './task-model'
import {HeartPulse,Warehouse,Syringe,ClipboardCheck,Pill,ChevronRight} from 'lucide-react'
import './booking3824.css'

type Animal={id:string;ear_tag:string}
export type Scope24={animals:Animal[];box?:string;label:string;farmWide?:boolean;group?:boolean}
export function Booking24({client,farm,scope,close}:{client:SupabaseClient;farm:string;scope:Scope24;close:(saved:boolean)=>void}){
 const ref=useRef<HTMLDialogElement>(null),pending=useRef(false)
 const [discard,ask]=useState(false)
 const dirty=useRef(false)
 function cancel(){
  if(pending.current)return
  if(discard||!dirty.current)close(false)
  else ask(true)
 }
 const choices=[
  ...(scope.group?(scope.box?[{id:'box',name:'Boxenarbeit ohne Tierbezug',Icon:Warehouse}]:[]):[{id:'task',name:'Krankheit',Icon:HeartPulse}]),
  {id:'check',name:'Nachkontrolle',Icon:ClipboardCheck},
  {id:'treatment',name:'Behandlung',Icon:Pill},
  {id:'vaccine',name:'Impfung',Icon:Syringe}]
 const [request]=useState(()=>crypto.randomUUID())
 const [catalog,set]=useState<string[]>([]),[query,filter]=useState(''),[illness,choose]=useState('')
 const [selecting,show]=useState(false)
 const [ids,pick]=useState(scope.animals.map(a=>a.id)),[kind,change]=useState(scope.farmWide?'farm':'')
 const [series,repeat]=useState(false),[days,duration]=useState('3'),[busy,lock]=useState(false),[error,warn]=useState('')
 const medical=kind==='treatment'||kind==='vaccine',individual=kind!=='farm'&&kind!=='box'
 useEffect(()=>{
  let live=true;const el=ref.current!;el.showModal()
  if(selecting)void client.rpc('health_catalog_get_3821',{p_farm_id:farm}).then(({data,error})=>{
    if(!live)return
    if(error||!Array.isArray(data))warn('Katalog nicht erreichbar. Bitte Verbindung prüfen.')
    else set(data.map(x=>x.label))
  })
  return ()=>{live=false;el.close()}
 },[client,farm,selecting])
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(pending.current)return
  const fd=new FormData(e.currentTarget)
  const data={...Object.fromEntries(fd),kind,illness,ids:individual?ids:[],box:scope.box||null,days:series?Number(days):1,runs:series?Number(fd.get('runs')):1}
  if(!String(fd.get('name')||'').trim()){warn('Bitte Bezeichnung eingeben.');return}
  pending.current=true;lock(true);warn('')
  try{
   const result=await client.rpc('book_3824',{p_farm:farm,p_request:request,p_data:data})
   if(result.error||result.data!==true){warn(result.error?.code==='P0001'?result.error.message:'Speicherung nicht bestätigt. Bitte Aufgaben und Verbindung prüfen.');return}
   close(true)
  }catch{warn('Verbindung unterbrochen. Bitte vor erneuter Eingabe die Aufgaben prüfen.')}
  finally{lock(false);pending.current=false}
 }
 return <dialog ref={ref} className="book24" aria-labelledby="booktitle" onCancel={e=>{e.preventDefault();cancel()}}>
 <header><strong>{scope.label}</strong><button className="outline" aria-label="Schließen" disabled={busy} type="button" onClick={cancel}>×</button></header>
 <h2 id="booktitle">{selecting?'Krankheit auswählen':scope.farmWide?'Betriebsaufgabe':illness||choices.find(c=>c.id===kind)?.name||'Was möchtest du erfassen?'}</h2>
 {discard&&<div className="pair24"><button className="outline" onClick={()=>ask(false)}>Weiter bearbeiten</button><button className="primary" onClick={()=>close(false)}>Verwerfen</button></div>}
 {!kind?<div className="catalog24 choices27">{choices.map(({id,name,Icon})=><button type="button" className="outline" key={id} onClick={()=>{change(id);show(id==='task');warn('')}}><Icon aria-hidden="true"/><span>{name}</span><ChevronRight aria-hidden="true"/></button>)}</div>:selecting?<div className="catalog24">
 <button className="outline" onClick={()=>{change('');show(false);warn('')}}>Zurück</button>
 <input type="search" aria-label="Krankheit suchen" placeholder="Krankheit suchen" value={query} onChange={e=>filter(e.target.value)}/>
 {catalog.filter(c=>c.toLowerCase().includes(query.trim().toLowerCase())).map(c=><button key={c} className="outline" onClick={()=>{choose(c);show(false)}}>{c}</button>)}
 {query.trim()&&query.trim().length<=80&&!catalog.some(c=>c.toLowerCase()===query.trim().toLowerCase())&&<button className="outline" onClick={()=>{choose(query.trim());show(false)}}>„{query.trim()}“ übernehmen</button>}
 </div>:<form hidden={discard} onChange={()=>{dirty.current=true}} onSubmit={save}>
 {individual&&scope.group&&<div className="animals27"><strong>{ids.length} von {scope.animals.length} Kälbern ausgewählt</strong>
 <label className="pick24"><input type="checkbox" checked={ids.length===scope.animals.length} onChange={e=>pick(e.target.checked?scope.animals.map(a=>a.id):[])}/>Alle auswählen</label>
 {scope.animals.map(a=><label className="pick24" key={a.id}><input type="checkbox" checked={ids.includes(a.id)} onChange={()=>pick(v=>v.includes(a.id)?v.filter(x=>x!==a.id):[...v,a.id])}/>{a.ear_tag}</label>)}</div>}
 <label>{medical?'Medikament / Impfstoff':'Bezeichnung'}<input key={String(medical)} name="name" required maxLength={medical?48:kind==='box'?60:100} defaultValue={medical?'':illness}/></label>
 {medical&&<div className="pair24"><label>Menge pro Gabe<input required type="number" step="any" min="0.000001" max="100000" name="dose" inputMode="decimal"/></label><label>Einheit<select name="unit" required defaultValue=""><option value="" disabled>Wählen</option>{['ml','mg','g','Stück','I.E.'].map(x=><option key={x}>{x}</option>)}</select></label></div>}
 <label>Beginn<input required type="date" name="day" defaultValue={dateInFarmTime()}/></label>
 <div className="pair24">{['Einmalig','Serie'].map((l,i)=><button type="button" className={series===!!i?'primary':'outline'} key={l} aria-pressed={series===!!i} onClick={()=>{dirty.current=true;repeat(!!i)}}>{l}</button>)}</div>
 {series&&<><div className="pair24">{[3,7,14].map(n=><button key={n} type="button" className={days===String(n)?'primary':'outline'} onClick={()=>duration(String(n))}>{n} Tage</button>)}</div>
 <div className="pair24"><label>Dauer in Tagen<input required type="number" min="1" max="90" value={days} onChange={e=>duration(e.target.value.replace(/^0+/,''))}/></label><label>Pro Tag<input required type="number" name="runs" min="1" max="6" defaultValue="1"/></label></div></>}
 <label>Bemerkung (optional)<textarea name="note" maxLength={1000} rows={2}/></label>
 {illness&&<small>Die Erkrankung wird heute im Profil erfasst.</small>}
 {medical&&<small>Die Gabe wird geplant. Erst nach der Durchführung abhaken.</small>}
 <footer className="pair24">{!scope.farmWide&&<button type="button" className="outline" disabled={busy} onClick={()=>{if(dirty.current&&!window.confirm('Eingaben verwerfen und zurückgehen?'))return;dirty.current=false;warn('');choose('');repeat(false);duration('3');pick(scope.animals.map(a=>a.id));if(kind==='task')show(true);else change('')}}>Zurück</button>}<button className="primary" disabled={busy||(individual&&!ids.length)}>{busy?'Speichert …':'Speichern'}</button></footer>
 </form>}
 {error&&<p role="alert">{error}</p>}</dialog>
}
