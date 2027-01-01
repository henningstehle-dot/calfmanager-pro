import {useEffect,useState,useRef,type FormEvent} from 'react'
import {Plus,ChevronRight,ArrowLeft,Trash2} from 'lucide-react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {ask18,leave18,saved18} from './dialog3518'
import './health3821.css'

type Step={dose?:string|number;unit?:string;kind:'dose'|'task'|'treatment'|'check';name:string;template:string;days:number|string;runs:number|string;offset:number|string;note:string}
export type Plan={code:string;custom:boolean;label:string;revision:number;steps:Step[]}
type Template={id:string;name:string;days:number;times_per_day:number}
const blank=():Step=>({kind:'dose',name:'',days:1,runs:1,offset:0,note:'',template:''})
const kinds={dose:'Behandlung',task:'Aufgabe',check:'Nachkontrolle',treatment:'Vorhandene Behandlungsvorlage'}
export function HealthPlans({client,farm,owner,online}:{client:SupabaseClient;farm:string;owner:boolean;online:boolean}){
 const [rows,setRows]=useState<Plan[]>([]),[templates,setTemplates]=useState<Template[]>([])
 const [edit,setEdit]=useState<Plan>(),[search,filter]=useState('')
 const [error,fail]=useState(''),[notice,tell]=useState(''),[loading,load]=useState(true),[busy,lock]=useState(false),[retry,reload]=useState(0)
 const saving=useRef(false)
 useEffect(()=>{
  let live=true
  if(!online){load(false);return}
  load(true);fail('')
  void Promise.all([client.rpc('health_catalog_get_3821',{p_farm_id:farm}),
   client.from('farm_treatment_templates_320').select('id,name,days,times_per_day').eq('farm_id',farm).eq('archived_359',false).order('name')])
   .then(([a,b])=>{
    if(!live)return
    if(a.error||b.error||!Array.isArray(a.data))throw Error()
    setRows(a.data);setTemplates(b.data??[])
   }).catch(()=>{if(live)fail('Katalog konnte nicht geladen werden. Verbindung und Migration 3.8.28 prüfen.')})
   .finally(()=>{if(live)load(false)})
  return ()=>{live=false}
 },[client,farm,online,retry])
 function open(plan?:Plan){
  fail('');tell('');setEdit(plan);window.scrollTo(0,0)
 }
 function change(i:number,patch:Partial<Step>){
  if(edit)setEdit({...edit,steps:edit.steps.map((s,n)=>n===i?{...s,...patch}:s)})
 }
 const missing=(s:Step)=>s.kind==='treatment'&&!templates.some(t=>t.id===s.template)
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(!edit||!owner||saving.current||!online||loading)return
  if(!edit.label.trim()||edit.steps.some(s=>s.kind==='treatment'?missing(s):!s.name.trim())){fail('Bitte alle Bezeichnungen und Vorlagen prüfen.');return}
  const meds=edit.steps.filter(s=>s.kind==='dose'||s.kind==='treatment').map(s=>(s.kind==='dose'?s.name:templates.find(t=>t.id===s.template)?.name||'').trim().toLowerCase())
  if(new Set(meds).size!==meds.length){fail('Medikament doppelt ausgewählt. Bitte Plan prüfen.');return}
  const steps=edit.steps.map(s=>({...s,days:Number(s.days),runs:Number(s.runs),offset:Number(s.offset)}))
  if(edit.revision&&steps.length===0&&rows.find(r=>r.code===edit.code)?.steps.length&&!await ask18('Alle Maßnahmen aus diesem Plan entfernen? Der Katalogeintrag bleibt erhalten.'))return
  saving.current=true;lock(true);fail('')
  try{
   const {data,error}=await client.rpc('health_plan_save_3821',{p_farm_id:farm,p_code:edit.code||null,p_label:edit.label.trim(),p_revision:edit.revision,p_steps:steps})
   if(error||!data?.code){
    const msg=error?.message??''
    fail(/bereits vorhanden|inzwischen geändert|nicht verfügbar/.test(msg)?msg:'Speichern nicht bestätigt. Bitte den Katalog erneut prüfen.')
    return
   }
   const result:Plan={...edit,...data}
   saved18('.plans3821 form')
   setRows(old=>edit.code?old.map(r=>r.code===edit.code?result:r):[...old,result])
   open();filter('');tell(result.label+' gespeichert.')
  }catch{fail('Speichern nicht bestätigt. Bitte die Verbindung prüfen.')}
  finally{lock(false);saving.current=false}
 }
 const shown=rows.filter(r=>r.label.toLocaleLowerCase('de').includes(search.trim().toLocaleLowerCase('de')))
 return <section className="plans3821 panel">
 {notice&&<p role="status">{notice}</p>}
 {!online&&<p role="status">Offline · Zum Laden und Speichern bitte verbinden.</p>}
 {loading&&<p role="status">Katalog wird geladen …</p>}
 {error&&<p ref={e=>e?.scrollIntoView({block:"nearest"})} role="alert">{error}</p>}
 {error&&online&&!loading&&<button type="button" className="outline" onClick={()=>void leave18(()=>{open();reload(n=>n+1)},".plans3821 form")}>Erneut laden</button>}
 {!edit?<><div className="line3821"><h2>Behandlungspläne</h2>
 {owner&&<button type="button" className="primary" disabled={!rows.length||loading||!online} onClick={()=>open({code:'',label:'',revision:0,custom:true,steps:[]})}><Plus size={19}/> Eigener Eintrag</button>}</div>
 <p>Maßnahmenpläne für diesen Betrieb. Beim Speichern entstehen noch keine Aufgaben.</p>
 <input type="search" aria-label="Katalog durchsuchen" placeholder="Katalog durchsuchen" value={search} onChange={e=>filter(e.target.value)}/>
 {shown.map(r=><button type="button" className="entry3821" key={r.code} onClick={()=>open(r)}>
 <span>{r.label}<small>{r.custom?'Eigener Eintrag · ':''}{r.steps.some(missing)?'Vorlage prüfen':r.steps.length===0?'Ohne Plan':r.steps.length===1?'1 Maßnahme':r.steps.length+' Maßnahmen'}</small></span><ChevronRight size={20}/></button>)}
 {!!rows.length&&!shown.length&&<p>Keine passenden Einträge.</p>}
 </>:
 <><button type="button" className="outline" disabled={busy} onClick={()=>void leave18(()=>open(),'.plans3821 form')}><ArrowLeft size={17}/> Zum Katalog</button>
 <h2>{edit.code?edit.label:'Eigener Eintrag'}</h2>
 {!owner&&<p>Die Betriebsleitung verwaltet diesen Plan.</p>}
 <form data-draft18="" onSubmit={save} aria-busy={busy}>
 <div className="save22" role="status">{busy?"Speichert …":""}</div><fieldset disabled={busy||!owner}>
 {edit.custom&&<label>Bezeichnung<input required maxLength={80} value={edit.label} onChange={e=>setEdit({...edit,label:e.target.value})}/></label>}
 {edit.steps.length===0&&<p>Noch keine Maßnahmen hinterlegt.</p>}
 {edit.steps.map((s,i)=><div className="step3821" key={i}>
 <div className="line3821"><strong>Maßnahme {i+1}</strong>
 {owner&&<button type="button" data-mark18="" className="outline" aria-label={'Maßnahme '+(i+1)+' entfernen'} onClick={()=>setEdit({...edit,steps:edit.steps.filter((_,n)=>n!==i)})}><Trash2 size={18}/></button>}</div>
 <label>Art<select aria-label="Art" value={s.kind} onChange={e=>change(i,{kind:e.target.value as Step['kind'],template:''})}>
 {Object.entries(kinds).filter(([v])=>v!=="treatment"||templates.length||s.kind==="treatment").map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
 {s.kind==='treatment'?<>
 <label>Behandlungsvorlage<select required value={missing(s)?'':s.template} onChange={e=>{const t=templates.find(x=>x.id===e.target.value);if(t)change(i,{template:t.id,days:t.days,runs:t.times_per_day})}}>
 <option value="" disabled>Vorlage auswählen</option>{templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
 {s.template&&missing(s)&&<p role="alert">Vorlage nicht mehr verfügbar. Bitte neu zuordnen.</p>}
 {!templates.length&&<p>Bitte als Art „Behandlung“ wählen und die Angaben eintragen.</p>}
 <small>Die Auswahl übernimmt Dauer und Häufigkeit. Änderungen hier gelten nur für diesen Plan.</small></>:
 s.kind==='dose'?<>
 <label>Medikament<input required maxLength={48} value={s.name} onChange={e=>change(i,{name:e.target.value})}/></label>
 <div className="nums3821"><label>Menge pro Gabe<input required type="number" step="any" min="0.000001" max="100000" inputMode="decimal" value={s.dose??''} onChange={e=>change(i,{dose:e.target.value})}/></label>
 <label>Einheit<select required value={s.unit??''} onChange={e=>change(i,{unit:e.target.value})}><option value="">Wählen</option>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label></div></>:
 <label>Maßnahmenbezeichnung<input required maxLength={120} value={s.name} onChange={e=>change(i,{name:e.target.value})}/></label>}
 <div className="nums3821">{([['offset','Beginn nach (Tagen)',0,365],['days','Dauer (Tage)',1,90],['runs','Pro Tag',1,6]] as const).map(([key,l,min,max])=><label key={key}>{l}<input required type="number" inputMode="numeric" min={min} max={max} value={s[key]} onChange={e=>change(i,{[key]:e.target.value.replace(/^0+(?=[0-9])/,'')})}/></label>)}</div>
 <small>0 Tage bedeutet Beginn am Erfassungstag.</small>
 <label>Hinweise (optional)<textarea rows={2} maxLength={1000} value={s.note} onChange={e=>change(i,{note:e.target.value})}/></label>
 </div>)}
 {owner&&<button className="outline med33" type="button" data-mark18="" onClick={()=>{setEdit({...edit,steps:[...edit.steps,blank()]});requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('.step3821:nth-last-of-type(2) input')?.focus())}}><Plus size={18}/>{edit.steps.some(s=>s.kind==='dose'||s.kind==='treatment')?'Weiteres Medikament hinzufügen':'Medikament hinzufügen'}</button>}
 {owner&&<div className="line3821"><button className="outline" type="button" data-mark18="" onClick={()=>setEdit({...edit,steps:[...edit.steps,blank()]})}><Plus size={18}/> Maßnahme hinzufügen</button>
 <button className="primary" type="submit" disabled={!online||loading||busy}>{busy?'Speichert …':'Speichern'}</button></div>}
 </fieldset></form></>}
 </section>
}