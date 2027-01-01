import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Plus,Check,CalendarDays} from 'lucide-react'
import {addTaskDays,dateInFarmTime,type FarmTask} from './task-model'
import type {FarmTasks} from './use-farm-tasks'
import {ask18} from './dialog3518'
import './routines3831.css'

type Props={client:SupabaseClient;farm:string;settings?:boolean}
type Step={name:string;dose:string;unit:string;day:string;days:string;runs:string;life?:string;edit?:boolean;auto?:boolean}
export function Routines31({client,farm,settings}:Props){
 const [show,open]=useState(!!settings),[names,setNames]=useState<string[]>([]),[steps,set]=useState<Step[]>([])
 const [error,warn]=useState(''),[name,type]=useState(''),[busy,lock]=useState(false),[reload,retry]=useState(0)
 const [defaults,store]=useState<Step[]>([]),[notice,say]=useState('')
 function choose(n:string){
  const d=defaults.find(x=>x.name===n)
  const birth=document.querySelector<HTMLInputElement>('.calf-entry-dialog [name=birth_date]')?.value
  const day=d?.life&&birth?addTaskDays(birth,Number(d.life)-1):dateInFarmTime()
  const step={name:n,dose:d?.dose||'',unit:d?.unit||'',day,days:d?.days||'',runs:d?.runs||'1',life:d?.life||'',auto:!!d?.life,edit:settings||!d||day<dateInFarmTime()}
  say('');set(old=>settings?[step]:[...old,step])
 }
 useEffect(()=>{
  if(settings)return
  const birth=document.querySelector<HTMLInputElement>('.calf-entry-dialog [name=birth_date]')
  function refresh(){if(birth?.value)set(old=>old.map(s=>s.auto?{...s,day:addTaskDays(birth.value,Number(s.life)-1),edit:true}:s))}
  birth?.addEventListener('change',refresh)
  return ()=>birth?.removeEventListener('change',refresh)
 },[settings])
 async function save(s:Step){
  if(pending.current)return
  lock(true);pending.current=true;warn('')
  try{
   const {error}=await client.from('routine_defaults_3833').upsert({farm_id:farm,name:s.name,dose:Number(s.dose),unit:s.unit,days:Number(s.days),runs:Number(s.runs),life:s.life?Number(s.life):null},{onConflict:'farm_id,name'})
   if(error){warn('Vorgabe konnte nicht gespeichert werden.');return}
   store(old=>[...old.filter(x=>x.name!==s.name),s]);set([]);say(s.name+' gespeichert.')
  }finally{lock(false);pending.current=false}
 }
 const pending=useRef(false)
 useEffect(()=>{
  if(!show)return
  let live=true
  void Promise.all([client.from('routine_names_3831').select('name').eq('farm_id',farm).order('name'),client.from('routine_defaults_3833').select('*').eq('farm_id',farm)]).then(([{data,error},presets])=>{
   if(!live)return
   if(error||presets.error){warn('Maßnahmen konnten nicht geladen werden. Verbindung und Migration 3.8.33 prüfen.');return}
   store((presets.data||[]).map(d=>({...d,dose:String(d.dose),runs:String(d.runs),days:String(d.days),life:d.life?String(d.life):''})))
   setNames(['Halocur',...(data??[]).map(r=>r.name)])
  })
  return ()=>{live=false}
 },[client,farm,show,reload])
 async function add(){
  const label=name.trim()
  if(!label||pending.current)return
  if(names.some(n=>n.toLowerCase()===label.toLowerCase())){warn('Diese Maßnahme ist bereits vorhanden.');return}
  pending.current=true;lock(true);warn('')
  try{
   const {error}=await client.from('routine_names_3831').insert({farm_id:farm,name:label})
   if(error){warn(error.code==='23505'?'Diese Maßnahme ist bereits vorhanden.':'Maßnahme konnte nicht gespeichert werden.');return}
   setNames(v=>[...v,label]);type('')
  }finally{lock(false);pending.current=false}
 }
 function update(n:string,patch:Partial<Step>){set(old=>old.map(s=>s.name===n?{...s,...patch}:s))}
 const remove=(n:string)=>set(old=>old.filter(s=>s.name!==n))
 return <section className={'routine31 '+(settings?'panel':'')}>
 {settings?<><h2>Wiederkehrende Aufgaben</h2><label>Neue Maßnahme<input maxLength={36} value={name} disabled={busy} onChange={e=>type(e.target.value)} placeholder="Bezeichnung"/></label>
 <button type="button" className="primary" disabled={!name.trim()||busy||!names.length} onClick={()=>void add()}><Plus size={18}/> Maßnahme anlegen</button>
 <small>Maßnahme antippen und Vorgaben für neue Kälber speichern.</small></>:<>
 <input type="hidden" name="routines31" value={JSON.stringify(steps)}/>
 <button type="button" className="outline choose31" aria-expanded={show} onClick={()=>open(!show)}><CalendarDays size={20}/>Wiederkehrende Aufgaben{steps.length?' ('+steps.length+')':''}</button></>}
 {show&&<div className="options31">{names.map(n=>{
  const active=steps.some(s=>s.name===n)
  return <button disabled={busy} key={n} type="button" data-mark18="" className={active?'primary':'outline'} aria-pressed={active} onClick={()=>{if(!active)choose(n);else remove(n)}}>{active||settings&&defaults.some(d=>d.name===n)?<Check size={18}/>:<Plus size={18}/>}{n}</button>
 })}</div>}
 {error&&<div role="alert">{error} <button type="button" className="outline" onClick={()=>{warn('');retry(n=>n+1)}}>Neu laden</button></div>}
 {notice&&<small role="status">{notice}</small>}
 {steps.map(s=>!s.edit?<div className="head31" key={s.name}><span><b>{s.name}</b><br/>{s.dose} {s.unit} · {s.runs}× täglich · {s.days} Tage<br/>Ab {s.day.split('-').reverse().join('.')}</span><button type="button" className="outline" onClick={()=>update(s.name,{edit:true})}>Ändern</button></div>:<div className="step31" key={s.name}>
 <div className="head31"><b>{s.name}</b><button type="button" className="outline stop31" onClick={()=>remove(s.name)}>{settings?'Abbrechen':'Entfernen'}</button></div>
 <label>Menge pro Gabe<input type="number" inputMode="decimal" step="any" min="0.000001" max="100000" required value={s.dose} onChange={e=>update(s.name,{dose:e.target.value})}/></label>
 <label>Einheit<select required value={s.unit} onChange={e=>update(s.name,{unit:e.target.value})}><option value="">Wählen</option>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label>
 {settings?<label>Beginn am Lebenstag<input type="number" min="1" max="366" placeholder="Sofort" value={s.life} onChange={e=>update(s.name,{life:e.target.value})}/><small>Leer für sofort. Tag 1 ist der Geburtstag.</small></label>:<label>Beginn<input type="date" min={dateInFarmTime()} required value={s.day} onChange={e=>update(s.name,{day:e.target.value,auto:false})}/></label>}{!settings&&s.day<dateInFarmTime()&&<small role="alert">Beginn liegt zurück. Bitte Datum prüfen.</small>}
 <label>Dauer (Tage)<input type="number" inputMode="numeric" min="1" max="90" required value={s.days} onChange={e=>update(s.name,{days:e.target.value})}/></label>
 <label>Pro Tag<input type="number" inputMode="numeric" min="1" max="6" required value={s.runs} onChange={e=>update(s.name,{runs:e.target.value})}/></label>
 {settings&&<button type="button" className="primary" disabled={busy} onClick={e=>{for(const el of e.currentTarget.parentElement!.querySelectorAll<HTMLInputElement>('input,select'))if(!el.reportValidity())return;void save(s)}}>Vorgabe speichern</button>}
 </div>)}
 </section>
}

