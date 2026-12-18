import React,{useEffect,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'

export function EmergencySwitch({client}:{client:SupabaseClient}){
 const [locked,setLocked]=useState<boolean|null>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 useEffect(()=>{
   let active=true
   if(!busy)void client.rpc('cm_status_3511').then(({data,error})=>{
     if(active)setLocked(!error && typeof data==='boolean'?data:null)
   })
   return ()=>{active=false}
 },[client,busy])
 async function toggle(){
   if(locked===null||busy||!window.confirm(locked?
     'Not-Aus aufheben und den Zugang wieder freigeben? Einzelsperren bleiben bestehen.':
     'Not-Aus aktivieren? Alle Nutzer außer Plattform-Admins verlieren den Online-Zugriff. Nicht gespeicherte Eingaben können verloren gehen.'))return
   setBusy(true);setError('')
   try{
     const result=await client.rpc('cm_switch_3511',{p_locked:!locked})
     if(result.error||result.data!==!locked)throw Error()
     setLocked(result.data)
   }catch{setError('Änderung nicht bestätigt. Bitte Status prüfen.')}
   finally{setBusy(false)}
 }
 return <section className="emergency3511" data-locked={locked}>
   <div aria-live="polite"><strong>{busy?'Änderung läuft …':locked===null?'Not-Aus · Status nicht verfügbar':locked?'Not-Aus aktiv · Zugang gesperrt':'Not-Aus · Zugang offen'}</strong>
   {error&&<p role="alert">{error}</p>}</div>
   <button type="button" disabled={busy||locked===null} onClick={toggle}>{locked?'Zugang freigeben':'Not-Aus aktivieren'}</button>
 </section>
}

export function LoginFilm(){
 const [play,setPlay]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator as any).connection?.saveData)
 const base=import.meta.env.BASE_URL
 return <div className="film3511" aria-hidden="true">
   <img src={base+'login-poster.jpg'} alt=""/>
   {play&&<video muted autoPlay playsInline loop poster={base+'login-poster.jpg'} src={base+'login-video.mp4'} onError={()=>setPlay(false)}/>}
 </div>
}
