import {explain19} from './quality3519'
import {ask18} from './dialog3518'
import React,{useEffect,useRef,useState} from 'react'
import {CheckCircle2,Info,AlertCircle,Download,X} from 'lucide-react'

export function Feedback({text,close}:{text:string;close:()=>void}){
 const original=text; text=explain19(text)
 const hold=/offline|wartet auf|ausstehend|veraltet|lokal gespeichert/i.test(text)
 const failed=original!==text||/fehler|gesperrt|ungültig|fehlgeschlagen|nicht (?:gespeichert|geladen|möglich|korrekt|verfügbar|angenommen|erlaubt)|konnte nicht|keine verbindung|error|invalid|stimmen nicht|pflichtfelder|mindestens|fehlende|abgelehnt/i.test(text)
 const success=!hold&&!failed&&/gespeichert|erfolgreich|verschickt|angelegt|angenommen|übertragen|gelöscht|abgeschlossen|entfernt|aktualisiert|geplant|erstellt|aufgehoben/i.test(text)
 const Icon=failed?AlertCircle:success?CheckCircle2:Info
 return <div className={'notice feedback12 '+(failed?'problem':success?'success':hold?'warning18':'')} role={failed?'alert':'status'}>
  <Icon size={20}/><span>{text}</span><button type="button" onClick={close} aria-label="Meldung schließen"><X size={18}/></button>
 </div>
}
export function LoadingShell(){
 return <div className="shell12" role="status"><strong>CalfManager Pro wird geladen …</strong><i/><i/><i/></div>
}
export function ReleasePanel({blocked}:{blocked:boolean}){
 const modal=useRef<HTMLDialogElement>(null)
 const [worker,setWorker]=useState<ServiceWorker|null>(null)
 const [later,setLater]=useState(false)
 const [notice,setNotice]=useState('')
 const [activating,setActivating]=useState(false)
 const edited=useRef(false)
 useEffect(()=>{
  const open=()=>modal.current?.showModal()
  const mark=()=>{edited.current=true}
  window.addEventListener('cm-history',open)
  document.addEventListener('input',mark,true)
  document.addEventListener('change',mark,true)
  return ()=>{window.removeEventListener('cm-history',open);document.removeEventListener('input',mark,true);document.removeEventListener('change',mark,true)}
 },[])
 useEffect(()=>{
  if(!('serviceWorker' in navigator))return
  let stopped=false,last=0
  let reg:ServiceWorkerRegistration|undefined
  const inspect=()=>{
   if(stopped||!reg)return
   if(reg.waiting && navigator.serviceWorker.controller)setWorker(reg.waiting)
   const next=reg.installing
   if(next)next.onstatechange=()=>{
    if(!stopped&&next.state==='installed'&&navigator.serviceWorker.controller)setWorker(next)
   }
  }
  const check=()=>{
   if(reg&&!document.hidden&&navigator.onLine&&Date.now()-last>60000){
    last=Date.now()
    void reg.update().catch(()=>{last=0})
   }
  }
  void navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js',{scope:import.meta.env.BASE_URL,updateViaCache:'none'}).then(r=>{
   if(stopped)return
   reg=r;inspect();r.addEventListener('updatefound',inspect)
  }).catch(console.warn)
  const timer=setInterval(check,30*60*1000)
  window.addEventListener('online',check);document.addEventListener('visibilitychange',check)
  return ()=>{stopped=true;clearInterval(timer);reg?.removeEventListener('updatefound',inspect);window.removeEventListener('online',check);document.removeEventListener('visibilitychange',check)}
 },[])
 async function apply(){
  if(!worker||activating)return
  if(blocked||!navigator.onLine){setNotice('Bitte zuerst online gehen und die Synchronisierung abschließen.');return}
  if(!await ask18(edited.current?'Du hast Eingaben gemacht. Ungespeicherte Änderungen gehen beim Neuladen verloren. Alles gespeichert und jetzt aktualisieren?':'Die App wird neu geladen. Hast du alles gespeichert?'))return
  if(worker.state==='activated'){location.reload();return}
  if(worker.state!=='installed'){setNotice('Bitte später erneut versuchen.');return}
  setActivating(true)
  const done=()=>{if(worker.state==='activated')location.reload()}
  worker.addEventListener('statechange',done)
  worker.postMessage({type:'APPLY_RELEASE'})
  setTimeout(()=>{worker.removeEventListener('statechange',done);setActivating(false);setNotice('Bitte die App nach dem Speichern schließen und neu öffnen.')},12000)
 }
 const prompt=<div className="prompt12"><strong><Download size={18}/> Neue Version verfügbar</strong>
 <p role="status">{notice||'Speichere deine Eingaben vor dem Aktualisieren.'}</p>
 <div><button disabled={activating} onClick={()=>{setLater(true);modal.current?.close()}}>Später</button>
 <button disabled={activating} onClick={apply}>{activating?'Wird aktualisiert …':'Jetzt aktualisieren'}</button></div></div>
 return <>
 {worker&&!later&&<aside className="update12" aria-live="polite">{prompt}</aside>}
 <dialog ref={modal} className="history12" aria-labelledby="history-title">
 <button className="close12" aria-label="Schließen" onClick={()=>modal.current?.close()}><X/></button>
 <h2 id="history-title">Was ist neu?</h2>
 {worker&&prompt}
 <h3>3.5.25 · Aktuell installiert</h3><p>Auf dem Smartphone ist der Onlinestatus wieder transparent. Im Datenstatus findest du den Zeitpunkt der letzten Offline-Kopie und offene Einträge getrennt. Zusätzliche Browsertests prüfen wichtige Bedienabläufe vor der Veröffentlichung.</p><h3>3.5.24</h3><p>Die Ansicht lässt sich auf dem Smartphone vergrößern. Statusangaben, ausgewählte Schaltflächen und der Tastaturfokus sind deutlicher erkennbar. Im Kälberprofil wechseln die Pfeiltasten zwischen den Reitern, Enter öffnet die Auswahl.</p><h3>3.5.23</h3><p>Nach dem Schließen des Profils findest du deine Stelle in der Liste wieder. Bestand und Archiv behalten ihre eigene Suche und Sortierung. Aktive Filter lassen sich mit einem Tipp zurücksetzen.</p><h3>3.5.22</h3><p>Beim Speichern sind die Eingaben vor versehentlichen Änderungen geschützt. Bei fehlender Verbindung bleiben sie im geöffneten Formular erhalten. Hinweise direkt im Formular helfen beim nächsten Schritt.</p><h3>3.5.21</h3><p>Bei schwachem Empfang wiederholt die geöffnete App fehlgeschlagene Abrufe und ausstehende Gewichtsübertragungen. Der Datenstatus zeigt den nächsten Versuch an.</p><h3>3.5.20</h3><p>Kleineres Anmeldevideo auf schmalen Bildschirmen, verlustfrei komprimiertes Logo und weniger Datenabfragen beim Start und beim Seitenwechsel.</p><h3>3.5.19</h3><p>Zentrierte Profilreiter, besser lesbare Gesundheitsampel, deutsche Datumsangaben und verbesserte Formularhinweise. Lange Seiten bieten einen Sprung nach oben.</p><h3>3.5.18</h3><p>Bestätigungen im App-Design, Schutz vor dem Verwerfen von Eingaben und klarere Hinweise zum Datenabgleich.</p><h3>3.5.17</h3><p>Systemwarnungen per E-Mail, täglicher Speicherverlauf und verständliche Sicherungsdetails für die Administration.</p><h3>3.5.16</h3><p>Im Systemstatus können Plattform-Admins Sicherungsstände einsehen, die Wiederherstellung testen und Systemwarnungen prüfen.</p><h3>3.5.15</h3><p>Geräte und Anmeldungen im Profil, optionaler zweiter Faktor für Plattform-Admins und geplante Wartungszeiten.</p><h3>3.5.14</h3><p>Durchgängiges Video auf der Anmeldeseite. Nutzungsübersicht und Registrierungs-E-Mails für die Administration.</p><h3>3.5.13</h3><p>Tippe auf den Datenstatus für die letzte Offline-Kopie und einen neuen Abgleich. Neue Kälberszenen auf der Anmeldeseite.</p><h3>3.5.12</h3><p>Die App sucht automatisch nach Updates. Tippe auf die Versionsnummer, um die Neuerungen zu lesen oder ein Update nachzuholen.</p>
 <p>Überarbeitete Anmeldung, Ladeanzeigen und Rückmeldungen.</p>
 <h3>3.5.11</h3><p>Hofvideo mit Kälbern, vereinfachter Live Showcase und Not-Aus für Plattform-Admins.</p>
 <h3>3.5.10</h3><p>Live Showcase mit aktuellen Kennzahlen im Administrator-Dashboard.</p>
 <h3>3.5.9</h3><p>Behandlungsvorlagen beim Anlegen eines Kalbes auswählen.</p>
 </dialog></>
}
