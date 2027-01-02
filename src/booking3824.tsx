import {Picker34} from './extra3834'
import type {Plan} from './health3821'
import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {addTaskDays,dateInFarmTime} from './task-model'
import {HeartPulse,Warehouse,Syringe,ClipboardCheck,Pill,ChevronRight} from 'lucide-react'
import './booking3824.css'

type Animal={box_id?:string|null;id:string;ear_tag:string}
export type Scope24={boxes?:{id:string;name:string}[];planner?:'series'|'once';animals:Animal[];box?:string;label:string;farmWide?:boolean;group?:boolean}
export function Booking24({client,farm,scope,close,ongoing=[]}:{ongoing?:string[];client:SupabaseClient;farm:string;scope:Scope24;close:(saved:boolean,message?:string)=>void}){
 const ref=useRef<HTMLDialogElement>(null),pending=useRef(false)
 const [discard,ask]=useState(false)
 const dirty=useRef(false)
 function cancel(){
  if(pending.current)return
  if(discard||!dirty.current)close(false)
  else ask(true)
 }
 const planner=scope.planner
 const [date,setDate]=useState(()=>dateInFarmTime())
 const choices=[
  ...(planner?[{id:'farm',name:'Betriebsaufgabe',Icon:Warehouse},{id:'task',name:'Aufgabe für Kälber',Icon:ClipboardCheck}]:[]),
  ...(scope.group?(scope.box?[{id:'box',name:'Boxenarbeit ohne Tierbezug',Icon:Warehouse}]:[]):[{id:'task',name:'Krankheit',Icon:HeartPulse}]),
  {id:'check',name:'Nachkontrolle',Icon:ClipboardCheck},
  {id:'treatment',name:'Behandlung',Icon:Pill},
  {id:'vaccine',name:'Impfung',Icon:Syringe}]
 const [request]=useState(()=>crypto.randomUUID())
 const [catalog,set]=useState<Plan[]>([]),[query,filter]=useState('')
 const [selecting,show]=useState(false)
 const [ids,pick]=useState<string[]>(planner?[]:scope.animals.map(a=>a.id)),[kind,change]=useState(scope.farmWide?'farm':'')
 const [series,repeat]=useState(planner==='series'),[days,duration]=useState('3'),[busy,lock]=useState(false),[error,warn]=useState('')
 const appointment=kind==='appointment'
 const medical=kind==='treatment'||kind==='vaccine',individual=!appointment&&kind!=='farm'&&kind!=='box'
 useEffect(()=>{
  let live=true;const el=ref.current!;el.showModal()
  if(selecting)void client.rpc('health_catalog_get_3821',{p_farm_id:farm}).then(({data,error})=>{
    if(!live)return
    if(error||!Array.isArray(data))warn('Katalog nicht erreichbar. Bitte Verbindung prüfen.')
    else set(data)
  })
  return ()=>{live=false;el.close()}
 },[client,farm,selecting])
 async function report(plan:Plan){
  if(pending.current)return
  pending.current=true;lock(true);warn('')
  try{
   const templates:Record<string,unknown[]>={}
   const ids=plan.steps.filter(s=>s.kind==='treatment').map(s=>s.template)
   if(ids.length){
    const res=await client.from('farm_treatment_templates_320').select('id,name,dose_359,unit_359,notes').eq('farm_id',farm).in('id',ids)
    if(res.error)throw res.error
    for(const t of res.data)templates[t.id]=[t.name,t.dose_359,t.unit_359,t.notes??null]
   }
   const result=await client.rpc('report_illness_3828',{p_farm_id:farm,p_calf_id:scope.animals[0].id,p_day:dateInFarmTime(),p_code:plan.code,p_revision:plan.revision,p_templates:templates})
   if(result.error||!result.data){warn(result.error?.code==='P0001'?result.error.message:'Meldung nicht bestätigt. Profil und Migration 3.8.28 prüfen.');return}
   close(true,plan.label+' · Rot · '+(plan.steps.length?'Plan übernommen':'Behandlung festlegen'))
  }catch{warn('Meldung nicht bestätigt. Bitte Profil und Verbindung prüfen.')}
  finally{pending.current=false;lock(false)}
 }
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(pending.current)return
  const fd=new FormData(e.currentTarget)
  const data={...Object.fromEntries(fd),kind:appointment?'farm':kind,...(appointment?{name:'Impftermin · '+String(fd.get('name')).trim()}:{}),ids:individual?ids:[],box:scope.box||null,days:series?Number(days):1,runs:series?Number(fd.get('runs')):1}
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
 {(medical||selecting)&&ids.some(id=>ongoing.includes(id))&&<p role="alert">Bereits offene Gaben für {scope.animals.filter(a=>ids.includes(a.id)&&ongoing.includes(a.id)).map(a=>a.ear_tag).join(', ')}. Vor einer weiteren Planung prüfen.</p>}
 <h2 id="booktitle">{kind==='target'?'Impfung':appointment?'Impftermin ohne Tierbezug':selecting?'Krankheit auswählen':scope.farmWide?'Betriebsaufgabe':choices.find(c=>c.id===kind)?.name||(planner==='series'?'Wiederkehrende Aufgaben':planner?'Geplante oder wiederkehrende Aufgaben':'Was möchtest du erfassen?')}</h2>
 {discard&&<div className="pair24"><button className="outline" onClick={()=>ask(false)}>Weiter bearbeiten</button><button className="primary" onClick={()=>close(false)}>Verwerfen</button></div>}
 {kind==='target'?<div className="catalog24"><button className="outline" type="button" onClick={()=>change('vaccine')}>Mit Tierbezug</button><button type="button" className="outline" onClick={()=>{repeat(false);change('appointment')}}>Ohne Tierbezug</button><button type="button" className="outline" onClick={()=>change('')}>Zurück</button></div>:!kind?<div className="catalog24 choices27">{choices.map(({id,name,Icon})=><button type="button" className="outline" key={id} onClick={()=>{change(planner&&id==='vaccine'?'target':id);show(!planner&&id==='task');warn('')}}><Icon aria-hidden="true"/><span>{name}</span><ChevronRight aria-hidden="true"/></button>)}</div>:selecting?<div className="catalog24">
 <button className="outline" disabled={busy} onClick={()=>{change('');show(false);warn('')}}>Zurück</button>
 <input type="search" aria-label="Krankheit suchen" placeholder="Krankheit suchen" value={query} onChange={e=>filter(e.target.value)}/>
 <small>Antippen meldet die Erkrankung, setzt die Ampel auf Rot und erstellt Aufgaben.</small>
 {catalog.filter(c=>c.label.toLowerCase().includes(query.trim().toLowerCase())).map(c=><button type="button" disabled={busy} key={c.code} className="outline" onClick={()=>void report(c)}><span>{c.label}<small style={{display:'block',fontWeight:400}}>{c.steps.length?'Plan hinterlegt':'Behandlung festlegen'}</small></span></button>)}
 </div>:<form hidden={discard} onChange={()=>{dirty.current=true}} onSubmit={save}>
 {individual&&scope.group&&<Picker34 animals={scope.animals} boxes={scope.boxes||[]} ids={ids} pick={pick}/>}
 <label>{medical?'Medikament / Impfstoff':'Bezeichnung'}<input key={String(medical)} name="name" required maxLength={appointment?87:medical?48:kind==='box'?60:100} /></label>
 {medical&&<div className="pair24"><label>Menge pro Gabe<input required type="number" step="any" min="0.000001" max="100000" name="dose" inputMode="decimal"/></label><label>Einheit<select name="unit" required defaultValue=""><option value="" disabled>Wählen</option>{['ml','mg','g','Stück','I.E.'].map(x=><option key={x}>{x}</option>)}</select></label></div>}
 {planner?<><label>{series?'Beginn':'Termin'}<input required type="date" name="day" min={dateInFarmTime()} value={date} onChange={e=>setDate(e.target.value)}/></label>
 <div className="weeks32">{[2,3,4].map(n=>{
 const target=addTaskDays(dateInFarmTime(),n*7)
 return <button type="button" key={n} className={date===target?'primary':'outline'} aria-pressed={date===target} onClick={()=>{dirty.current=true;setDate(target)}}>In {n} Wochen</button>
 })}</div></>:<label>Beginn<input required type="date" name="day" defaultValue={dateInFarmTime()}/></label>}
 {!appointment&&<div className="pair24">{['Einmalig','Serie'].map((l,i)=><button type="button" className={series===!!i?'primary':'outline'} key={l} aria-pressed={series===!!i} onClick={()=>{dirty.current=true;repeat(!!i)}}>{l}</button>)}</div>}
 {series&&<><div className="pair24">{[3,7,14].map(n=><button key={n} type="button" className={days===String(n)?'primary':'outline'} onClick={()=>duration(String(n))}>{n} Tage</button>)}</div>
 <div className="pair24"><label>Dauer in Tagen<input required type="number" min="1" max="90" value={days} onChange={e=>duration(e.target.value.replace(/^0+/,''))}/></label><label>Pro Tag<input required type="number" name="runs" min="1" max="6" defaultValue="1"/></label></div></>}
 <label>Bemerkung (optional)<textarea name="note" maxLength={1000} rows={2}/></label>

 {medical&&<small>Die Gabe wird geplant. Erst nach der Durchführung abhaken.</small>}
 <footer className="pair24">{!scope.farmWide&&<button type="button" className="outline" disabled={busy} onClick={()=>{if(dirty.current&&!window.confirm('Eingaben verwerfen und zurückgehen?'))return;dirty.current=false;warn('');repeat(planner==='series');setDate(dateInFarmTime());duration('3');pick(planner?[]:scope.animals.map(a=>a.id));if(!planner&&kind==='task')show(true);else change(planner&&(appointment||kind==='vaccine')?'target':'')}}>Zurück</button>}<button className="primary" disabled={busy||(individual&&(!ids.length||ids.length>100))}>{busy?'Speichert …':'Speichern'}</button></footer>
 </form>}
 {error&&<p role="alert">{error}</p>}</dialog>
}
