import {ask18} from './dialog3518'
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
   if(locked===null||busy||!await ask18(locked?
     'Not-Aus aufheben und den Zugang wieder freigeben? Einzelsperren bleiben bestehen.':
     'Not-Aus aktivieren? Alle Nutzer außer Plattform-Admins verlieren den Online-Zugriff. Nicht gespeicherte Eingaben können verloren gehen.',locked?'Zugang freigeben':'Not-Aus aktivieren','Plattformzugang'))return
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
 const video=React.useRef<HTMLVideoElement>(null)
 const [load,setLoad]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator as any).connection?.saveData)
 const [playing,setPlaying]=useState(false)
 const [failed,setFailed]=useState(false)
 const base=import.meta.env.BASE_URL
 const [canFetch,setCanFetch]=useState(navigator.onLine)
 React.useEffect(()=>{
   if(canFetch)return
   const connected=()=>setCanFetch(true)
   window.addEventListener('online',connected)
   if(navigator.onLine) connected()
   return ()=>window.removeEventListener('online',connected)
 },[canFetch])
 const [film]=useState(()=>window.matchMedia('(max-width: 760px)').matches?'hof-mobile-3520.mp4':'hof-3514.mp4')
 function toggle(){
   if(!load){setLoad(true);return}
   if(playing)video.current?.pause()
   else void video.current?.play().catch(()=>setPlaying(false))
 }
 const label=playing?'Video pausieren':'Video abspielen'
 return <>
   <div className="film3511" aria-hidden="true">
     <img src={base+'login-poster.jpg'} alt=""/>
     {canFetch&&load&&!failed&&<video ref={video} muted autoPlay playsInline loop poster={base+'login-poster.jpg'} src={base+film} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>}
   </div>
   {canFetch&&!failed&&<button type="button" className="hof-toggle" aria-label={label} title={label} onClick={toggle}>
    <svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="currentColor"><path d={playing?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2L18 10 5 18Z'}/></svg>
   </button>}
 </>
}
