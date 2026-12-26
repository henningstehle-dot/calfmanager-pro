import {Contract3613} from './Contract3613'
import {Trial3612} from './Trial3612'
import {Facts364} from './Tariff364'
import React,{useEffect,useRef,useState} from 'react'
import {FileText,CheckCircle2} from 'lucide-react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {ask18} from './dialog3518'
import './portal363.css'
type Farm={id:string,name:string,street_address:string|null,postal_code:string|null,city:string|null}
type Profile={recipient:string,street:string,postal:string,city:string,email:string,preference:string,version?:string,updated?:string}
type Status={existing:boolean,days:number,complete?:boolean,updated?:string}
type View=Status&{profile:Profile|null}
const blank:Profile={recipient:'',street:'',postal:'',city:'',email:'',preference:'none'}
const when=(v:string)=>new Date(v).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})
const cycle:Record<string,string>={none:'Noch offen',month:'Monatlich',year:'Jährlich'}
const fields=['recipient','street','postal','city','email'] as const
const labels={recipient:'Rechnungsempfänger / Firma',street:'Straße und Hausnummer',postal:'Postleitzahl',city:'Ort',email:'E-Mail für Rechnungen'}
export function AdminStatus363({s,status}:{s?:Status,status?:Record<string,any>}){
 return s?<section className="portal363"><h3>Vertragsübersicht</h3><div className="facts363">
 <div><small>Betrieb</small>{(s.existing||status?.state==='existing')?'Bestandsbetrieb':'Neu seit Einführung'}</div>
 <div><small>Rechnungsangaben</small>{s.complete?'Hinterlegt':'Noch offen'}</div>
 </div><Facts364 s={status}/>{s.updated&&<p className="subtle">Angaben vom {when(s.updated)}</p>}</section>:null
}
export function Portal363({client,farm,online}:{client:SupabaseClient,farm:Farm,online:boolean}){
 const [view,setView]=useState<View|null>(null),[draft,setDraft]=useState<Profile>(blank)
 const [edit,show]=useState(false),[confirmed,confirm]=useState(false),[busy,lock]=useState(false)
 const [message,tell]=useState(''),[conflict,warn]=useState(false)
 const guard=useRef(false),alive=useRef(true)
 const generation=useRef(0)
 const deny=React.useCallback(()=>{
  generation.current++
  setView(null);setDraft(blank);show(false);confirm(false);warn(false);tell('Nur Betriebsinhaber haben Zugriff.')
 },[])
 const form=useRef<HTMLFormElement>(null)
 async function run(op:'save'|'clear'|'read'){
  if(guard.current||!online||!alive.current)return
  const stamp=generation.current
  guard.current=true;lock(true);tell('')
  try{
   const p={op,farm:farm.id,version:view?.profile?.version,...(op==='save'?{...draft,confirmed:confirmed?'yes':'no'}:{})}
   const {data,error}=await client.rpc('cm_portal_363',{p})
   if(!alive.current||stamp!==generation.current)return
   if(error||!data){
    const code=error?.message
    if(code==='CM363_CONFLICT'){warn(true);tell('Die Angaben wurden zwischenzeitlich geändert. Lade den neuen Stand, bevor du weiterarbeitest.')}
    else if(code==='CM363_INVALID')tell('Bitte prüfe die Rechnungsangaben und die fünfstellige Postleitzahl.')
    else if(error?.code==='42501')deny()
    else tell(error?.code==='PGRST202'?'Das Kundenportal ist noch nicht eingerichtet.':'Abruf oder Speicherung fehlgeschlagen. Bitte Verbindung prüfen.')
    return
   }
   if(form.current)delete form.current.dataset.changed18
   setView(data);setDraft(data.profile||blank);show(false);confirm(false);warn(false)
   tell(op==='save'?'Angaben gespeichert. Es wurde kein Abo abgeschlossen.':op==='clear'?'Rechnungsangaben entfernt.':'')
  }catch{if(alive.current)tell('Verbindung fehlgeschlagen. Bitte erneut versuchen.')}
  finally{guard.current=false;if(alive.current)lock(false)}
 }
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 useEffect(()=>{if(online&&!view)void run('read')},[online])
 const a=view?.profile
 function change(p:Partial<Profile>){setDraft({...draft,...p});confirm(false);tell('')}
 async function discard(reload=false){
  if(form.current?.dataset.changed18&&!await ask18('Ungespeicherte Eingaben verwerfen?','Verwerfen'))return
  if(!alive.current)return
  if(reload){void run('read');return}
  show(false);warn(false);confirm(false);tell('');setDraft(a||blank)
 }
 return <section className="panel portal363" aria-label="Kundenportal">
 <div className="phead363"><FileText size={23}/><h2>Vertrag & Rechnungen</h2></div>
 <p>{farm.name} · Nur für Betriebsinhaber</p>
 {!online&&<p role="status">Offline · Für aktuelle Angaben und Änderungen bitte wieder verbinden.</p>}
 {message&&<p role="status" className="msg363">{message}</p>}
 {!view&&online&&(busy?<p>Angaben werden geladen …</p>:<button className="outline" onClick={()=>run('read')}>Erneut versuchen</button>)}
 {view&&<>
 <div className="facts363"><div><small>Tarif</small>CalfManager Pro · alle Funktionen</div>
 <div><small>Zahlungswunsch</small>{cycle[a?.preference||'none']}</div><Trial3612 compact key={farm.id} id={farm.id} client={client} online={online}/></div>
 <Contract3613 onDenied={deny} key={farm.id} client={client} online={online} id={farm.id}/>
 <h3>Rechnungsangaben · Deutschland</h3>
 {!edit?<>{a?<><address>{a.recipient}<br/>{a.street}<br/>{a.postal} {a.city}<br/>{a.email}</address><p className="subtle">Stand {when(a.updated!)}</p></>:<p>Noch keine Rechnungsadresse hinterlegt.</p>}
 <div className="actions363"><button className="primary" disabled={!online||busy} onClick={()=>{show(true);tell('')}}>{a?'Angaben bearbeiten':'Angaben hinterlegen'}</button>
 {a&&<button className="outline" disabled={!online||busy} onClick={async()=>{if(await ask18('Rechnungsadresse, E-Mail und Zahlungswunsch für diesen Betrieb entfernen? Die Betriebsdaten bleiben erhalten.','Entfernen'))void run('clear')}}>Angaben entfernen</button>}</div></>:
 <form ref={form} data-draft18="" aria-busy={busy} onSubmit={e=>{e.preventDefault();if(confirmed&&!conflict)void run('save')}}>
 <fieldset disabled={busy||!online||conflict}>
 <button type="button" className="outline" data-mark18="" onClick={()=>change({recipient:farm.name,street:farm.street_address||'',postal:farm.postal_code||'',city:farm.city||''})}>Betriebsadresse übernehmen</button>
 <div className="fields363">{fields.map(k=><label key={k}>{labels[k]}<input required type={k==='email'?'email':'text'} autoComplete="off" maxLength={({recipient:150,street:160,city:100,email:254,postal:5})[k]} pattern={k==='postal'?'[0-9]{5}':'.*\\S.*'} inputMode={k==='postal'?'numeric':undefined} value={draft[k]} onChange={e=>change({[k]:e.target.value})}/></label>)}</div>
 <h3>Unverbindlicher Zahlungswunsch</h3>
 <div className="cycle363">{Object.entries(cycle).map(([v,label])=><button type="button" key={v} data-mark18="" aria-pressed={draft.preference===v} className={draft.preference===v?'primary':'outline'} onClick={()=>change({preference:v})}>{label}</button>)}</div>
 <p>Die Angaben gelten nur für diesen Betrieb. Du erteilst kein SEPA-Mandat und schließt kein Abo ab.</p>
 <label className="confirm363"><input type="checkbox" required checked={confirmed} onChange={e=>confirm(e.target.checked)}/>Ich habe die Angaben geprüft.</label>
 </fieldset><div className="save22" role="status"/><div className="actions363">
 {conflict?<button type="button" className="outline" onClick={()=>discard(true)}>Aktuellen Stand laden</button>:<button className="primary" disabled={!online||busy||!confirmed}><CheckCircle2 size={17}/> {busy?'Wird gespeichert …':'Angaben speichern'}</button>}
 <button type="button" className="outline" disabled={busy} onClick={()=>discard()}>Abbrechen</button></div>
 </form>}
 <h3>Rechnungen und E-Rechnungen</h3><p className="subtle">Der Rechnungsabruf ist noch nicht angebunden.</p></>}
 </section>
}
