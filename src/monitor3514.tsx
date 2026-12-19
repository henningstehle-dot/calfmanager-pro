import React from 'react'
import {Clock,Monitor,Mail,Smartphone,Tablet} from 'lucide-react'
type Device={device:string;version:string;installed:boolean;seen:string}
export type MonitorData={synced:Record<string,string>|null;devices:Record<string,Device>;activity:{user_id:string;seconds:number;latest:string}[];today:string;mail:{configured:boolean;heartbeat:string|null};pending:number;failed:number;lastMail:string|null}
const date=(v:string|null)=>v?new Date(v).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–'
function older(v:string){
 if(!/^\d+\.\d+\.\d+$/.test(v))return false
 const [a,b,c]=v.split('.').map(Number)
 return a<3||(a===3&&(b<5||(b===5&&c<19)))
}
export function UsageCell({device:d}:{device?:Device}){
 return d?<td><strong className={older(d.version)?'old14':''}>{d.version} · {d.device}</strong><br/><small>{date(d.seen)}{d.installed?' · App':''}</small></td>:<td>–</td>
}
export function MonitorPanel({data:m,ids,system=false}:{data:MonitorData|null;ids:string[];system?:boolean}){
 if(!m)return system?<p role="status">Monitoring nicht verfügbar. Verbindung und Migration 3.5.14 prüfen.</p>:null
 const d=ids.map(id=>m.devices[id]).filter(x=>x&&Date.parse(x.seen)>=Date.parse(m.today)-29*86400000)
 const a=m.activity.filter(x=>ids.includes(x.user_id)&&x.seconds>0)
 const avg=a.length?Math.round(a.reduce((s,x)=>s+x.seconds,0)/60/a.length):0
 const week=a.filter(x=>Date.parse(m.today)-Date.parse(x.latest)<7*86400000).length
 const stale=m.mail.configured&&(!m.mail.heartbeat||Date.now()-Date.parse(m.mail.heartbeat)>6*60000)
 if(system)return <section className="monitor14">
 <article><h3><Mail size={20}/> Erstregistrierungen</h3>
 <strong className={'tone19 '+(stale||!m.mail.configured||m.failed?'issue19':m.pending?'wait19':'')}>{stale?'Zeitplan prüfen':m.mail.configured?'Zeitplan aktiv':'Versand nicht eingerichtet'}</strong>
 <p>{m.pending} ausstehend · {m.failed} fehlgeschlagen</p>
 <small>Letzte Prüfung · {date(m.mail.heartbeat)}<br/>Zuletzt vom Anbieter angenommen · {date(m.lastMail)}</small></article>
 <article><h3>App-Versionen</h3><strong>{d.filter(x=>older(x.version)).length} mit älterer Version</strong>
 <p>{d.filter(x=>x.version==='3.5.19').length} mit 3.5.19 · {d.filter(x=>x.installed).length} zuletzt im App-Modus</p>
 <small>Je Nutzer die letzte Meldung der vergangenen 30 Kalendertage (UTC). Details in der Nutzerverwaltung.</small></article></section>
 return <section className="monitor14">
 <article><h3><Clock size={20}/> Aktive Nutzung</h3><div className="stats14">
 {[[week,'7 Tage'],[a.length,'30 Tage'],[a.length?avg+' min':'–','Ø je aktivem Nutzer']].map(([n,l])=><div key={l}><strong>{n}</strong><small>{l}</small></div>)}</div>
 <small>Erfasste Nutzungszeit · Durchschnitt über 30 Tage (UTC)</small></article>
 <article><h3>Zuletzt genutztes Gerät</h3>
 {(['Smartphone','Tablet','Desktop'] as const).map((name,i)=>{
 const n=d.filter(x=>x.device===name).length
 const Icon=[Smartphone,Tablet,Monitor][i]
 return <div className="row14" key={name}><Icon size={16}/>{name}<meter min={0} max={d.length||1} value={n} aria-label={name}/><b>{n}</b></div>})}
 <small>Eine Meldung je Nutzer · 30 Tage (UTC)</small></article></section>
}
