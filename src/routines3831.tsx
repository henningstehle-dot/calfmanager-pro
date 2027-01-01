import {useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {Plus,Check,CalendarDays} from 'lucide-react'
import {dateInFarmTime,type FarmTask} from './task-model'
import type {FarmTasks} from './use-farm-tasks'
import {ask18} from './dialog3518'
import './routines3831.css'

type Props={client:SupabaseClient;farm:string;settings?:boolean}
type Step={name:string;dose:string;unit:string;day:string;days:string;runs:string}
export function Routines31({client,farm,settings}:Props){
 const [show,open]=useState(!!settings),[names,setNames]=useState<string[]>([]),[steps,set]=useState<Step[]>([])
 const [error,warn]=useState(''),[name,type]=useState(''),[busy,lock]=useState(false),[reload,retry]=useState(0)
 const pending=useRef(false)
 useEffect(()=>{
  if(!show)return
  let live=true
  void client.from('routine_names_3831').select('name').eq('farm_id',farm).order('name').then(({data,error})=>{
   if(!live)return
   if(error){warn('Maßnahmen konnten nicht geladen werden. Verbindung und Migration 3.8.31 prüfen.');return}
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
 <small>Menge und Laufzeit legst du beim Anlegen des Kalbes fest.</small></>:<>
 <input type="hidden" name="routines31" value={JSON.stringify(steps)}/>
 <button type="button" className="outline choose31" aria-expanded={show} onClick={()=>open(!show)}><CalendarDays size={20}/>Wiederkehrende Aufgaben{steps.length?' ('+steps.length+')':''}</button></>}
 {show&&<div className="options31">{names.map(n=>{
  const active=steps.some(s=>s.name===n)
  return settings?<strong key={n}>{n}</strong>:<button key={n} type="button" data-mark18="" className={active?'primary':'outline'} aria-pressed={active} onClick={()=>{if(!active)set(old=>[...old,{name:n,dose:'',unit:'',day:dateInFarmTime(),days:'',runs:'1'}]);else remove(n)}}>{active?<Check size={18}/>:<Plus size={18}/>}{n}</button>
 })}</div>}
 {error&&<div role="alert">{error} <button type="button" className="outline" onClick={()=>{warn('');retry(n=>n+1)}}>Neu laden</button></div>}
 {steps.map(s=><div className="step31" key={s.name}>
 <div className="head31"><b>{s.name}</b><button type="button" className="outline stop31" onClick={()=>remove(s.name)}>Entfernen</button></div>
 <label>Menge pro Gabe<input type="number" inputMode="decimal" step="any" min="0.000001" max="100000" required value={s.dose} onChange={e=>update(s.name,{dose:e.target.value})}/></label>
 <label>Einheit<select required value={s.unit} onChange={e=>update(s.name,{unit:e.target.value})}><option value="">Wählen</option>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label>
 <label>Beginn<input type="date" min={dateInFarmTime()} required value={s.day} onChange={e=>update(s.name,{day:e.target.value})}/></label>
 <label>Dauer (Tage)<input type="number" inputMode="numeric" min="1" max="90" required value={s.days} onChange={e=>update(s.name,{days:e.target.value})}/></label>
 <label>Pro Tag<input type="number" inputMode="numeric" min="1" max="6" required value={s.runs} onChange={e=>update(s.name,{runs:e.target.value})}/></label>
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
