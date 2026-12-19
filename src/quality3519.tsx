import React,{useEffect,useState} from 'react'
import {ArrowUp} from 'lucide-react'

export function date19(value:unknown){
 const s=String(value??'')
 if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s.split('-').reverse().join('.')
 if(/^\d{4}-\d{2}-\d{2}T/.test(s)&&Number.isFinite(Date.parse(s)))
  return new Date(s).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Berlin'})
 return s||'–'
}
export function explain19(text:string){
 if(/duplicate key|unique constraint|^(?:SQLSTATE )?23505\b/i.test(text))return 'Ein Eintrag mit diesen Angaben ist bereits vorhanden. Bitte die vorhandenen Einträge prüfen.'
 if(/foreign key|^(?:SQLSTATE )?23503\b/i.test(text))return 'Ein verknüpfter Eintrag fehlt oder wird noch benötigt. Bitte die Zuordnung prüfen.'
 if(/row.level security|permission denied|^(?:SQLSTATE )?42501\b|insufficient privilege/i.test(text))return 'Für diese Aktion fehlt die Berechtigung. Bitte den ausgewählten Betrieb und deine Rolle prüfen.'
 if(/jwt expired|invalid jwt|refresh token/i.test(text))return 'Die Sitzung ist abgelaufen. Bitte erneut anmelden.'
 if(/failed to fetch|networkerror|load failed|network request failed/i.test(text))return 'Keine Verbindung zum Server. Bitte die Verbindung prüfen und den Datenstand vor einem neuen Versuch aktualisieren.'
 if(/not.null constraint|null value in column|^(?:SQLSTATE )?23502\b/i.test(text))return 'Eine Pflichtangabe fehlt. Bitte die Eingaben prüfen.'
 if(/check constraint|invalid input syntax|out of range|^(?:SQLSTATE )?23514\b/i.test(text))return 'Ein Wert ist ungültig. Bitte Format und Wertebereich prüfen.'
 if(/statement timeout|canceling statement/i.test(text))return 'Die Anfrage dauerte zu lange. Bitte den aktuellen Stand prüfen.'
 if(/PGRST\d+|schema cache|relation .*does not exist|could not find the function/i.test(text))return 'Die Datenbankfunktion ist nicht verfügbar. Bitte die Administration informieren.'
 return text
}

const submitting=new WeakSet<HTMLFormElement>()
export function once19(fn:(e:React.FormEvent<HTMLFormElement>)=>Promise<unknown>){
 return async(e:React.FormEvent<HTMLFormElement>)=>{
  e.preventDefault()
  const form=e.currentTarget
  if(submitting.has(form))return
  submitting.add(form)
  form.setAttribute('aria-busy','true')
  try{await fn(e)}
  finally{submitting.delete(form);form.removeAttribute('aria-busy')}
 }
}

function field19(e:Event){
 const field=e.target
 if(!(field instanceof HTMLInputElement||field instanceof HTMLTextAreaElement||field instanceof HTMLSelectElement))return
 if(e.type==='invalid')field.classList.add('check19')
 else if(field.validity.valid)field.classList.remove('check19')
}
for(const type of ['invalid','input','change'])document.addEventListener(type,field19,true)

export function Top19({page}:{page:string}){
 const [visible,toggle]=useState(false)
 useEffect(()=>{
  const check=()=>toggle(window.scrollY>Math.max(500,innerHeight*.85))
  check()
  window.addEventListener('scroll',check,{passive:true})
  window.addEventListener('resize',check)
  return ()=>{window.removeEventListener('scroll',check);window.removeEventListener('resize',check)}
 },[page])
 return visible?<button type="button" className="top19" title="Nach oben" aria-label="Nach oben" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><ArrowUp size={21}/></button>:null
}
