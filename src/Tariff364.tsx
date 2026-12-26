import React,{useState} from 'react'
import {ask18} from './dialog3518'
import './tariff364.css'
type Data=Record<string,any>
const labels:Record<string,string>={existing:'Bestand',none:'Ohne Abo',trial:'Testphase',expired:'Test abgelaufen',active:'Aktives Abo',cancelled:'Gekündigt',ended:'Vertrag beendet'}
const codes:Record<string,string>={trial:'T',expired:'T',active:'A',cancelled:'G',ended:'G'}
const payments:Record<string,string>={processing:'Lastschrift läuft',paid:'Bezahlt',failed:'Lastschrift fehlgeschlagen',returned:'Rücklastschrift',overdue:'Überfällig',none:'–'}
const date=(v:string)=>v?new Date(v).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'–'
const euro=(v:number|null)=>v==null?'Noch offen':(v/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'})
const value=(v:number|null)=>v==null?'':(v/100).toFixed(2).replace('.',',')
function cents(s:string){
 const v=s.trim()
 if(!v)return null
 if(!/^\d{1,8}([.,]\d{1,2})?$/.test(v))return NaN
 const [units,dec='']=v.split(/[.,]/)
 const n=Number(units)*100+Number(dec.padEnd(2,'0'))
 return n>0&&n<=2147483647?n:NaN
}
export function Sign364({s}:{s?:Data}){
 if(!s)return null
 return <span className="sign364">{codes[s.state]&&<b aria-hidden="true" className={codes[s.state]+(s.problem?' ring':'')}>{codes[s.state]}</b>}{labels[s.state]}{s.problem&&<strong> · Zahlung offen</strong>}</span>
}
export function Facts364({s}:{s?:Data}){
 if(!s)return <p>Vertragsstatus nicht verfügbar.</p>
 return <><Sign364 s={s}/><div className="facts363">
 {Object.entries({'Tarif':'CalfManager Pro','Zahlungsweise':s.cycle==='month'?'Monatlich':s.cycle==='year'?'Jährlich':'–','Testbeginn':date(s.trialStart),'Testende':date(s.trialEnd),'Vertragsbeginn':date(s.start),'Nächste Abrechnung':date(s.renewal),'Kündigung':date(s.cancelled),'Vertragsende':date(s.end),...(s.payment?{'Zahlung':payments[s.payment],'Störung seit':date(s.problem)}:{}),'Zugang':'Keine Abo-Einschränkung',...(s.access3612?.days!=null?{'Resttage':String(s.access3612.days)}:{}),...(s.access3612?.extra?{'Sonderzugang bis':date(s.access3612.extra)}:{}),...(s.access3612?{'Vorschau · Abo-Regel':s.access3612.previewReadOnly?'Nur Lesen und Exportieren':'Keine Einschränkung'}:{})}).map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}
 </div>{s.checked&&<small>Letzter Vertragsstand · {date(s.checked)}</small>}</>
}
export function match364(s:Data|undefined,k:string){
 return !k||!s||(k==='problem'?!!s.problem:k==='cancelled'?!!s.cancelled:k===s.state)
}
export function Filters364({b}:{b:Data}){
 const t=b.d.tariff
 if(!t)return null
 return <label className="filter364">Vertragsstatus<select value={b.filter364} onChange={e=>b.select364(e.target.value)}>
 <option value="">Alle Betriebe</option>{Object.entries(labels).map(([k,l])=><option value={k} key={k}>{k==='cancelled'?'Alle Kündigungen':l}</option>)}
 {t.finance&&<option value="problem">Zahlungsprobleme</option>}</select></label>
}
export function Summary364({b,go,farms}:{b:Data,go:()=>void,farms:Data[]}){
 const t=b.d.tariff
 if(!t)return null
 const ids=farms.map((a:Data)=>a.id).filter((id:string)=>t.status[id])
 return <section className="panel tariff364"><h2>Vertragsübersicht</h2>
 <div className="tiles364">{Object.entries({'trial':'Testphase','active':'Aktive Abos','cancelled':'Kündigungen','problem':'Zahlungsprobleme'}).map(([k,label])=><button type="button" className="outline" key={k} onClick={()=>{b.select364(k);go()}}><strong>{ids.filter((id:string)=>match364(t.status[id],k)).length}</strong>{label}</button>)}</div>
 <small>Abrechnung deaktiviert · {ids.filter((id:string)=>t.status[id].state==='existing').length} Bestandsbetriebe ohne Abo. Kündigungen und Zahlungsprobleme können sich überschneiden.</small></section>
}
export function Tariff364({b}:{b:Data}){
 const t=b.d.tariff
 const [draft,set]=useState<Data|null>(null),[busy,lock]=useState(false),[note,tell]=useState('')
 if(!t)return <p role="status">Tarifverwaltung nicht verfügbar. Einrichtung und Verbindung prüfen.</p>
 if(!t.draft)return null
 const a=t.draft
 const stale=draft&&draft.version!==a.version
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  if(!draft||busy||stale)return
  const monthly=cents(draft.monthly),annual=cents(draft.annual)
  if(Number.isNaN(monthly)||Number.isNaN(annual)){tell('Bitte positive Eurobeträge mit höchstens zwei Nachkommastellen eintragen oder das Feld leer lassen.');return}
  if(draft.reason.trim().length<3){tell('Bitte eine Begründung angeben.');return}
  if(!await ask18('Monat: '+euro(monthly)+' · Jahr: '+euro(annual)+'. Dieser Entwurf bleibt intern.','Entwurf speichern','Tarif prüfen')||!form.isConnected)return
  lock(true)
  try{
   const {error}=await b.db.rpc('cm_tariff_364',{p:{op:'save',version:draft.version,monthly,annual,reason:draft.reason.trim()}})
   if(error){tell(error.message==='CM364_CONFLICT'?'Der Preisstand wurde geändert. Bitte neu laden.':'Speichern fehlgeschlagen. Berechtigung und Eingaben prüfen.');b.reload();return}
   delete form.dataset.changed18;set(null);tell('Entwurf gespeichert. Keine Veröffentlichung oder Abbuchung.');b.reload()
  }catch{tell('Speicherstatus unklar. Bitte die Verbindung prüfen und neu laden.')}finally{lock(false)}
 }
 return <details className="panel tariff364"><summary>Tarif & Preise</summary>
 <h3>CalfManager Pro · alle Funktionen</h3><p>Interner Entwurf in Euro. Die Abrechnung ist deaktiviert. Leere Felder lassen den Preis offen.</p>
 <div className="tiles364"><div>Pro Monat<strong>{euro(a.monthly)}</strong></div><div>Pro Jahr<strong>{euro(a.annual)}</strong></div>
 {a.annual&&a.monthly?<div>Differenz zu zwölf Monaten<strong>{euro(12*a.monthly-a.annual)}</strong></div>:null}</div>
 {a.changed&&<small>Zuletzt geändert · {date(a.changed)}</small>}
 {note&&<p role="status">{note}</p>}
 {t.edit&&!draft&&<button className="outline" onClick={()=>{tell('');set({monthly:value(a.monthly),annual:value(a.annual),version:a.version,reason:''})}}>Preise bearbeiten</button>}
 {t.edit&&draft&&<form data-draft18="" onSubmit={save} aria-busy={busy}>
 <div className="tiles364">{['monthly','annual'].map(k=><label key={k}>{k==='monthly'?'Monatspreis in Euro':'Jahrespreis in Euro'}<input inputMode="decimal" placeholder="Noch offen" value={draft[k]} disabled={busy} onChange={e=>set({...draft,[k]:e.target.value})}/></label>)}</div>
 <label>Änderungsgrund<input required minLength={3} maxLength={500} value={draft.reason} disabled={busy} onChange={e=>set({...draft,reason:e.target.value})}/></label>
 {stale&&<p role="alert">Ein neuerer Entwurf liegt vor. Bitte abbrechen und neu bearbeiten.</p>}
 <div className="save22" role="status"/><button className="primary" disabled={busy||!!stale}>Entwurf prüfen</button>
 <button type="button" className="outline" disabled={busy} onClick={()=>{set(null);tell('')}}>Abbrechen</button></form>}
 </details>
}
