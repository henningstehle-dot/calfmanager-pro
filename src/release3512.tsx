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
 const edited=useRef(0)
 const blockedNow=useRef(blocked)
 blockedNow.current=blocked
 const [result,setResult]=useState('')
 const [checking,setChecking]=useState(false)
 const manual=useRef(()=>setResult('Updateprüfung ist hier nicht verfügbar.'))
 const applying=useRef(false)
 const alive=useRef(true)
 useEffect(()=>{
  const open=()=>modal.current?.showModal()
  const mark=()=>{edited.current++}
  window.addEventListener('cm-history',open)
  document.addEventListener('input',mark,true)
  document.addEventListener('change',mark,true)
  return ()=>{window.removeEventListener('cm-history',open);document.removeEventListener('input',mark,true);document.removeEventListener('change',mark,true)}
 },[])
 useEffect(()=>{
  alive.current=true
  if(import.meta.env.MODE==='android'||!('serviceWorker' in navigator))return
  let stopped=false,last=-Infinity
  let reg:ServiceWorkerRegistration|undefined
  let running=false
  const tracked=new WeakSet<ServiceWorker>()
  let initial=navigator.serviceWorker.controller
  const offer=(next:ServiceWorker)=>{
   if(stopped)return
   setWorker(old=>old===next?old:next)
   setResult('')
  }
  const inspect=()=>{
   if(stopped||!reg)return
   if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting)
   const next=reg.installing
   if(!next||tracked.has(next))return
   tracked.add(next)
   const state=()=>{
    if(stopped)return
    if(next.state==='installed'&&navigator.serviceWorker.controller){
     setLater(false);setNotice('');offer(next)
    }
    if(next.state==='redundant'&&!reg?.waiting){
     setWorker(old=>old===next?null:old)
     setResult('Download fehlgeschlagen. Bitte die Verbindung prüfen und erneut suchen.')
    }
    if(next.state==='activated'&&!initial){initial=next;setResult('')}
   }
   next.addEventListener('statechange',state)
   state()
  }
  const changed=()=>{
   const current=navigator.serviceWorker.controller
   if(current&&initial&&current!==initial&&!applying.current){
    offer(current);setLater(false);setNotice('Das Update ist bereit. Nach dem Speichern kannst du neu laden.')
   }
   if(current)initial=current
  }
  const check=async(explicit=false)=>{
   if(stopped||running||(!explicit&&document.hidden))return
   if(!navigator.onLine){if(explicit)setResult('Offline. Bitte stelle für die Updateprüfung eine Verbindung her.');return}
   if(!explicit&&performance.now()-last<60000)return
   running=true;last=performance.now()
   if(explicit){setChecking(true);setResult('')}
   try{
    if(!reg){
     const r=await navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js',{scope:import.meta.env.BASE_URL,updateViaCache:'none'})
     if(stopped)return
     reg=r;r.addEventListener('updatefound',inspect)
    }else if(!reg.installing&&!reg.waiting)await reg.update()
    if(stopped)return
    inspect()
    if(explicit&&!reg.waiting)setResult(reg.installing?'Download läuft …':'Keine neuere Version gefunden.')
   }catch{
    if(!stopped)setResult('Updateprüfung fehlgeschlagen. Bitte die Verbindung prüfen und erneut versuchen.')
   }finally{running=false;if(!stopped)setChecking(false)}
  }
  manual.current=()=>{void check(true)}
  const auto=()=>{void check()}
  const online=()=>{last=-Infinity;auto()}
  navigator.serviceWorker.addEventListener('controllerchange',changed)
  auto()
  const timer=setInterval(auto,15*60*1000)
  window.addEventListener('online',online);window.addEventListener('focus',auto);document.addEventListener('visibilitychange',auto)
  return ()=>{alive.current=false;stopped=true;clearInterval(timer);reg?.removeEventListener('updatefound',inspect);navigator.serviceWorker.removeEventListener('controllerchange',changed);window.removeEventListener('online',online);window.removeEventListener('focus',auto);document.removeEventListener('visibilitychange',auto)}
 },[])
 function safe(){
  if(!navigator.onLine){setNotice('Offline. Bitte erst wieder online gehen.');return false}
  if(blockedNow.current||document.querySelector('form[aria-busy=true]')){setNotice('Bitte zuerst die Speicherung und Synchronisierung abschließen.');return false}
  if(document.querySelector('form[data-changed18],[data-unsaved26=true]')){setNotice('Bitte offene Eingaben zuerst speichern oder bewusst verwerfen.');return false}
  return true
 }
 async function apply(){
  if(!worker||applying.current||!safe())return
  const revision=edited.current
  if(!await ask18(revision?'Bitte prüfe deine Eingaben. Beim Neuladen gehen ungespeicherte Änderungen verloren.':'Die App wird neu geladen. Hast du alles gespeichert?','Jetzt aktualisieren','Update installieren?','Zurück'))return
  if(!alive.current||!safe())return
  const reload=()=>{
   if(!alive.current||!safe())return
   if(edited.current!==revision){setNotice('Neue Eingaben erkannt. Bitte zuerst speichern.');return}
   location.reload()
  }
  if(worker.state==='activated'){reload();return}
  if(worker.state!=='installed'){setWorker(null);setResult('Update nicht mehr verfügbar. Bitte erneut suchen.');manual.current();return}
  applying.current=true;setActivating(true)
  const finish=(message:string)=>{
   clearTimeout(timer);worker.removeEventListener('statechange',done)
   applying.current=false
   if(!alive.current)return
   setActivating(false)
   if(message)setNotice(message)
   else reload()
  }
  const done=()=>{
   if(worker.state==='activated')finish('')
   else if(worker.state==='redundant')finish('Update wurde ersetzt. Bitte erneut prüfen.')
  }
  const timer=setTimeout(()=>finish('Das Update dauert länger als erwartet. Bitte erneut versuchen.'),12000)
  worker.addEventListener('statechange',done)
  try{worker.postMessage({type:'APPLY_RELEASE'})}catch{finish('Aktualisierung fehlgeschlagen. Bitte erneut versuchen.')}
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
 {worker?prompt:<div className="check26"><button className="outline" type="button" disabled={checking} onClick={()=>manual.current()}>{checking?'Suche läuft …':'Nach Updates suchen'}</button><p role="status">{result}</p></div>}
 <h3>3.8.35 · Aktuell installiert</h3><p>Tierarztbehandlung mit Beginn, Dauer und Gaben je Medikament sowie optionaler Nachkontrolle.</p><h3>3.8.34</h3><p>Teamnotizen, Tierarztbehandlungen im Profil, kompakte Kälberauswahl und Impftermine ohne Tierbezug.</p><h3>3.8.33</h3><p>Vorgaben für wiederkehrende Aufgaben und mehrere Medikamente je Behandlungsplan.</p><h3>3.8.32</h3><p>Aufgaben direkt als Serie oder Einzeltermin planen.</p><h3>3.8.31</h3><p>Wiederkehrende Aufgaben beim Anlegen eines Kalbes auswählen und im Kälberprofil beenden.</p><h3>3.8.30</h3><p>Ergebnisse der Nachkontrollen in der Tierhistorie und Nummer der täglichen Gabe direkt bei der Aufgabe.</p><h3>3.8.29</h3><p>Nachkontrollen mit Ergebnis abschließen und den Behandlungsstand im Kälberprofil prüfen.</p><h3>3.8.28</h3><p>Behandlungspläne im Betrieb verwalten. Eine Krankheitsmeldung setzt die Ampel auf Rot und erstellt Aufgaben.</p><h3>3.8.27</h3><p>In der Fütterung wählst du die Art direkt aus. Betriebsaufgaben legst du über das Plus unter Aufgaben an.</p><h3>3.8.26</h3><p>Aufgaben zeigen Ohrmarken, Tagesgruppen und 14 Tage Vorschau. Die Box lässt sich pro Tag gemeinsam bestätigen.</p><h3>3.8.25</h3><p>Auf der Übersicht öffnet ein Tipp auf den Aufgabentext oder Pfeil die Details. Links kannst du wie bisher abhaken.</p><h3>3.8.24</h3><p>Aufgaben direkt bei der Fütterung planen. Heute fällige Aufgaben auf der Übersicht abhaken. Neue Abgangsgründe und blaue Auswahl.</p><h3>3.8.23</h3><p>Unter Gesundheit → Krankheiten kannst du einzelne Fälle mit Datum gesund melden und den Verlauf einsehen. Offene Maßnahmen bleiben bestehen.</p><h3>3.8.22</h3><p>Bei der Fütterung mit + eine Erkrankung erfassen und den Maßnahmenplan nach Prüfung übernehmen.</p><h3>3.8.21</h3><p>Unter Betrieb → Gesundheit findest du den Krankheitskatalog. Dort kannst du Maßnahmen und bestehende Behandlungsvorlagen je Betrieb hinterlegen. Es werden noch keine Aufgaben ausgelöst.</p>
 <h3>3.8.15</h3><p>Aufgaben zeigen Fälligkeit, Seriensymbol und kommende Termine. Behandlungen und Erinnerungen stehen gemeinsam auf der Übersicht. Nachkontrollen starten offen.</p>
 <h3>3.8.14</h3><p>Offene Aufgaben stehen in zeitlicher Reihenfolge. Gruppen lassen sich einzeln oder gemeinsam abhaken. Beim Anlegen steht die Behandlung unter der Tränkekurve.</p>
 <h3>3.8.13</h3><p>Behandlungen direkt über die Übersicht oder als dritte Aktion unter Aufgaben planen. Neue Vorlagen erscheinen nach dem Speichern in der Auswahl.</p>
 <h3>3.8.12</h3><p>Aufgaben unten anlegen und über die Übersicht abhaken. Die Kälberliste wird nach Alter sortiert. Boxen lassen sich unter Stall verwalten.</p>
 <h3>3.8.11</h3><p>Aufgabenvorlagen können bei der Anlage eines Kalbes automatisch starten. Die Übersicht, Fütterung und Aufgaben sind kompakter.</p>
 <h3>3.8.10</h3><p>Gruppenaufgaben in der Tagesliste aufklappen. In Kälber den Boxennamen gedrückt halten und auf eine andere Box ziehen, um die Reihenfolge zu ändern. Keine Fotoerkennung mehr bei der Anlage.</p><h3>3.8.9</h3><p>Kalb anlegen und Behandlung planen direkt unter Fütterung und Aufgaben. Alterswechsel ohne Filterhinweis. Aufgaben mit Schnellwahl für Beginn und Dauer.</p><h3>3.8.8</h3><p>Ausgabe 2 · Altersfilter für Kälber, einheitliche Listenabstände und ein deutlicherer Abtränkepfeil.</p><p>Aufgaben auf der Übersicht öffnet den gemeinsamen Tagesplan. Betriebseinstellungen findest du oben am Zahnrad.</p><h3>3.8.7</h3><p>Android-Projekt für interne Tests vorbereitet. Die Browser-Testversion bleibt verfügbar.</p><h3>3.8.6</h3><p>Abtränken in der Fütterung mit rotem Pfeil für laufende Pläne. Kompakte Kälberliste und kürzeres Dashboard.</p><h3>3.8.5</h3><p>Abgang am Ende der Zielauswahl dokumentieren. Abtränken direkt für die markierten Tiere vorbereiten.</p><h3>3.8.4</h3><p>Boxen oben anlegen, direkt in der Liste bearbeiten und am Namen in die gewünschte Reihenfolge ziehen.</p><h3>3.8.3</h3><p>Stall öffnet direkt die Umstallliste. Ein Tipp auf den Zielnamen speichert den Wechsel sofort.</p><h3>3.8.2</h3><p>Kälber aus mehreren Iglus oder Gruppen auswählen und gemeinsam umstallen. Die Gesundheitsampel bleibt unverändert.</p><h3>3.8.1</h3><p>Kompakte Fütterung mit abwechselnden Zeilenfarben. Gruppenboxen zeigen Anzahl und Gesamtmenge je Runde. Antippen öffnet die einzelnen Kälber.</p><h3>3.7.0</h3><p>Technische Prüffassung für die Gesamtabnahme. Der nächste Schwerpunkt sind die fachlichen Erweiterungen für den Stallbetrieb. Die automatische Abrechnung bleibt deaktiviert.</p><h3>3.6.15</h3><p>Die Finanzansicht prüft den Zugriff bei Rückkehr neu. Das Kundenportal entfernt Rechnungsdaten bei erkanntem Rechteentzug. Schnellere Zeitraumwechsel und gezielte Datenbankindizes.</p><h3>3.6.14</h3><p>Finanzen zeigt den Übertragungsstatus je Quelle. Doppelte Meldungen und unvollständige Datenstände werden abgefangen. Die Anbieteranbindung bleibt in Vorbereitung.</p><h3>3.6.13</h3><p>Das Kundenportal zeigt Inhabern Vertragslaufzeit, Zahlungsstatus und gemeldete Kündigungen. Die Kündigungsvorschau ist unverbindlich.</p><h3>3.6.12</h3><p>Neue Betriebe starten nach vollständiger Einrichtung mit 30 Testtagen. Dashboard und Kundenportal zeigen die Restzeit. Die Verwaltung zeigt die spätere Zugriffsregel als Vorschau. Keine automatische Sperre oder Kostenpflicht.</p><h3>3.6.11</h3><p>Betriebsbetreuung in der Tagesmail, Vertragsfristen und Vorschau auf Testphasenerinnerungen. Kundenversand bleibt deaktiviert.</p><h3>3.6.10</h3><p>CMP-Symbol im Browser und einstellbare Hinweise zur Betriebsbetreuung.</p><h3>3.6.9</h3><p>Neue Filter, kompakte Betriebsdetails, Notizsuche und befristete Sonderfreigaben.</p><h3>3.6.8</h3><p>Kompakte mobile Navigation, besser ausgerichtete Finanzfilter und ruhige Zähler im Live Showcase.</p><h3>3.6.7</h3><p>Neues Administrator-Dashboard mit Schnellzugriffen und Überwachung der Tagesübersicht.</p><h3>3.6.6</h3><p>Die Plattformverwaltung kann eine tägliche Übersicht einrichten und Versandversuche prüfen. Kundenmails bleiben deaktiviert.</p><h3>3.6.5</h3><p>Neue Finanzübersicht für berechtigte Administratoren. Die Anbindung von Buchhaltung und Abrechnung steht noch aus.</p><h3>3.6.4</h3><p>Die Administration kann Preisentwürfe hinterlegen und Betriebe nach Vertragsstatus filtern. Die Abrechnung bleibt deaktiviert.</p><h3>3.6.3</h3><p>Betriebsinhaber können unter Einstellungen ihre Rechnungsadresse und einen unverbindlichen Zahlungswunsch hinterlegen. Es entstehen keine Kosten.</p><h3>3.6.2</h3><p>Persönliche Admin-Rechte, interne Betriebsnotizen und eine gemeinsame Übersicht für Support- und Systemhinweise. Die Abrechnung bleibt deaktiviert.</p><h3>3.6.0</h3><p>Die Kälberliste lädt auch bei großen Beständen schneller. Im Datenstatus siehst du die letzte Offline-Kopie und offene Einträge. Beim Kontowechsel verwirft die App verspätete Antworten des vorherigen Kontos.</p>
 <h3>3.5.29</h3><p>Beim Wechsel von Konto oder Betrieb werden frühere Auswahlen zurückgesetzt. Die App verwirft verspätete Antworten zur vorherigen Sitzung und meldet fehlgeschlagene Abmeldungen.</p><h3>3.5.28</h3><p>Die Kälberliste baut nur die gerade sichtbare Ansicht auf. Große Bestände lassen sich schneller öffnen und die App findet die letzten Ereignisse eines Kalbes mit weniger Rechenaufwand.</p><h3>3.5.27</h3><p>Die Kälberliste weist auf doppelte Ohrmarken, fehlende Angaben und unklare Zuordnungen hin. Die Betriebsauswahl ist jetzt ohne Blättersymbol.</p><h3>3.5.26</h3><p>Der Onlinestatus ist jetzt auch auf Tablets transparent.</p><p>Unter „Was ist neu?“ kannst du nach Updates suchen. Die App prüft vor dem Neuladen, ob Eingaben oder Übertragungen offen sind.</p><h3>3.5.25</h3><p>Auf dem Smartphone ist der Onlinestatus wieder transparent. Im Datenstatus findest du den Zeitpunkt der letzten Offline-Kopie und offene Einträge getrennt. Zusätzliche Browsertests prüfen wichtige Bedienabläufe vor der Veröffentlichung.</p><h3>3.5.24</h3><p>Die Ansicht lässt sich auf dem Smartphone vergrößern. Statusangaben, ausgewählte Schaltflächen und der Tastaturfokus sind deutlicher erkennbar. Im Kälberprofil wechseln die Pfeiltasten zwischen den Reitern, Enter öffnet die Auswahl.</p><h3>3.5.23</h3><p>Nach dem Schließen des Profils findest du deine Stelle in der Liste wieder. Bestand und Archiv behalten ihre eigene Suche und Sortierung. Aktive Filter lassen sich mit einem Tipp zurücksetzen.</p><h3>3.5.22</h3><p>Beim Speichern sind die Eingaben vor versehentlichen Änderungen geschützt. Bei fehlender Verbindung bleiben sie im geöffneten Formular erhalten. Hinweise direkt im Formular helfen beim nächsten Schritt.</p><h3>3.5.21</h3><p>Bei schwachem Empfang wiederholt die geöffnete App fehlgeschlagene Abrufe und ausstehende Gewichtsübertragungen. Der Datenstatus zeigt den nächsten Versuch an.</p><h3>3.5.20</h3><p>Kleineres Anmeldevideo auf schmalen Bildschirmen, verlustfrei komprimiertes Logo und weniger Datenabfragen beim Start und beim Seitenwechsel.</p><h3>3.5.19</h3><p>Zentrierte Profilreiter, besser lesbare Gesundheitsampel, deutsche Datumsangaben und verbesserte Formularhinweise. Lange Seiten bieten einen Sprung nach oben.</p><h3>3.5.18</h3><p>Bestätigungen im App-Design, Schutz vor dem Verwerfen von Eingaben und klarere Hinweise zum Datenabgleich.</p><h3>3.5.17</h3><p>Systemwarnungen per E-Mail, täglicher Speicherverlauf und verständliche Sicherungsdetails für die Administration.</p><h3>3.5.16</h3><p>Im Systemstatus können Plattform-Admins Sicherungsstände einsehen, die Wiederherstellung testen und Systemwarnungen prüfen.</p><h3>3.5.15</h3><p>Geräte und Anmeldungen im Profil, optionaler zweiter Faktor für Plattform-Admins und geplante Wartungszeiten.</p><h3>3.5.14</h3><p>Durchgängiges Video auf der Anmeldeseite. Nutzungsübersicht und Registrierungs-E-Mails für die Administration.</p><h3>3.5.13</h3><p>Tippe auf den Datenstatus für die letzte Offline-Kopie und einen neuen Abgleich. Neue Kälberszenen auf der Anmeldeseite.</p><h3>3.5.12</h3><p>Die App sucht automatisch nach Updates. Tippe auf die Versionsnummer, um die Neuerungen zu lesen oder ein Update nachzuholen.</p>
 <p>Überarbeitete Anmeldung, Ladeanzeigen und Rückmeldungen.</p>
 <h3>3.5.11</h3><p>Hofvideo mit Kälbern, vereinfachter Live Showcase und Not-Aus für Plattform-Admins.</p>
 <h3>3.5.10</h3><p>Live Showcase mit aktuellen Kennzahlen im Administrator-Dashboard.</p>
 <h3>3.5.9</h3><p>Behandlungsvorlagen beim Anlegen eines Kalbes auswählen.</p>
 </dialog></>
}
