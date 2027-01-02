import {useEffect,useRef,useState,type ReactNode} from 'react'
import {Pin,Plus,Stethoscope,ChevronDown} from 'lucide-react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {addTaskDays,dateInFarmTime} from './task-model'
import './extra3834.css'

type Props={client:SupabaseClient;farm:string}
function Sheet({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 return <dialog className="book24 sheet34" ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}}>
 <header><strong>{title}</strong><button type="button" className="outline" aria-label="Schließen" onClick={e=>{e.stopPropagation();close()}}>×</button></header>{children}</dialog>
}
type Note={id:string;title:string;body:string;author:string;created_at:string;pinned:boolean}
export function Notes34({client,farm,close}:{close:()=>void}&Props){
 const [rows,set]=useState<Note[]>([]),[edit,setEdit]=useState<Partial<Note>>(),[error,warn]=useState(''),[busy,lock]=useState(false),[version,reload]=useState(0)
 const dirty=useRef(false)
 useEffect(()=>{
  let live=true
  void client.from('team_notes_3834').select('*').eq('farm_id',farm).order('pinned',{ascending:false}).order('created_at',{ascending:false}).then(({data,error})=>{if(live){if(error)warn('Notizen konnten nicht geladen werden.');else set(data||[])}})
  return ()=>{live=false}
 },[client,farm,version])
 function back(){if(!edit){close();return}if(busy||dirty.current&&!window.confirm('Änderungen verwerfen?'))return;dirty.current=false;setEdit(undefined)}
 async function save(id?:string,patch?:Partial<Note>){
  if(busy)return
  lock(true);warn('')
  try{
   const t=client.from('team_notes_3834')
   const q=id?(patch?t.update(patch):t.delete()).eq('farm_id',farm).eq('id',id):t.insert({...patch,farm_id:farm})
   const {error}=await q.select('id').single()
   if(error){warn('Änderung nicht bestätigt. Bitte Verbindung prüfen.');return}
   dirty.current=false;setEdit(undefined);reload(n=>n+1)
  }finally{lock(false)}
 }
 return <Sheet title={edit?edit.id?'Notiz bearbeiten':'Neue Notiz':'Notizen'} close={back}>
 {edit?<form onChange={()=>dirty.current=true} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),body=String(f.get('body')).trim();if(!body)return warn('Bitte Notiz eintragen.');void save(edit.id,{body,title:String(f.get('title')).trim(),pinned:f.has('pinned')})}}>
 <label>Überschrift (optional)<input name="title" defaultValue={edit.title} maxLength={100}/></label>
 <label>Notiz<textarea required rows={5} name="body" maxLength={4000} defaultValue={edit.body}/></label>
 <label className="row34"><input type="checkbox" name="pinned" defaultChecked={edit.pinned}/>Oben anheften</label>
 <button className="primary" disabled={busy}>Speichern</button></form>:<>
 <button className="primary" disabled={busy} onClick={()=>setEdit({})}><Plus/>Neue Notiz</button>
 {rows.map(r=><article key={r.id}><strong>{r.pinned&&<Pin size={16}/>}{r.title}</strong><p>{r.body}</p><small>{r.author} · {new Date(r.created_at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Berlin'})}</small>
 <div className="tools34"><button className="outline" disabled={busy} onClick={()=>setEdit(r)}>Bearbeiten</button><button className="outline" disabled={busy} onClick={()=>{if(window.confirm('Notiz für alle im Betrieb löschen?'))void save(r.id)}}>Löschen</button></div></article>)}
 {!rows.length&&!error&&<p>Noch keine Notizen im Betrieb.</p>}</>}
 {error&&<p role="alert">{error}</p>}</Sheet>
}
type Visit={id:string;day:string;diagnosis:string;meds:{name:string;dose:number;unit:string;start?:string;days?:number;runs?:number}[];review_on?:string|null}
export function Vet34({onReview,client,farm,calf,birth,active,online,history=false}:Props&{calf:string;birth:string;active:boolean;online:boolean;history?:boolean;onReview?:()=>void}){
 const [review,plan]=useState(false)
 const [rows,set]=useState<Visit[]>([]),[show,open]=useState(false),[ids,fields]=useState([0]),[busy,lock]=useState(false),[error,warn]=useState('')
 const dirty=useRef(false)
 useEffect(()=>{
  if(!online)return
  let live=true
  void client.from('vet_visits_3834').select('*').eq('farm_id',farm).eq('calf_id',calf).order('day',{ascending:false}).order('created_at',{ascending:false}).then(({data,error})=>{if(live){warn(error?'Tierarztbehandlungen nicht geladen.':'');if(data)set(data)}})
  return ()=>{live=false}
 },[farm,calf,client,online,show])
 function back(){if(!busy&&(!dirty.current||window.confirm('Eingaben verwerfen?')))open(false)}
 return <section className="vet34">
 {!history&&active&&<button type="button" className="primary" disabled={!online} onClick={()=>{dirty.current=false;fields([0]);plan(false);warn('');open(true)}}><Stethoscope/>Tierarztbehandlung<Plus/></button>}
 {!show&&error&&<small role="alert">{error}</small>}
 {!!rows.length&&<details open={history}><summary>Tierarztbehandlungen ({rows.length})</summary>{rows.map(v=><article key={v.id}><strong>{v.day.split('-').reverse().join('.')} · {v.diagnosis||'Tierarztbehandlung'}</strong>{v.meds.map((m,i)=><div key={i}>{m.name} · {m.dose.toLocaleString('de-DE',{maximumSignificantDigits:15})} {m.unit}{m.start&&m.days&&m.runs&&<div><small>Ab {m.start.split('-').reverse().join('.')} · {m.days} {m.days===1?'Tag':'Tage'} · {m.runs}× täglich</small></div>}</div>)}{v.review_on&&<small>Nachkontrolle geplant für {v.review_on.split('-').reverse().join('.')}</small>}</article>)}</details>}
 {show&&<Sheet title="Tierarztbehandlung" close={back}><form onChange={()=>dirty.current=true} onSubmit={async e=>{
 e.preventDefault();e.stopPropagation();if(busy)return
 const f=new FormData(e.currentTarget),meds=ids.map(i=>({name:String(f.get('med'+i)).trim(),dose:Number(f.get('dose'+i)),unit:String(f.get('unit'+i)),start:String(f.get('start'+i)),days:Number(f.get('days'+i)),runs:Number(f.get('runs'+i))}))
 if(meds.some(m=>!m.name||!(m.dose>0)))return warn('Bitte Medikament und Menge prüfen.')
 lock(true)
 try{
 const {error}=await client.from('vet_visits_3834').insert({farm_id:farm,calf_id:calf,day:f.get('day'),review_on:review?f.get("review"):null,diagnosis:String(f.get('diagnosis')).trim(),meds})
 if(error)return warn('Speichern nicht bestätigt. Bitte Eingaben und Verbindung prüfen.')
 warn('');open(false);if(review)onReview?.()
 }finally{lock(false)}
 }}>
 <label>Datum<input type="date" name="day" required min={birth} max={dateInFarmTime()} defaultValue={dateInFarmTime()}/></label>
 <label>Diagnose (optional)<input name="diagnosis" maxLength={300}/></label>
 {ids.map(i=><article key={i}><label>Medikament<input required name={'med'+i} maxLength={100}/></label>
 <div className="pair24"><label>Menge je Gabe<input type="number" step="any" min="0.000001" inputMode="decimal" required name={'dose'+i}/></label><label>Einheit<select name={'unit'+i} required defaultValue=""><option value="">Wählen</option>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label></div>
 <label>Beginn<input type="date" name={'start'+i} min={birth} required defaultValue={dateInFarmTime()}/></label>
 <div className="pair24"><label>Dauer in Tagen<input type="number" inputMode="numeric" name={'days'+i} required min="1" max="90" step="1" defaultValue="1"/></label>
 <label>Gaben pro Tag<input type="number" inputMode="numeric" name={'runs'+i} required min="1" max="6" step="1" defaultValue="1"/></label></div>
 {ids.length>1&&<button type="button" className="outline" onClick={()=>fields(ids.filter(n=>n!==i))}>Entfernen</button>}</article>)}
 <button type="button" className="outline" onClick={()=>fields([...ids,Math.max(...ids)+1])}><Plus/>Weiteres Medikament hinzufügen</button>
 <label className="row34"><input type="checkbox" checked={review} onChange={e=>plan(e.target.checked)}/>Nachkontrolle planen</label>
 {review&&<label>Kontrolltermin<input type="date" name="review" required min={dateInFarmTime()} defaultValue={addTaskDays(dateInFarmTime(),1)}/></label>}
 <small>Die Gaben werden im Profil dokumentiert. Sie erzeugen keine täglichen Aufgaben.</small>
 {error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>Behandlung speichern</button></form></Sheet>}
 </section>
}
type Animal={id:string;ear_tag:string;box_id?:string|null}
export function Picker34({animals,boxes,ids,pick}:{animals:Animal[];boxes:{id:string;name:string}[];ids:string[];pick:(ids:string[])=>void}){
 const [query,search]=useState('')
 const groups=new Map<string,Animal[]>()
 const names=new Map(boxes.map(b=>[b.id,b.name]))
 for(const a of animals){const k=a.box_id||'';groups.set(k,[...(groups.get(k)||[]),a])}
 const q=query.toLowerCase().trim()
 const visible=animals.filter(a=>[a.ear_tag,names.get(a.box_id||'')||'Ohne Box'].some(t=>t.toLowerCase().includes(q)))
 function check(list:Animal[],label:string){
  const all=list.length>0&&list.every(a=>ids.includes(a.id))
  return <input type="checkbox" aria-label={label} disabled={!list.length} checked={all} ref={el=>{if(el)el.indeterminate=!all&&list.some(a=>ids.includes(a.id))}} onChange={()=>pick(all?ids.filter(id=>!list.some(a=>a.id===id)):[...new Set([...ids,...list.map(a=>a.id)])])}/>
 }
 return <div className="picker34"><strong>{ids.length} von {animals.length} Kälbern ausgewählt</strong>
 <input type="search" aria-label="Ohrmarke oder Box suchen" placeholder="Ohrmarke oder Box suchen" value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}/>
 <div className="animals27"><label className="row34">{check(visible,'Alle auswählen')}{q?'Alle Treffer auswählen':'Alle auswählen'}</label>
 {[...groups].map(([key,list])=>{
 const hit=list.filter(a=>visible.includes(a)),name=names.get(key)||'Ohne Box'
 if(!hit.length)return null
 const lines=hit.map(a=><label key={a.id} className="row34">{check([a],a.ear_tag)}{list.length===1&&<span>{name}</span>}<b>{a.ear_tag}</b></label>)
 return list.length===1?lines:<div key={key} className="group34">{check(hit,name)}<details open={!!q}><summary>{name} · {hit.length}<ChevronDown size={16}/></summary>{lines}</details></div>
 })}
 {!visible.length&&<small>Keine Treffer</small>}</div>
 {ids.length>100&&<small>Maximal 100 Kälber je Auftrag.</small>}</div>
}
