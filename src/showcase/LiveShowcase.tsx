import React,{useEffect,useRef} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import html from './showcase.html?raw';
import logo from '../assets/cman-original.webp';
import {resolveRegion,areaName,norm} from '../area-model';
export default function LiveShowcase({db,onClose}:{db:SupabaseClient;onClose:()=>void}){
 const frame=useRef<HTMLIFrameElement>(null);
 const loaded=useRef<()=>void>(()=>{});
 const close=useRef(onClose);close.current=onClose;
 useEffect(()=>{let stopped=false,busy=false,ready=false;let ctrl=new AbortController();let lastData:any=null;let lastRegions:object|null=null;let revoked=false;const cache=new Map<string,string>();
 const send=(payload:object)=>{if(!stopped&&!revoked)frame.current?.contentWindow?.postMessage({channel:'cm-showcase',...payload},'*')};
 async function refresh(){if(stopped||revoked||busy||!ready)return;if(!navigator.onLine){send({status:"Offline · letzter Datenstand, falls vorhanden"});return;}busy=true;ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),25000);try{
 const {data,error}=await db.rpc('admin_live_showcase_172').abortSignal(ctrl.signal);if(stopped||revoked)return;if(error){if(error.code==='42501'||error.code==='PGRST301'||error.code==='PGRST303'){revoke();return;}throw error;}
 if(!data||data.version!=='1.7.2'||!['users','farms','active_calves','usage_today_minutes','active_users_24h'].every(k=>typeof data[k]==='number')||!Array.isArray(data.hourly_usage)||!Array.isArray(data.calf_history)||!data.activities)throw Error('Ungültige Kennzahlen');
 lastData=data;send({data});
 const [locations,exclusions]=await Promise.all([db.rpc('admin_list_farm_locations').abortSignal(ctrl.signal),db.rpc('admin_dashboard_exclusions').abortSignal(ctrl.signal)]);if(stopped||revoked)return;if(locations.error||exclusions.error){lastRegions=null;send({regions:null,total:data.farms});return;}
 if(!Array.isArray(locations.data)||!Array.isArray(exclusions.data?.placeholder_farm_ids)){lastRegions=null;send({regions:null,total:data.farms});return;}
 const excluded=new Set(exclusions.data.placeholder_farm_ids);if(new Set(locations.data.filter((f:any)=>!excluded.has(f.id)).map((f:any)=>f.id)).size>data.farms){lastRegions=null;send({regions:null,total:data.farms});return;}const counts:Record<string,number>={};
 for(const f of (locations.data??[])){if(stopped||revoked||ctrl.signal.aborted)return;if(excluded.has(f.id))continue;const zip=String(f.postal_code??'').trim(),city=String(f.city??'').trim(),key=zip+'|'+norm(city);if(!/^\d{5}$/.test(zip)||!city)continue;let state=cache.get(key);if(!state){try{const rows=[];for(let page=1;page<=20;page++){const res=await fetch('https://openplzapi.org/de/Localities?'+new URLSearchParams({postalCode:`^${zip}$`,page:String(page),pageSize:'50'}),{signal:ctrl.signal});if(!res.ok)throw Error();const batch=await res.json();if(!Array.isArray(batch))throw Error();rows.push(...batch);if(batch.length<50){const region=resolveRegion(rows,zip,city);state=region?areaName(region):undefined;break;}}if(state)cache.set(key,state);}catch{continue;}}if(state)counts[state]=(counts[state]??0)+1;}
 if(ctrl.signal.aborted)throw Error("Timeout");lastRegions={regions:counts,total:data.farms};send(lastRegions);
 }catch{send({status:'Live-Abruf fehlgeschlagen · letzte verfügbare Werte, falls vorhanden'});}finally{clearTimeout(timeout);busy=false;}}
 function revoke(){revoked=true;ctrl.abort();lastData=null;lastRegions=null;close.current();}
 const offline=()=>{ctrl.abort();send({status:"Offline · letzter Datenstand, falls vorhanden"});};
 const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(event==="INITIAL_SESSION"&&!session))revoke();});
 loaded.current=()=>{ready=true;if(lastData)send({data:lastData});if(lastRegions)send(lastRegions);void refresh()};
 const message=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow||e.data?.channel!=='cm-showcase')return;if(e.data.close)close.current();if(e.data.ready){ready=true;void refresh();}};
 const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')close.current()};window.addEventListener('message',message);window.addEventListener('keydown',escape);window.addEventListener('online',refresh);window.addEventListener('offline',offline);const timer=setInterval(refresh,60000);return()=>{stopped=true;subscription.unsubscribe();ctrl.abort();clearInterval(timer);window.removeEventListener('message',message);window.removeEventListener('keydown',escape);window.removeEventListener('online',refresh);window.removeEventListener('offline',offline)};
 },[db]);
 return <div role="dialog" aria-modal="true" aria-label="Live Showcase" style={{position:'fixed',inset:0,zIndex:99999,background:'#071725'}}><iframe ref={frame} onLoad={()=>loaded.current()} title="CalfManager Live Showcase" sandbox="allow-scripts" allow="fullscreen" allowFullScreen srcDoc={html.replace('__LOGO__',new URL(logo,location.href).href)} style={{width:'100%',height:'100%',border:0}}/></div>;
}