export function Running31({tasks,calf,ear}:{tasks:FarmTasks;calf:string;ear:string}){
 const [busy,lock]=useState(false),[error,warn]=useState('')
 const groups=new Map<string,FarmTask>()
 for(const r of tasks.rows)if(r.calf_id===calf&&r.source==='legacy'&&r.is_treatment&&r.category!=='completed'&&r.name.startsWith('Routine · ')&&r.group_id&&r.event_id&&r.can_end){
  const prev=groups.get(r.group_id)
  if(!prev||r.due_date<prev.due_date)groups.set(r.group_id,r)
 }
 async function stop(r:FarmTask){
  if(busy||!await ask18(ear+' · '+r.name+'\nAlle offenen Gaben dieser Maßnahme beenden? Dokumentierte Gaben bleiben erhalten.','Beenden','Maßnahme beenden'))return
  lock(true);warn('')
  try{await tasks.end(r)}catch{warn('Beenden nicht bestätigt. Bitte aktualisieren.')}finally{lock(false)}
 }
 if(!groups.size)return null
 return <section className="routine31 course29"><strong>Wiederkehrende Aufgaben</strong>
 {[...groups].map(([id,r])=><div className="head31" key={id}><span>{r.name.slice(10)}<small>Nächste Gabe · {r.due_date.split("-").reverse().join(".")}</small></span><button type="button" className="outline stop31" disabled={busy||!tasks.online} onClick={()=>void stop(r)}>Beenden</button></div>)}
 {error&&<small role="alert">{error}</small>}</section>
}
