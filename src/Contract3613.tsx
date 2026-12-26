import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
type Contract={state:'none'|'active'|'ending'|'ended'|'cancelled',cycle:'month'|'year',start:string,renewal?:string,end?:string,cancelled?:string,checked:string,problem?:string,payment:string,estimate?:string}
const labels={none:'Kein Abo abgeschlossen',active:'Aktives Abo',ending:'Vertrag läuft aus',ended:'Vertrag beendet',cancelled:'Gekündigt'}
const payments:Record<string,string>={paid:'Bezahlt',processing:'Lastschrift läuft',failed:'Lastschrift fehlgeschlagen',returned:'Rücklastschrift',overdue:'Überfällig'}
const date=(v?:string)=>v?new Date(v).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}):'Noch offen'
export function Contract3613({client,id,online,onDenied}:{onDenied:()=>void,client:SupabaseClient,id:string,online:boolean}){
 const [data,set]=useState<Contract|null>(),[retry,refresh]=useState(0)
 useEffect(()=>{
  let alive=true,seq=0
  set(undefined)
  if(!online)return
  async function load(){
   const n=++seq
   try{
    const {data,error}=await client.rpc('cm_contract_3613',{f:id})
    if(alive&&n===seq&&error?.code==='42501'){onDenied();return}
    if(alive&&n===seq)set(error||!data?.state?null:data)
   }catch{if(alive&&n===seq)set(null)}
  }
  const visible=()=>{if(!document.hidden)void load()}
  void load()
  document.addEventListener('visibilitychange',visible)
  const timer=setInterval(visible,120000)
  return ()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible)}
 },[client,id,online,retry,onDenied])
 if(!online)return null
 if(data===undefined)return <p>Vertrag wird geladen …</p>
 if(!data)return <p role="status">Vertragsstatus nicht verfügbar. <button className="outline" onClick={()=>refresh(x=>x+1)}>Erneut prüfen</button></p>
 if(data.state==='none')return <p><strong>{labels.none}</strong> · Keine Kündigung erforderlich. Aus der Testphase entsteht kein automatisches Abo.</p>
 const year=data.cycle==='year'
 return <section aria-label="Mein Vertrag">
 <h3>{labels[data.state]} · {year?'Jahresabo':'Monatsabo'}</h3>
 <div className="facts363">
 <div><small>Vertragsbeginn</small>{date(data.start)}</div>
 <div><small>Zahlungsweise</small>{year?'Jährlich':'Monatlich'}</div>
 {data.state==='active'&&<div><small>Nächste Abrechnung</small>{date(data.renewal)}</div>}
 <div><small>Zahlungsstatus</small>{payments[data.payment]||'Keine Angabe'}</div>
 {data.cancelled&&<div><small>Kündigung eingegangen</small>{date(data.cancelled)}</div>}
 {data.end&&<div><small>Vertragsende</small>{date(data.end)}</div>}
 </div>
 {data.problem&&<p role="status">Offene Zahlungsstörung seit {date(data.problem)}. Der Ausgleich ist noch nicht bestätigt.</p>}
 <p className="subtle">Datenstand · {date(data.checked)} · Ortszeit</p>
 {data.state==='active'&&<details><summary>Kündigung prüfen</summary>
 <p>Eine Kündigung wird zum Ende {year?'des bezahlten Abojahres':'des monatlichen Abrechnungszeitraums'} wirksam.</p>
 <p>{data.estimate?'Voraussichtliches Ende laut nächstem Abrechnungstermin · '+date(data.estimate):'Ein aktueller Abrechnungstermin fehlt. Das Ende lässt sich noch nicht bestimmen.'}</p>
 <p>Unverbindliche Vorschau. Die Online-Kündigung ist noch nicht freigeschaltet. Es wird keine Kündigung versendet.</p></details>}
 </section>
}
