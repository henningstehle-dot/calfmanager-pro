import React,{useEffect,useRef,useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
export const labels={CACHE:'Offline-Kopie konnte nicht gespeichert werden',READ:'Datenabruf fehlgeschlagen',SEND:'Übertragung unterbrochen',QUEUE:'Lokaler Speicher nicht verfügbar'}
export type Issue=keyof typeof labels
const last=new Map<Issue,number>()
export function report(client:SupabaseClient,code:Issue){
 if(!navigator.onLine||Date.now()-(last.get(code)||0)<60000)return
 last.set(code,Date.now())
 void client.rpc('sync_issue_3513',{p_code:code}).then(()=>{},()=>{})
}
type Props={boxError:boolean;blocked:boolean;retryAt:number;online:boolean;busy:boolean;pending:number;saved:number|null;issues:Issue[];retry:()=>void}
export function SyncStatus({boxError,blocked,retryAt,online,busy,pending,saved,issues,retry}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 const problem=issues.length>0||boxError
 const state=!online?'Offline':busy?'Abgleich …':pending?pending+' offen':problem?'Prüfen':'Online'
 const tone=!online?'offline':busy||(!problem&&pending)?'syncing':problem?'failed':'online'
 return <><button type="button" className="topbar-sync sync13" onClick={()=>ref.current?.showModal()} aria-label={'Datenstatus: '+state}>
 <span className={'topbar-sync-dot '+tone}/><span>{state}</span></button>
 <dialog className="history12 status13" ref={ref} aria-label="Datenstatus">
 <button className="close12" aria-label="Schließen" onClick={()=>ref.current?.close()}>×</button>
 <h2>Datenstatus</h2><strong role="status" className={'tone18 notice '+(busy?'spin18':!online?'hold18':problem?'bad18':pending?'hold18':'good18')}>{busy?'Daten werden abgeglichen …':!online?'Offline · keine Verbindung':problem?'Abgleich prüfen':pending?'Übertragung ausstehend':'Online'}</strong>
 <p>Letzte Offline-Kopie von Bestand und Ereignissen<br/>{saved?new Date(saved).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Noch keine Kopie vorhanden'}</p>
 <p>Ausstehende lokale Gewichtseinträge: {pending}</p>
 {boxError&&<p role="alert">Boxen konnten nicht aktualisiert werden.</p>}
 {online&&blocked&&<p>Gewichtseintrag abgelehnt. Bitte Zugang und Daten prüfen und den Abgleich erneut starten.</p>}
 {online&&!busy&&retryAt>0&&<p role="status">{blocked?'Nächster Datenabruf':'Automatischer Versuch'} um {new Date(retryAt).toLocaleTimeString('de-DE')} Uhr, solange die App im Vordergrund ist.</p>}
 {issues.map(i=><p key={i} role="alert">{labels[i]} · {i}</p>)}
 {!online&&<div className="syncNote18"><strong>{saved?'Gespeicherter Stand kann veraltet sein.':'Keine lokale Bestandskopie verfügbar.'}</strong>{pending?'Lokale Gewichtseinträge bleiben auf diesem Gerät. Bitte bis zum Abgleich keine Browserdaten löschen. ':''}Sobald du wieder online bist, startet der Abgleich automatisch.</div>}
 <button type="button" className="primary" disabled={!online||busy} onClick={retry}>{busy?'Abgleich läuft …':'Erneut abgleichen'}</button>
 </dialog></>
}
type Row={latest:string;day:string;code:Issue;hits:number}
export function SyncReport({client}:{client:SupabaseClient}){
 const [rows,setRows]=useState<Row[]|null>(null)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{let active=true
 void client.rpc('sync_report_3513').then(({data,error})=>{if(active){setFailed(!!error);setRows(data??[])}})
 return ()=>{active=false}
 },[client])
 return <section className="panel report13"><h3>Synchronisierung · letzte 30 Tage</h3>
 {failed?<p>Protokoll nicht verfügbar. Verbindung und Migration 3.5.13 prüfen.</p>:!rows?<p>Wird geladen …</p>:!rows.length?<p>Keine Fehler gemeldet.</p>:rows.map(r=><p key={r.day+r.code}><b>{r.hits} × {labels[r.code]}</b><br/>{new Date(r.latest).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})} · {r.code}</p>)}
 </section>
}
