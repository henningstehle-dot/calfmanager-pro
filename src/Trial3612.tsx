import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
type Trial={state:string,until?:string,extra?:string,days:number}
const date=(v:string)=>new Date(v).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})
export function Trial3612({client,id,online,compact=false}:{client:SupabaseClient,id:string,online:boolean,compact?:boolean}){
 const [value,set]=useState<Trial|null>(null)
 useEffect(()=>{
  let alive=true,seq=0
  set(null)
  if(!online)return
  async function load(){
   if(document.hidden)return
   const n=++seq
   try{
    const {data,error}=await client.rpc('cm_trial_3612',{f:id})
    if(alive&&n===seq)set(error?null:data)
   }catch{if(alive&&n===seq)set(null)}
  }
  void load()
  const timer=setInterval(load,300000)
  document.addEventListener('visibilitychange',load)
  return ()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',load)}
 },[client,id,online])
 const v=online?value:null
 if(!compact&&(!v||['existing','contract'].includes(v.state)))return null
 const label=!v?'Status derzeit nicht verfügbar':v.state==='existing'?'Bestandsbetrieb · ohne Testfrist':v.state==='pending'?'Einrichtung noch offen':v.state==='contract'?'Vertrag vorhanden':v.state==='expired'?'Testphase beendet':('Noch '+v.days+(v.days===1?' Tag':' Tage'))
 const content=<><strong>{label}</strong>{v?.until&&v.state!=='contract'&&<div>Testende · {date(v.until)}</div>}{v?.extra&&<div>Sonderzugang bis {date(v.extra)}</div>}</>
 return compact?<div><small>Testphase</small>{content}</div>:<section className="panel" aria-label="Testphase" style={{background:'#e7f3e9',marginBottom:14,overflowWrap:'anywhere'}}><small>Testphase · CalfManager Pro</small><div>{content}</div><div className="subtle">Kein automatisches Abo. Dein Zugang bleibt unverändert.</div></section>
}
