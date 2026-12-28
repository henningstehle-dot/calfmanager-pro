import {ChevronsUpDown as Chevrons382} from 'lucide-react'
import {ChevronDown as Arrow381} from 'lucide-react'
import {Trial3612} from './Trial3612'
import {Care3610,useVisit3610} from './Care3610'
import {Finance365} from './Finance365'
import {Summary364,Filters364,match364} from './Tariff364'
import {Portal363} from './Portal363'
import {FileText as PortalIcon363} from 'lucide-react'
import {useAdmin362,Notices362,Farm362,Badge362,Tools362} from './Admin362'
import {eventIndex} from './index3528'
import {checkStock,duplicate,birthIssue} from './check3527'
import {useList23,Filters23,Back23} from './list3523'
import {Save22,feedback22,reason22,once19,explain19,date19,Top19} from './quality3519'
import {ask18,leave18,saved18} from './dialog3518'
import {Safe16} from './safe3516'
import {MonitorPanel,UsageCell,type MonitorData} from './monitor3514';
import {SyncStatus,SyncReport,report,type Issue} from './sync3513';
import {Feedback,LoadingShell,ReleasePanel} from './release3512';
import {EmergencySwitch, LoginFilm} from './access3511';
import {AreaMap} from './area-map';
import {AdminDeleteDialog,type DeletePreview,type DeleteFarm} from './admin-delete-dialog';
import {AdminMetrics,AdminActivity,AdminAnalytics,AdminSystem,type Metrics348} from './admin348';
import {roundFeedingPortion,weaningLiters,weaningLabel,type Weaning} from './weaning-model';
import {BoxDragHandle} from './box-drag';
import { healthPercentages } from './dashboard-model';
import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient, type User} from '@supabase/supabase-js';
import {ArrowLeft, LayoutDashboard, Warehouse, HeartPulse, ClipboardList, Users, Settings, LogOut, Plus, Search, Menu, X, Shield, Milk, Scale, Trash2, Eye, Download, RefreshCw, UserRound, Camera} from 'lucide-react';
import './style.css';
import './design340.css';
import './feeding381.css';
import './move382.css';
import './security3515.css'
import './comfort3518.css'
import {Account15,Password15,Maintenance,WindowHint,Factor} from './security3515'
import './release3512.css';
import './quality3519.css'
import './access3524.css'
import {groupKeys24,profileKeys24} from './access3524'
import schwarzbunt from './assets/schwarzbunt.webp';
import fleckvieh from './assets/fleckvieh.webp';
import braunvieh from './assets/braunvieh.webp';
import jersey from './assets/jersey.webp';
import { cachedLegacyTasks, CalfTaskAssignments, CalfTaskButton, countDueTasks, dateInFarmTime, GroupTaskButton, TaskOverview, TaskTemplateSettings, useFarmTasks, type FarmTask, type FarmTasks } from './tasks';
import { MatCalculatorButton, MatSettings } from './mat';
// Mobile Web-App: Mehrfinger-Zoom und Safari-Gesten unterbinden.
// Einfingriges Scrollen und die normale Bedienung bleiben erhalten.
if (typeof document !== 'undefined') {
  const blockMultiTouchZoom = (event: TouchEvent) => {
    if (event.touches.length > 1 && event.cancelable) event.preventDefault();
  };
  document.addEventListener('touchmove', blockMultiTouchZoom, {passive: false});
  for (const name of ['gesturestart', 'gesturechange'] as const) {
    document.addEventListener(name, (event: Event) => {
      if (event.cancelable) event.preventDefault();
    }, {passive: false});
  }
}

import {saveSnapshot,readSnapshot,addWeight,removeWeight,pendingWeights,type PendingWeight} from './offline';
import brandLogo from './assets/cman-original.webp';
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const db=url&&key?createClient(url,key):null;
const offlineIdentityKey='calfmanager-offline-identity-v2';
type OfflineIdentity={user:User;expiresAt:number;admin:boolean;verifiedAt:number};
function offlineIdentity():OfflineIdentity|null{try{const raw=localStorage.getItem(offlineIdentityKey);if(!raw)return null;const value=JSON.parse(raw) as OfflineIdentity;return value.user?.id&&value.expiresAt>Date.now()&&value.verifiedAt>Date.now()-24*60*60*1000?value:null}catch{return null}}
function cacheOfflineIdentity(user:User,expiresAt:number,admin:boolean){if(expiresAt>Date.now())localStorage.setItem(offlineIdentityKey,JSON.stringify({user,expiresAt,admin,verifiedAt:Date.now()} satisfies OfflineIdentity))}

type Farm={id:string;name:string;street_address:string|null;postal_code:string|null;city:string|null};type Member={user_id:string;role:string;email:string;last_sign_in_at?:string|null};type Calf={weaning?:Weaning|null;birth_weight_kg?:number|null;id:string;farm_id:string;ear_tag:string;name:string|null;birth_date:string;sex:string;breed:string|null;status:string;notes:string|null;mother_reference?:string|null;box_id?:string|null;health_status?:string|null;milk_curve_id?:string|null;archived_at?:string|null;archive_reason?:string|null};
type HealthStatus='green'|'yellow'|'red';
type FeedingRound='morning'|'noon'|'evening';
type RecordRow={id:string;calf_id:string;event_date:string;kind:string;details:string;weight_kg:number|null;milk_liters?:number|null;task_status?:string|null;due_date?:string|null;priority?:string|null;completed_at?:string|null;completed_by_name?:string|null};
type FarmLocation={created_at?:string;id:string;name:string;street_address:string|null;postal_code:string|null;city:string|null};

type AdminUser={id:string;first_name?:string;last_name?:string;public_id?:number;email:string;created_at:string;last_sign_in_at:string|null;blocked:boolean;farms:number};type AdminFarm={id:string;name:string;street_address?:string|null;postal_code?:string|null;city?:string|null;created_at:string;calves:number;members:number};type AdminFarmMember={user_id:string;first_name:string;last_name:string;email:string;role:string;public_id:number|null};
type Invite={id:string;email:string;status:string;expires_at:string};
function growth(events:RecordRow[],id:string){const w=events.filter(e=>e.calf_id===id&&e.kind==='weight'&&e.weight_kg!=null&&e.weight_kg>0).sort((a,b)=>b.event_date.localeCompare(a.event_date)||b.id.localeCompare(a.id));const last=w[0];const prior=w.find(x=>x.event_date<last?.event_date);if(!last)return {last:null,adg:null,days:null};if(!prior)return {last,adg:null,days:null};const days=Math.round((Date.parse(last.event_date+'T12:00:00Z')-Date.parse(prior.event_date+'T12:00:00Z'))/86400000);return {last,adg:days>0?Math.round(((last.weight_kg??0)-(prior.weight_kg??0))*1000/days):null,days};}
/** Practical portions are rounded individually before box and farm totals are added. */
function daysSince(date:string){return Math.floor((Date.now()-Date.parse(date+'T12:00:00Z'))/86400000)}
function nextEarTag(tags:string[]):string {const last=tags.filter(x=>/\d+$/.test(x)).slice(-1)[0];if(!last)return '';const m=last.match(/^(.*?)(\d+)$/);if(!m)return '';const n=(BigInt(m[2])+1n).toString();return m[1]+n.padStart(m[2].length,'0')}
const CalfIcon = (({size=24,strokeWidth=2,...props}:React.ComponentProps<typeof Warehouse>) => <svg {...props} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7C4 3 2 4 2 7c0 3 3 4 5 3m10-3c3-4 5-3 5 0 0 3-3 4-5 3M7 6c2-2 8-2 10 0l1 8c0 5-3 7-6 7s-6-2-6-7z"/><rect x="8" y="14" width="8" height="5" rx="2.5"/><path d="M9 10h.01M15 10h.01M10 16.5h.01M14 16.5h.01"/></svg>) as typeof Warehouse;
const tabs=[['Dashboard',LayoutDashboard],['Kälber',CalfIcon],['Fütterung',Milk],['Stallübersicht',Warehouse],['Aufgaben',ClipboardList],['Team',Users],['Einstellungen',Settings]] as const;
const breedImages: Record<string,string> = {Schwarzbunt:schwarzbunt,Fleckvieh:fleckvieh,Braunvieh:braunvieh,Jersey:jersey};
function BreedPortrait({breed}:{breed?:string|null}){const normalized=(breed??'').trim().toLowerCase().replace(/[^a-z]/g,'');const src=normalized.includes('holstein')||normalized==='schwarzbunt'?schwarzbunt:Object.entries(breedImages).find(([name])=>name.toLowerCase()===normalized)?.[1];return src?<img className="breed-portrait" src={src} loading="lazy" decoding="async" alt={breed??''}/>:<span className="breed-portrait breed-placeholder"><CalfIcon size={32}/></span>}
const LiveShowcase=React.lazy(()=>import('./showcase/LiveShowcase'));
function App(){const [status369,setStatus369]=useState('all');const [showcase,setShowcase]=useState(false);const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[mode,setMode]=useState<'login'|'register'>('login'),[regFirst,setRegFirst]=useState(''),[regFarmName,setRegFarmName]=useState(''),[regLast,setRegLast]=useState(''),[regStreet,setRegStreet]=useState(''),[regZip,setRegZip]=useState(''),[regCity,setRegCity]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[message,setMessage]=useState(''),[farms,setFarms]=useState<Farm[]>([]),[farm,setFarm]=useState<Farm|null>(null),[calves,setCalves]=useState<Calf[]>([]),[events,setEvents]=useState<RecordRow[]>([]),[members,setMembers]=useState<Member[]>([]),[page,setPage]=useState('Dashboard'),[taskView,setTaskView]=useState('list'),[stallView,setStallView]=useState(''),[stallFilter,setStallFilter]=useState('all'),[moveFocus,setMoveFocus]=useState<string|null>(null),[reminderFocus,setReminderFocus]=useState<{id:string;table:HealthTable;farmId:string}|null>(null),[stallBoxFocus,setStallBoxFocus]=useState<string|null>(null),[settingsView,setSettingsView]=useState(''),[sidebar,setSidebar]=useState(false),[showCalf,setShowCalf]=useState(false),[showEvent,setShowEvent]=useState(false),[selected,setSelected]=useState<Calf|null>(null),[liveSearch,setLiveSearch]=useState(''),[farmName,setFarmName]=useState(''),[newStreet,setNewStreet]=useState(''),[newZip,setNewZip]=useState(''),[newCity,setNewCity]=useState(''),[inviteEmail,setInviteEmail]=useState(''),[isAdmin,setIsAdmin]=useState(false),[busy,setBusy]=useState(false),[statusFilter,setStatusFilter]=useState('active'),[liveSort,setLiveSort]=useState<'newest'|'oldest'|'ear'|'name'>('newest'),[detail,setDetail]=useState<Calf|null>(null),[adminStats,setAdminStats]=useState<{farms:number;users:number;calves:number;new_users_30d?:number}|null>(null),[adminUsers,setAdminUsers]=useState<AdminUser[]>([]),[adminFarms,setAdminFarms]=useState<AdminFarm[]>([]),[farmLocations,setFarmLocations]=useState<FarmLocation[]>([]),[adminView,setAdminView]=useState<'overview'|'users'|'farms'|'system'|'finance'>('overview'),[adminFarmDetail,setAdminFarmDetail]=useState<string|null>(null),[adminFarmMembers,setAdminFarmMembers]=useState<AdminFarmMember[]>([]),[myPublicId,setMyPublicId]=useState<number|null>(null),[showAccount,setShowAccount]=useState(false),[profileFirst,setProfileFirst]=useState(''),[profileLast,setProfileLast]=useState(''),[profileEmail,setProfileEmail]=useState(''),[profilePassword,setProfilePassword]=useState(''),[profilePasswordRepeat,setProfilePasswordRepeat]=useState(''),[profileBusy,setProfileBusy]=useState(false),[profileNotice,setProfileNotice]=useState(''); 
const [deletePreview,setDeletePreview]=useState<DeletePreview|null>(null);
const [calfMilkCurves,setCalfMilkCurves]=useState<{id:string;name:string}[]>([]);
const [invites,setInvites]=useState<Invite[]>([]),[minGain,setMinGain]=useState(700),[inviteToken,setInviteToken]=useState(()=>{const token=new URLSearchParams(window.location.search).get('invite')||sessionStorage.getItem('calfmanager-pending-invite')||'';if(token)sessionStorage.setItem('calfmanager-pending-invite',token);return token}),[inviting,setInviting]=useState(false);
const lastReceipt=useRef({key:'',time:0});
const [issues,setIssues]=useState<Issue[]>([])
function issue(code:Issue,failed:boolean){
 setIssues(old=>failed?(old.includes(code)?old:[...old,code]):old.filter(x=>x!==code))
 if(failed&&db)report(db,code)
}
const [online,setOnline]=useState(navigator.onLine),[pending,setPending]=useState<PendingWeight[]>([]),[syncing,setSyncing]=useState(false),[lastCached,setLastCached]=useState<number|null>(null);
useEffect(()=>{if(page!=='Stallübersicht'){setStallView('');setMoveFocus(null)}if(page!=='Aufgaben'){setReminderFocus(null);setTaskView('list')};if(page!=='Einstellungen')setSettingsView('')},[page]);
useEffect(()=>{setStallView('');setSettingsView('');setStallBoxFocus(null);setTaskView('list');setReminderFocus(null)},[farm?.id]);
useEffect(()=>{if(stallView==='boxes'&&stallBoxFocus!==null){document.getElementById('stall-box-'+stallBoxFocus)?.scrollIntoView({block:'start'});setStallBoxFocus(null)}},[stallView,stallBoxFocus]);
const [milkChoice,setMilkChoice]=useState('');
useEffect(()=>{setMilkChoice(selected?.milk_curve_id??'')},[showCalf,selected?.id,selected?.milk_curve_id]);
useEffect(()=>{setCalfMilkCurves([]);if(!db||!farm||!showCalf||!online)return;let active=true;void db.from('farm_milk_curves').select('id,name').eq('farm_id',farm.id).order('name').then(({data,error})=>{if(active&&!error)setCalfMilkCurves((data??[]) as {id:string;name:string}[])});return()=>{active=false}},[farm?.id,online,showCalf]);
const tasks = useFarmTasks(isAdmin ? null : db, farm?.id, online, user?.id);
const offlineTasks = !online && !tasks.available ? cachedLegacyTasks(events, calves.filter(calf=>calf.farm_id===farm?.id), dateInFarmTime()) : [];
const dueTaskCount = countDueTasks(tasks.available ? tasks.rows.filter(r=>r.source!=='farm'||!tasks.farmCounts) : offlineTasks)+(tasks.farmCounts?.today??0)+(tasks.farmCounts?.overdue??0);
const sessionScope = user && farm ? `${user.id}:${farm.id}` : '';
const [bestandState,setBestandState]=useState<{scope:string;ready:boolean;error:boolean;at:number|null}>({scope:"",ready:false,error:false,at:null});
const bestand=bestandState.scope===sessionScope?bestandState:null;
const farmRequest29=useRef(0)
const currentUser29=useRef(user?.id)
currentUser29.current=user?.id
const activeScope = useRef(sessionScope);
activeScope.current = sessionScope;
const latestDataRequest = useRef(0);
const loadedDataScope = useRef('');
const [boxReadError,setBoxReadError]=useState(false);
const [boxScope27,setBoxScope27]=useState('')
const boxRequest=useRef(0);
const [blockedSend,setBlockedSend]=useState(false);
const [retryAt,setRetryAt]=useState(0);
const [retryCycle,setRetryCycle]=useState(0);
const attempts21=useRef(0);
const weightSyncScopes = useRef(new Map<string, {requested: boolean}>());

useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
const [gate15,setGate15]=useState('')
function gateFail15(e:{code?:string;message?:string}|null){
 if(e?.message==='CM_MFA_REQUIRED')setGate15('mfa')
 else if(e?.code==='PT503')setGate15(e.message||'Wartung läuft')
 else if(e?.code==='PT423')void disconnect3511()
 else return false
 return true
}
const [roleReady,setRoleReady]=useState(false);
const [usageNotice,setUsageNotice]=useState("");
const [monitor14,setMonitor14]=useState<MonitorData|null>(null);
const [metrics348,setMetrics348]=useState<Metrics348|null>(null),[metricsError,setMetricsError]=useState(""),[adminSearch,setAdminSearch]=useState(''),[mapLarge,setMapLarge]=useState(false);
useEffect(()=>{if(!db||!user||!roleReady||isAdmin||!online)return;let lastAction=Date.now(),lastTick=Date.now();const action=()=>{const now=Date.now();if(now-lastAction>120000)lastTick=now;lastAction=now};const tick=()=>{const now=Date.now(),start=lastTick;lastTick=now;if(document.visibilityState!=='visible'||now-start>25000||Math.min(now,lastAction+120000)<=start)return;const w=window.innerWidth;void Promise.resolve(db!.rpc('record_usage_358',{p_device:w<600?'Smartphone':w<1100?'Tablet':'Desktop',p_installed:matchMedia('(display-mode: standalone)').matches||(navigator as any).standalone===true,p_version:'3.8.2',p_start:new Date(start).toISOString(),p_end:new Date(Math.min(now,lastAction+120000)).toISOString()})).then(({error})=>{setUsageNotice(error?.message??'')}).catch((e:unknown)=>setUsageNotice(String(e)));};const visibility=()=>{lastTick=Date.now();if(document.visibilityState==='visible')action()};const timer=setInterval(tick,15000);document.addEventListener('visibilitychange',visibility);window.addEventListener('pointerdown',action);window.addEventListener('keydown',action);window.addEventListener('scroll',action,true);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointerdown',action);window.removeEventListener('keydown',action);window.removeEventListener('scroll',action,true)}},[user?.id,roleReady,isAdmin,online]);
const translateAuthError=(message:string)=>{const m=message.toLowerCase();if(m.includes('invalid login credentials'))return 'E-Mail-Adresse oder Passwort ist nicht korrekt.';if(m.includes('email not confirmed'))return 'Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der Bestätigungsmail.';if(m.includes('email rate limit')||m.includes('over_email_send_rate_limit'))return 'Zu viele E-Mail-Anfragen. Bitte versuche es später erneut.';if(m.includes('user already registered'))return 'Für diese E-Mail-Adresse besteht bereits ein Benutzerkonto.';if(m.includes('password should be at least'))return 'Das Passwort ist zu kurz.';if(m.includes('failed to fetch')||m.includes('network'))return 'Keine Verbindung zum Server. Bitte überprüfe deine Internetverbindung.';return message};
const error=(e:unknown)=>{const detail=e instanceof Error?e.message:typeof e==='string'?e:(e&&typeof e==='object'&&'message' in e?String((e as {message:unknown}).message):'Unbekannter Fehler. Bitte erneut versuchen.');setMessage(translateAuthError(detail));};
async function disconnect3511(){
 localStorage.removeItem(offlineIdentityKey)
 setUser(null);setPassword('');setMode('login');setMessage('Zugang vorübergehend gesperrt. Bitte später erneut anmelden.')
 await db?.auth.signOut({scope:'local'})
}
useEffect(()=>{
 if(!db||!user)return
 const client=db
 let active=true,pending=false
 const check=async()=>{
   if(!navigator.onLine||document.hidden||pending)return
   pending=true
   try{
     const {error}=await client.rpc('cm_status_3511')
     if(active)gateFail15(error)
   }finally{pending=false}
 }
 const timer=setInterval(check,15000)
 window.addEventListener('online',check);document.addEventListener('visibilitychange',check)
 return ()=>{active=false;clearInterval(timer);window.removeEventListener('online',check);document.removeEventListener('visibilitychange',check)}
},[user?.id,isAdmin])
useEffect(()=>{if(!db){setLoading(false);return}let active=true;const cached=!navigator.onLine?offlineIdentity():null;if(cached){setUser(cached.user);setLoading(false)}else{db.auth.getSession().then(async({data,error})=>{if(!active)return;if(error||!data.session){setUser(null);setLoading(false);return}if(!navigator.onLine){const saved=offlineIdentity();setUser(saved?.user?.id===data.session.user.id?saved.user:null);setLoading(false);return}const result=await db.auth.getUser();if(!active)return;setUser(result.data.user??null);setLoading(false)}).catch(()=>{if(active){setUser(null);setLoading(false)}})}const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){active=false;farmRequest29.current++;setLoading(false);setShowAccount(false);setEmail('');setPassword('');setMode('login');localStorage.removeItem(offlineIdentityKey);setUser(null)}else if(navigator.onLine&&session?.user){setUser(session.user)}else if(!navigator.onLine){const saved=offlineIdentity();if(saved)setUser(saved.user)}if(event==='PASSWORD_RECOVERY'){setProfileFirst(String(session?.user?.user_metadata?.first_name??''));setProfileLast(String(session?.user?.user_metadata?.last_name??''));setProfileEmail(session?.user?.email??'');setProfilePassword('');setProfilePasswordRepeat('');setProfileNotice('Bitte lege jetzt dein neues Passwort fest und speichere es.');setShowAccount(true)}});return()=>{active=false;subscription.unsubscribe()}},[]);
React.useLayoutEffect(()=>{
 let cancelled=false;
 farmRequest29.current++
 setSidebar(false);setShowcase(false);setInviteEmail('');setMyPublicId(null)
 setAdminStats(null);setAdminUsers([]);setAdminFarms([]);setAdminFarmMembers([]);setAdminFarmDetail(null)
 setDeletePreview(null);setAdminSearch('');setMapLarge(false)
 setFarmName('');setNewStreet('');setNewZip('');setNewCity('')
 if(!user){
  setProfilePassword('');setProfilePasswordRepeat('');setProfileEmail('');setProfileFirst('');setProfileLast('')
  setRegFirst('');setRegLast('');setRegFarmName('');setRegStreet('');setRegZip('');setRegCity('')
 }else {setEmail('');setPassword('')}
 setGate15('');setRoleReady(false);
 setIsAdmin(false);
 setPage('Dashboard');
 setAdminView('overview');
 setMessage('');
 setFarm(null);
 setFarms([]);
 setCalves([]);
 setEvents([]);
 setMembers([]);setInvites([]);

 setFarmLocations([]);

 if(!db||!user){setRoleReady(true);return;}
 const client=db;
 if(!navigator.onLine){const cached=offlineIdentity();if(cached?.user.id===user.id){if(cached.admin){setGate15('Für die Administration ist eine Internetverbindung erforderlich.');return}setIsAdmin(cached.admin);setPage(cached.admin?'Administration':'Dashboard');setRoleReady(true);if(!cached.admin)void refreshFarms();}else{setMessage('Offline-Zugriff nicht verfügbar. Bitte einmal online anmelden.');setRoleReady(true)}return;}
 void (async()=>{
   const {data,error:roleError}=await client.rpc('is_platform_admin');
   if(cancelled)return;
   if(gateFail15(roleError))return
   if(roleError){setMessage('Benutzerrolle konnte nicht geladen werden: '+roleError.message);setRoleReady(true);return;}
   const admin=!!data;
   void client.rpc('cm_devices_3515').then(()=>{},()=>{});
   const session=await client.auth.getSession();
   if(cancelled||currentUser29.current!==user.id)return;
   if(session.data.session?.user.id!==user.id){localStorage.removeItem(offlineIdentityKey);setUser(null);setMode('login');setLoading(false);return}
   if(session.data.session?.expires_at)cacheOfflineIdentity(user,session.data.session.expires_at*1000,admin);
   setIsAdmin(admin);
   setPage(admin?'Administration':'Dashboard');
   setRoleReady(true);
   if(!admin)void refreshFarms();
 })();
 return()=>{cancelled=true};
},[user?.id]);
async function refreshFarms(){
 if(!db||!user||currentUser29.current!==user.id)return
 const seq=++farmRequest29.current
 const valid=()=>currentUser29.current===user.id&&farmRequest29.current===seq
 const readLocal=async()=>((await readSnapshot(user.id,'__farms__').catch(()=>undefined))?.calves??[]) as Farm[]
 let list:Farm[]
 if(!navigator.onLine)list=await readLocal()
 else{
  const {data,error:e}=await db.from('farms').select('id,name,street_address,postal_code,city').order('name')
  if(!valid())return
  if(e){
   list=await readLocal()
   if(!valid())return
   if(!list.length){error(e);return}
  }else{
   list=data??[]
   await saveSnapshot(user.id,'__farms__',list,[]).catch(()=>undefined)
  }
 }
 if(!valid())return
 setFarms(list)
 setFarm(current=>list.find(f=>f.id===current?.id)??list[0]??null)
}
const loggingOut29=useRef(false)
async function logout29(){
 if(!db||loggingOut29.current)return
 const warn=()=>{const text='Abmeldung nicht bestätigt. Bitte Verbindung prüfen und erneut abmelden.';setMessage(text);setProfileNotice(text)}
 if(!navigator.onLine){warn();return}
 loggingOut29.current=true
 try{
  const result=await db.auth.signOut()
  if(result.error)warn()
 }catch{warn()}finally{loggingOut29.current=false}
}
useEffect(()=>{if(!user||farms.length||isAdmin)return;const m=user.user_metadata??{};setFarmName(x=>x||String(m.stall_farm_name??''));setNewStreet(x=>x||String(m.stall_street??''));setNewZip(x=>x||String(m.stall_postal_code??''));setNewCity(x=>x||String(m.stall_city??''));},[user?.id,farms.length,isAdmin]);
React.useLayoutEffect(() => {
 setSelected(null);setBoxName('');setEditingBox(null);setEditBoxName('');setInviteEmail('')
 setMoveSource('');setMoveTarget('');setMoveSelected([]);setMoveFocus(null);setStallBoxFocus(null)
 setReminderFocus(null);setStallFilter('all');setScanNotice('');setScannedTag(null)
 loadedDataScope.current = '';
 setBoxScope27("");setBoxReadError(false);setBlockedSend(false);setRetryAt(0);attempts21.current=0;
 setCalves([]);setEvents([]);setMembers([]);setInvites([]);setPending([]);setIssues([]);setBoxes([]);setLastCached(null);setSyncing(false);
 setDetail(null);setShowCalf(false);setShowEvent(false);setMinGain(700);
 if (!db || !farm || !user) return;
 if(!navigator.onLine)void refreshData(false);
}, [sessionScope]);
useEffect(() => {
 if (!sessionScope) return;
 void refreshBoxes();
}, [sessionScope, online]);
useEffect(()=>{
 if(sessionScope&&online&&(page==='Team'||page==='Gewichte')) void refreshTeamSettings();
},[sessionScope,online,page]);
async function refreshBoxes() {
 if (!db || !farm || !user) return;
 const request=++boxRequest.current;
 const cacheKey = `__boxes__:${farm.id}`;
 if (navigator.onLine) {
  const {data, error: failure} = await db.from('farm_boxes').select('id,farm_id,name,kind,sort_order').eq('farm_id', farm.id).is('archived_at',null).abortSignal(AbortSignal.timeout(20000));
  if (activeScope.current !== sessionScope||request!==boxRequest.current) return;
  if(data?.some(row=>row.farm_id!==farm.id)){setBoxReadError(true);setBoxes([]);return}
  setBoxReadError(!!failure);
  if (!failure) {
   const sorted = (data ?? []).sort((a,b)=>(a.sort_order??Number.MAX_SAFE_INTEGER)-(b.sort_order??Number.MAX_SAFE_INTEGER)||a.name.localeCompare(b.name,'de',{numeric:true}));
   setBoxScope27(sessionScope);setBoxes(sorted);
   void saveSnapshot(user.id, cacheKey, sorted, []).catch(() => undefined);
   return;
  }
  error(failure);
 }
 const cached = await readSnapshot(user.id, cacheKey).catch(() => undefined);
 if (cached && request===boxRequest.current && activeScope.current === sessionScope) setBoxes(cached.calves);
}
async function changeCalfBox(c:Calf,boxId:string){
 if(!db||!farm||busy||!navigator.onLine||c.status!=='active'||(c.box_id||'')===boxId)return;
 if(!await ask18(`1 Kalb: ${boxes.find(b=>b.id===c.box_id)?.name||'Ohne Box'} → ${boxes.find(b=>b.id===boxId)?.name||'Ohne Box'}. Umstallen?`))return;
 setBusy(true);
 try{
  const {data,error:e}=await db.rpc('move_farm_calves_320',{p_farm_id:farm.id,p_calf_ids:[c.id],p_target_box_id:boxId||null,p_expected_source_box_id:c.box_id||null});
  if(e)throw e;
  if(Number(data)!==1)throw new Error('Boxenwechsel konnte nicht gespeichert werden.');
  setMessage('Boxenzuordnung gespeichert.');await refreshData();
 }catch(e){error(e)}finally{setBusy(false)}
}
async function addBox(e:React.FormEvent){e.preventDefault();if(!db||!farm||!owner||!boxName.trim())return;const {error:e2}=await db.from('farm_boxes').insert({farm_id:farm.id,name:boxName.trim(),kind:boxKind});if(e2)error(e2);else{saved18('.box-new-form343');setBoxName('');await refreshBoxes()}}
async function refreshTeamSettings(){
 if(!db||!farm||!navigator.onLine)return;
 if(page==='Gewichte'){
  const g=await db.from('farm_growth_settings').select('min_gain_g').eq('farm_id',farm.id).maybeSingle();
  if(activeScope.current===sessionScope&&!g.error)setMinGain(g.data?.min_gain_g??700);
  return;
 }
 const i=await db.rpc('list_farm_invitations',{p_farm_id:farm.id});
 if(activeScope.current===sessionScope&&!i.error)setInvites((i.data??[]) as Invite[]);
}
useEffect(()=>{if(!db||!user||!inviteToken||!roleReady||isAdmin)return;let cancelled=false;void (async()=>{const {error:e}=await db!.rpc('accept_farm_invitation',{p_token:inviteToken});if(cancelled)return;if(e)setMessage('Einladung konnte nicht angenommen werden: '+e.message);else{setMessage('Einladung angenommen. Willkommen im Team!');await refreshFarms()}setInviteToken('');sessionStorage.removeItem('calfmanager-pending-invite');const u=new URL(window.location.href);u.searchParams.delete('invite');window.history.replaceState({},'',u.pathname+u.search+u.hash)})();return()=>{cancelled=true}},[user?.id,roleReady,inviteToken,isAdmin]);
async function saveGrowthSetting(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db||!farm||!owner)return;const {error:e2}=await db.from('farm_growth_settings').upsert({farm_id:farm.id,min_gain_g:minGain},{onConflict:'farm_id'});setMessage(e2?e2.message:'Mindestzunahme gespeichert.');}
async function withdrawInvite(id:string){if(!db||!farm||!await ask18('Einladung widerrufen?'))return;const {error:e}=await db.rpc('revoke_farm_invitation',{p_invitation_id:id});if(e)error(e);else await refreshTeamSettings()}
async function transferOwner(id:string){if(!db||!farm||!owner||!await ask18('Betriebsleitung wirklich übertragen? Du wirst anschließend Mitarbeiter.'))return;const {error:e}=await db.rpc('transfer_farm_ownership',{p_farm_id:farm.id,p_new_owner:id});if(e)error(e);else{setMessage('Betriebsleitung übertragen.');await refreshData()}}
async function refreshData(refreshTasks = true) {
 if (!db || !farm || !user || activeScope.current !== sessionScope) return;
 const uid = user.id;
 const fid = farm.id;
 const request = ++latestDataRequest.current;
 const isCurrent = () => activeScope.current === sessionScope && latestDataRequest.current === request;
 if (refreshTasks) void tasks.refresh();
 try {
  const [snapshot, weights] = await Promise.all([(!navigator.onLine || loadedDataScope.current!==sessionScope)?readSnapshot(uid, fid):undefined, pendingWeights(uid, fid)]);
  if (!isCurrent()) return;
  if (snapshot && (!navigator.onLine || loadedDataScope.current !== sessionScope)) {
   setCalves(snapshot.calves.filter(row=>row.farm_id===fid));
   setEvents(snapshot.events);
   setLastCached(snapshot.savedAt);
   setBestandState({scope:sessionScope,ready:true,error:false,at:snapshot.savedAt});
  }
  setPending(weights);issue("QUEUE",false);
 } catch (failure) {
  if(isCurrent())issue('QUEUE',true);
  console.warn('Offline-Speicher nicht verfügbar', failure);
 }
 if (!isCurrent() || !navigator.onLine) return;
 const [c, r, m] = await Promise.all([
  db.from('calves').select('*').eq('farm_id', fid).order('created_at', {ascending: false}).abortSignal(AbortSignal.timeout(20000)),
  db.from('calf_events').select('id,farm_id,calf_id,event_date,kind,details,weight_kg,milk_liters,task_status,priority,due_date').eq('farm_id', fid).order('event_date', {ascending: false}).abortSignal(AbortSignal.timeout(20000)),
  db.rpc('list_farm_members', {p_farm_id: fid}).abortSignal(AbortSignal.timeout(20000)),
 ]);
 if (!isCurrent()) return;
 if(c.data?.some(row=>row.farm_id!==fid)||r.data?.some(row=>row.farm_id!==fid)){
  issue('READ',true);setMessage('Betriebszuordnung unklar. Die neue Datenlieferung wurde verworfen.');return
 }
 issue("READ",!!(c.error||r.error||m.error));
 if (c.error) { error(c.error); setBestandState(prev=>({scope:sessionScope,ready:prev.scope===sessionScope&&prev.ready,error:true,at:prev.scope===sessionScope?prev.at:null})); } else {setCalves(c.data ?? []);setBestandState({scope:sessionScope,ready:true,error:false,at:Date.now()});}
 if (r.error) error(r.error); else setEvents(r.data ?? []);
 if (m.error) error(m.error); else setMembers(m.data ?? []);
 if (!c.error && !r.error) {
  loadedDataScope.current = sessionScope;
  try {
   await saveSnapshot(uid, fid, (c.data ?? []).filter(calf => calf.status === 'active'), r.data ?? []);
   if (isCurrent()){
    issue("CACHE",false);setLastCached(Date.now());
    if(!m.error&&(lastReceipt.current.key!==sessionScope||Date.now()-lastReceipt.current.time>60000)){
     lastReceipt.current={key:sessionScope,time:Date.now()}
     void db.rpc('cm_synced_3514').then(()=>{},()=>{})
    }
   }
  } catch (failure) {
   if(isCurrent())issue('CACHE',true);
   console.warn('Offline-Cache konnte nicht gespeichert werden', failure);
  }
 }
}
async function auth(e:React.FormEvent){e.preventDefault();if(!db)return;if(mode==='register'&&(!regFirst.trim()||!regLast.trim()||!regFarmName.trim()||!regStreet.trim()||!regCity.trim()||!/^[0-9]{5}$/.test(regZip.trim()))){setMessage('Bitte Vorname, Nachname und vollständige Stalladresse angeben.');return;}setBusy(true);setMessage('');const result=mode==='login'?await db.auth.signInWithPassword({email,password}):await db.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/calfmanager-pro/',data:{first_name:regFirst.trim(),last_name:regLast.trim(),stall_farm_name:regFarmName.trim(),stall_street:regStreet.trim(),stall_postal_code:regZip.trim(),stall_city:regCity.trim()}}});setBusy(false);if(result.error?.message.includes('vorübergehend gesperrt'))setMessage('Zugang vorübergehend gesperrt. Bitte später erneut anmelden.');else if(result.error)error(result.error);else if(mode==='register')setMessage('Registrierung erfolgreich. Bitte bestätige ggf. deine E-Mail-Adresse.')}
async function createFarm(e:React.FormEvent){
 e.preventDefault();if(!db||busy)return;
 const name=farmName.trim(),street=newStreet.trim(),zip=newZip.trim(),city=newCity.trim();
 if(!name||!street||!city||!/^[0-9]{5}$/.test(zip)){setMessage('Bitte Betriebsname, Straße und Hausnummer, fünfstellige PLZ und Ort vollständig eingeben.');return;}
 setBusy(true);setMessage('');
 try{
  const {error:e2}=await db.rpc('create_farm_with_address',{p_name:name,p_street_address:street,p_postal_code:zip,p_city:city});
  if(e2)throw e2;
  saved18('.create18');setFarmName('');setNewStreet('');setNewZip('');setNewCity('');await refreshFarms();setMessage('Betrieb mit vollständiger Adresse angelegt.');
 }catch(e){error(e)}finally{setBusy(false)}
}
async function saveFarmSettings(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();
 if(!db||!farm||!owner||busy)return;
 const form=e.currentTarget;
 const fd=new FormData(form);
 const name=String(fd.get('farm_name')??'').trim();
 const street_address=String(fd.get('street_address')??'').trim();
 const postal_code=String(fd.get('postal_code')??'').trim();
 const city=String(fd.get('city')??'').trim();
 if(!name){setMessage('Bitte einen Betriebsnamen eingeben.');return;}
 if(!street_address||!city||!/^[0-9]{5}$/.test(postal_code)){setMessage('Straße und Hausnummer, fünfstellige Postleitzahl und Ort sind Pflichtfelder.');return;}
 setBusy(true);setMessage('');
 try{
  const {data,error:e2}=await db.from('farms').update({name,street_address:street_address||null,postal_code:postal_code||null,city:city||null}).eq('id',farm.id).select('id,name,street_address,postal_code,city').single();
  if(e2)throw e2;
  setFarm(data);setFarms(current=>current.map(f=>f.id===data.id?data:f));
  saved18('.farm-settings-form:not(.create18)');feedback22(form,'Betriebsdaten gespeichert.','success');
 }catch(e){feedback22(form,reason22(e))}finally{setBusy(false)}
}
const [healthFilter,setHealthFilter]=useState<string>('all');
const [boxes,setBoxes]=useState<{id:string;name:string;kind:string;sort_order?:number|null}[]>([]),[boxName,setBoxName]=useState(''),[boxKind,setBoxKind]=useState('single');
const today27=dateInFarmTime()
const audit27=React.useMemo(()=>page==='Kälber'&&farm&&online&&bestand?.ready&&!bestand.error&&!issues.includes('READ')&&loadedDataScope.current===sessionScope?
 checkStock(farm.id,calves,boxScope27===sessionScope&&!boxReadError?boxes:null,events,today27):null,
 [page,farm,online,bestand,issues,sessionScope,calves,boxScope27,boxReadError,boxes,events,today27])
const archive23=statusFilter==='archived'
const [archiveSearch,setArchiveSearch]=useState('')
const [archiveSort,setArchiveSort]=useState<typeof liveSort>('newest')
const [search,setSearch]=archive23?[archiveSearch,setArchiveSearch] as const:[liveSearch,setLiveSearch] as const
const [calfSort,setCalfSort]=archive23?[archiveSort,setArchiveSort] as const:[liveSort,setLiveSort] as const
const list23=useList23(sessionScope,page==='Kälber',detail?.id,archive23)
React.useLayoutEffect(()=>{
 setLiveSearch('');setArchiveSearch('');setStatusFilter('active');setHealthFilter('all')
 setLiveSort('newest');setArchiveSort('newest')
},[sessionScope])
function reset23(){
 setSearch('');setCalfSort('newest')
 if(!archive23)setHealthFilter('all')
 document.getElementById('calf-search23')?.focus({preventScroll:true})
}


const [moveSource,setMoveSource]=useState(''),[moveTarget,setMoveTarget]=useState(''),[moveSelected,setMoveSelected]=useState<string[]>([]);
async function moveCalvesTogether(){
 if(!db||!farm||busy||!navigator.onLine)return;
 const ids=moveSelected.filter(id=>calves.some(c=>c.id===id&&c.status==='active'&&(c.box_id||'')===moveSource));
 if(!ids.length){setMessage('Bitte mindestens ein aktives Kalb auswählen.');return}
 if(moveSource===moveTarget){setMessage('Quell- und Zielbox müssen verschieden sein.');return}
 const sourceName=boxes.find(b=>b.id===moveSource)?.name||'Ohne Box';
 const targetName=boxes.find(b=>b.id===moveTarget)?.name||'Ohne Box';
 if(!await ask18(`${ids.length} ${ids.length===1?'Kalb':'Kälber'} von „${sourceName}“ nach „${targetName}“ umstallen? Bereits vorhandene Kälber bleiben in der Zielbox.`))return;
 setBusy(true);
 try{
  const {data,error:e}=await db.rpc('move_farm_calves_320',{p_farm_id:farm.id,p_calf_ids:ids,p_target_box_id:moveTarget||null,p_expected_source_box_id:moveSource||null});
  if(e)throw e;
  setMessage(`${data} ${Number(data)===1?"Kalb":"Kälber"} umgestallt. Die Standortwechsel wurden dokumentiert.`);
  setMoveSelected([]);await refreshData();
 }catch(e){error(e)}finally{setBusy(false)}
}
const [editingBox,setEditingBox]=useState<string|null>(null),[editBoxName,setEditBoxName]=useState(''),[editBoxKind,setEditBoxKind]=useState('single');
const [boxSaving,setBoxSaving]=useState(false);
async function reorderBox(source:string,target:string){
 if(!db||!farm||!owner||!online||boxSaving||source===target)return;
 const ids=boxes.map(b=>b.id), from=ids.indexOf(source), to=ids.indexOf(target);
 if(from<0||to<0)return; ids.splice(from,1);ids.splice(to,0,source);
 setBoxSaving(true);try{const {error:e}=await db.rpc('reorder_farm_boxes_343',{p_farm_id:farm.id,p_ids:ids});if(e)error(e);else await refreshBoxes();}finally{setBoxSaving(false)}
}
async function archiveBox(id:string,name:string){
 if(!db||!farm||!owner||!online||boxSaving)return;
 if(!await ask18(`Box „${name}“ entfernen? Historische Zuordnungen bleiben erhalten.`))return;
 setBoxSaving(true);try{const {error:e}=await db.rpc('archive_farm_box_343',{p_farm_id:farm.id,p_box_id:id});if(e)error(e);else{setEditingBox(null);await refreshBoxes();setMessage('Box entfernt.')}}finally{setBoxSaving(false)}
}
async function updateBox(e:React.FormEvent){e.preventDefault();if(!db||!farm||!owner||!editingBox)return;const count=calves.filter(c=>c.box_id===editingBox&&c.status==='active').length;if(editBoxKind==='single'&&count>1){setMessage('Einzelbucht nicht möglich: Bitte zuerst die überzähligen Kälber umsetzen.');return}const {error:e2}=await db.from('farm_boxes').update({name:editBoxName.trim(),kind:editBoxKind}).eq('id',editingBox).eq('farm_id',farm.id);if(e2)error(e2);else{setEditingBox(null);await refreshBoxes();setMessage('Box gespeichert.')}}
const [ocrMode,setOcrMode]=useState<'local'|'online'>('local');
const [scanBusy,setScanBusy]=useState(false),[scannedTag,setScannedTag]=useState<string|null>(null),[scanNotice,setScanNotice]=useState('');
async function scanEarTag(file:File|null){
 if(!file)return;
 setScanBusy(true);setScanNotice(ocrMode==='online'?'Bild wird zur Online-Texterkennung übertragen …':'Lokale OCR wird vorbereitet …');
 try{
  let raw='';
  if(ocrMode==='online'){
   if(!navigator.onLine)throw new Error('Online-Erkennung benötigt eine Internetverbindung.');
   if(file.size>5*1024*1024)throw new Error('Bild ist zu groß (maximal 5 MB).');
   const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.onerror=()=>reject(new Error('Bild konnte nicht gelesen werden.'));reader.readAsDataURL(file)});
   if(!db)throw new Error('Supabase nicht verfügbar.');
   const {data,error:ocrError}=await db.functions.invoke('recognize-ear-tag',{body:{image_base64:base64}});
   if(ocrError)throw ocrError;
   raw=String(data?.text||'').toUpperCase().replace(/[\r\n]+/g,' ');
  }else{
  // Tesseract caches its language data in IndexedDB for subsequent offline use.
  const {createWorker}=await import('tesseract.js');
  const worker=await createWorker('eng',1,{cacheMethod:'write'});
  try{
   await worker.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ',preserve_interword_spaces:'1'});
   const result=await worker.recognize(file);
   raw=result.data.text.toUpperCase().replace(/[\r\n]+/g,' ');
  }finally{await worker.terminate()}
  }
   const candidates=[...raw.matchAll(/(?:DE[\s-]*)?(?:[0-9][\s-]*){10,15}/g)].map(x=>x[0].replace(/[^A-Z0-9]/g,''));
   const tag=candidates.find(x=>/^(?:DE)?[0-9]{10,15}$/.test(x));
   if(!tag){setScanNotice('Keine eindeutige Nummer erkannt. Bitte Ohrmarke besser ausleuchten oder die Nummer manuell eingeben.');return}
   setScannedTag(tag);
   const duplicate=calves.some(c=>c.ear_tag.replace(/[^A-Z0-9]/gi,'').toUpperCase()===tag&&c.id!==selected?.id);
   setScanNotice(duplicate?'Achtung: Diese Ohrmarkennummer ist im Betrieb bereits vorhanden.':'Nummer erkannt: '+tag+'. Bitte unbedingt mit der Ohrmarke vergleichen und bei Bedarf korrigieren.');
 }catch(err){console.warn('Ohrmarken-OCR:',err);setScanNotice(err instanceof Error?err.message:'Texterkennung nicht verfügbar. Bitte Nummer manuell eingeben.');}
 finally{setScanBusy(false)}
}
async function setCalfHealth(calf:Calf,next:HealthStatus,round?:FeedingRound){
 if(!db||!farm||!navigator.onLine)throw new Error('Gesundheitsstatus kann derzeit nur online geändert werden.');
 if(calf.farm_id!==farm.id||calf.status!=='active'||activeScope.current!==sessionScope)return;
 const previous=calf.health_status??null;
 if(next===(previous??'green'))return;
 let closeCases=false;
 if(next==='green'&&previous==='red'){
  if(!await ask18('Kalb auf Grün setzen? Bitte vorher sicherstellen, dass die Behandlung tatsächlich abgeschlossen ist.'))return;
  closeCases=await ask18('Auch alle offenen Krankheitsfälle dieses Kalbs als genesen abschließen? Die Dokumentation bleibt erhalten.','Fälle abschließen','Krankheitsfälle','Offen lassen');
 }
 const changedAt=new Date();
 const date=changedAt.toLocaleDateString('sv-SE');
 const target={farm_id:farm.id,calf_id:calf.id};
 const update=db.from('calves').update({health_status:next}).eq('id',calf.id).eq('farm_id',farm.id).eq('status','active');
 // A stale view must not overwrite a newer status or bypass the confirmation for red.
 const {data,error:saveError}=await (previous===null?update.is('health_status',null):update.eq('health_status',previous)).select('id').maybeSingle();
 if(saveError)throw new Error(saveError.message);
 if(!data){
  await refreshData();
  throw new Error('Die Ampel konnte nicht geändert werden. Bitte prüfe den aktuellen Kälberstatus und versuche es erneut.');
 }
 if(activeScope.current===sessionScope){
  latestDataRequest.current++;
  setCalves(current=>current.map(row=>row.id===calf.id&&row.farm_id===farm.id?{...row,health_status:next}:row));
 }
 const warnings:string[]=[];
 try{
  if(round){
   // The first documented status is the snapshot for this calf, date and round.
   const {error:roundError}=await db.from('calf_feeding_rounds').upsert({
    ...target,feeding_date:date,round,status:next,updated_at:changedAt.toISOString(),
   },{onConflict:'farm_id,calf_id,feeding_date,round',ignoreDuplicates:true});
   if(roundError)warnings.push('Fütterungsrunde konnte nicht dokumentiert werden: '+roundError.message);
   if(next==='yellow'||next==='red'){
    const warning=await saveFeedingHealthTask(db,target,date,next);
    if(warning)warnings.push(warning);
   }
  }
  if(closeCases){
   const {error:caseError}=await db.from('calf_health_cases').update({status:'recovered',resolved_on:date}).eq('farm_id',farm.id).eq('calf_id',calf.id).in('status',['open','in_treatment']);
   if(caseError)warnings.push('Offene Krankheitsfälle konnten nicht abgeschlossen werden: '+caseError.message);
  }
  const label=next==='red'?'Rot – Behandlung erforderlich':next==='yellow'?'Gelb – Beobachtung':'Grün – unauffällig';
  const {error:eventError}=await db.from('calf_events').insert({...target,event_date:date,kind:'health',details:'Gesundheitsampel manuell geändert: '+label+' · '+changedAt.toISOString()+' · Mitarbeiter: '+(user?.email||user?.id||'unbekannt')});
  if(eventError)warnings.push('Historieneintrag fehlgeschlagen: '+eventError.message);
 }finally{
  await refreshData();
 }
 if(warnings.length)throw new Error('Ampel gespeichert. '+warnings.join(' '));
}
async function saveCalf(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db||!farm)return;const fd=new FormData(e.currentTarget);const tag=String(fd.get('ear_tag')).trim();const warn=(text:string)=>feedback22(e.currentTarget,text)
if(selected&&selected.farm_id!==farm.id)return warn('Bitte den Betrieb erneut auswählen.')
if(!tag)return warn('Bitte eine Ohrmarke eingeben.')
if(duplicate(calves,farm.id,tag,selected?.id))return warn('Diese Ohrmarkennummer ist im Betrieb bereits vorhanden.')
const invalid=birthIssue(String(fd.get('birth_date')||''),dateInFarmTime())
if(invalid)return warn(invalid)
const box=fd.get('box_id')
if(box&&!boxes.some(b=>b.id===box))return warn('Bitte die Box erneut auswählen.')
const item={farm_id:farm.id,...(!selected?{ear_tag:tag}:{}),name:String(fd.get('name')||'').trim()||null,birth_date:String(fd.get('birth_date')),birth_weight_kg:fd.get('birth_weight_kg')?Number(fd.get('birth_weight_kg')):null,sex:String(fd.get('sex')),breed:String(fd.get('breed')||'').trim()||null,mother_reference:String(fd.get('mother_reference')||'').trim()||null,box_id:String(fd.get('box_id')||'')||null,milk_curve_id:String(fd.get('milk_curve_id')||'')||null,status:String(fd.get('status')),notes:String(fd.get('notes')||'').trim()||null,...(fd.get('status')==='active'&&selected?.archived_at?{archived_at:null,archive_reason:null}:{})};const form=e.currentTarget;setBusy(true);try{const {data:savedCalf,error:e2}=selected?await db.from('calves').update(item).eq('farm_id',farm.id).eq('id',selected.id).select('id').single():await db.from('calves').insert(item).select('id').single();if(e2){feedback22(form,reason22(e2))}else{let planError='';if(!selected&&savedCalf?.id&&fd.get('treatment_template')){try{const planned=await schedule359(farm.id,[savedCalf.id],fd);if(planned.error)planError=planned.error.message}catch(err){planError=String(err)}}setShowCalf(false);setSelected(null);setMessage(planError?'Kalb gespeichert, Behandlung nicht geplant: '+planError:'Kalb gespeichert.');await refreshData()}}finally{setBusy(false)}}
async function toggleArchive(c:Calf){
 if(!db||!farm||busy)return;
 const restoring=c.status==='archived';
 if(!await ask18(restoring?`Kalb ${c.ear_tag} wieder aktivieren?`:`Tränkephase von ${c.ear_tag} abschließen und Kalb archivieren? Die gesamte Historie bleibt erhalten.`))return;
 setBusy(true);
 try{
  const next=restoring?'active':'archived';
  const payload=restoring?{status:next,archived_at:null,archive_reason:null}:{status:next,archived_at:new Date().toISOString(),archive_reason:'Tränkephase abgeschlossen'};
  const {data, error:e}=await db.from('calves').update(payload).eq('id',c.id).eq('farm_id',farm.id).select('id,status');
  if(e)throw e;
  if(!data||data.length!==1||data[0].status!==next)throw new Error('Die Änderung wurde nicht gespeichert. Bitte Betriebszugehörigkeit und Datenbankrichtlinien prüfen.');
  setDetail(null);
  setMessage(restoring?'Kalb wieder aktiviert.':'Kalb archiviert.');
  await refreshData();
 }catch(e){error(e)}finally{setBusy(false)}
}
async function syncWeights() {
 if (!db || !farm || !user || !navigator.onLine || activeScope.current !== sessionScope) return;
 const running = weightSyncScopes.current.get(sessionScope);
 if (running) { running.requested = true; return; }
 const isCurrent = () => activeScope.current === sessionScope;
 const sync = {requested: false};
 weightSyncScopes.current.set(sessionScope, sync);
 setSyncing(true);
 try {
  let failed=false,blocked=false;
  for (const w of await pendingWeights(user.id, farm.id)) {
   if (!isCurrent()) return;
   const {error: failure,status} = await db.from('calf_events').upsert({id:w.id,farm_id:w.farmId,calf_id:w.calfId,event_date:w.eventDate,kind:'weight',details:w.details,weight_kg:w.weightKg},{onConflict:'id',ignoreDuplicates:true}).abortSignal(AbortSignal.timeout(20000));
   if (failure) {
    failed=true;
    blocked=status>=400&&status<500&&![408,425,429].includes(status);
    break;
   }
   await removeWeight(w.id);
  }
  if(isCurrent()){setBlockedSend(blocked);issue("SEND",failed);await refreshData(false)}
 } catch (failure) {
  if (isCurrent()){issue("QUEUE",true);error(failure);await refreshData(false)}
 } finally {
  weightSyncScopes.current.delete(sessionScope);
  if (isCurrent()) {
   setSyncing(false);
   if (sync.requested) void syncWeights();
  }
 }
}
useEffect(()=>{if(!online||!user||!farm||isAdmin)return;void syncWeights()},[online,user?.id,farm?.id,isAdmin]);
const retryRead=issues.includes('READ');
const retrySend=issues.includes('SEND')&&!blockedSend;
const retryNeeded=retryRead||retrySend||boxReadError;
useEffect(()=>{
 if(!retryNeeded)attempts21.current=0;
 if(!sessionScope||!online||isAdmin||syncing||!retryNeeded){setRetryAt(0);return}
 const delay=Math.min(120000,3000*2**Math.min(6,attempts21.current));
 const due=performance.now()+delay;
 setRetryAt(Date.now()+delay);
 let stopped=false;
 let timer:number|undefined;
 const run=()=>{
  window.clearTimeout(timer);
  if(stopped||activeScope.current!==sessionScope||!navigator.onLine||document.hidden)return;
  if(performance.now()<due){timer=window.setTimeout(run,due-performance.now());return}
  stopped=true;
  attempts21.current++;
  setRetryAt(0);
  void Promise.all([boxReadError?refreshBoxes():null,retrySend?syncWeights():retryRead?refreshData(false):null])
   .finally(()=>{if(activeScope.current===sessionScope)setRetryCycle(n=>n+1)});
 };
 timer=window.setTimeout(run,delay);
 document.addEventListener('visibilitychange',run);
 return()=>{stopped=true;window.clearTimeout(timer);document.removeEventListener('visibilitychange',run)};
},[sessionScope,online,isAdmin,syncing,retryRead,retrySend,boxReadError,retryCycle]);
async function saveEvent(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db||!farm||!user)return;const fd=new FormData(e.currentTarget);const weight=String(fd.get('weight_kg')||'');const kind=page==='Gewichte'?'weight':'feeding';const calfId=String(fd.get('calf_id'));const date=String(fd.get('event_date'));const details=String(fd.get('details')||'');
if(kind==='weight'){
 const value=Number(weight);if(!Number.isFinite(value)||value<=0){setMessage('Bitte ein gültiges Gewicht größer als 0 eingeben.');return}
 const w:PendingWeight={id:crypto.randomUUID(),userId:user.id,farmId:farm.id,calfId,eventDate:date,weightKg:value,details,createdAt:Date.now()};
 try{await addWeight(w);setPending(await pendingWeights(user.id,farm.id));setShowEvent(false);setMessage('Gewicht lokal gespeichert – wartet auf Synchronisierung.');if(navigator.onLine)void syncWeights()}catch(err){error(err)}return;
}
if(!navigator.onLine){setMessage('Für diese Eintragsart wird eine Internetverbindung benötigt.');return}
setBusy(true);const {error:e2}=await db.from('calf_events').insert({farm_id:farm.id,calf_id:calfId,event_date:date,kind,details,weight_kg:weight?Number(weight):null,milk_liters:fd.get('milk_liters')?Number(fd.get('milk_liters')):null});setBusy(false);if(e2)error(e2);else{setShowEvent(false);setMessage('Eintrag gespeichert.');await refreshData()}}
async function removeEvent(id:string){if(!db||!farm)return;const item=events.find(e=>e.id===id);if(item?.details.startsWith('[BEHANDLUNG:')||item?.task_status==='done'){setMessage('Bestätigte Aufgaben und Behandlungsaufgaben können nicht über die Oberfläche gelöscht werden.');return;}if(!await ask18('Diesen Eintrag wirklich löschen?'))return;const {error:e}=await db.from('calf_events').delete().eq('id',id).eq('farm_id',farm.id);if(e)error(e);else{setMessage('Eintrag gelöscht.');await refreshData()}}
const [actors19,setActors19]=useState<Record<string,string>>({})
const adminRun19=useRef(0)
async function loadAdminStats(full=true){
 if(!db||!isAdmin)return;
 const generation=++adminRun19.current
 const [metrics,monitor]=await Promise.all([db.rpc('admin_metrics_358'),db.rpc('admin_monitor_3514')]);if(generation!==adminRun19.current)return;setMonitor14(monitor.error?null:monitor.data);setMetrics348(metrics.error?null:metrics.data);setMetricsError(metrics.error?.message??"");if(metrics.error)setMessage("Nutzungsstatistik: "+metrics.error.message);
 if(full===false)return;
 const [stats,users,farmsResult,exclusions,directory]=await Promise.all([db.rpc('platform_stats'),db.rpc('admin_list_users'),db.rpc('admin_list_farms'),db.rpc('admin_dashboard_exclusions'),db.rpc('admin_directory_244')]);
 if(generation!==adminRun19.current)return;
 const excludedUsers=new Set<string>(exclusions.error?[]:exclusions.data?.admin_user_ids??[]);
 const excludedFarms=new Set<string>(exclusions.error?[]:exclusions.data?.placeholder_farm_ids??[]);
 // Even without the optional migration, the signed-in administrator is not a regular user.
 if(user?.id)excludedUsers.add(user.id);
 const byUser=new Map<string,AdminUser>((directory.data?.users??[]).map((u:AdminUser)=>[u.id,u]))
 const byFarm=new Map<string,AdminFarm>((directory.data?.farms??[]).map((f:AdminFarm)=>[f.id,f]))
 if(!directory.error)setActors19(Object.fromEntries([...byUser].filter(([id])=>excludedUsers.has(id)).map(([id,u])=>[id,[u.first_name,u.last_name].filter(Boolean).join(' ').trim()])))
 const visibleUsers:AdminUser[]=(users.data??[]).filter((u:AdminUser)=>!excludedUsers.has(u.id));
 const visibleFarms:AdminFarm[]=(farmsResult.data??[]).filter((f:AdminFarm)=>!excludedFarms.has(f.id));
 if(users.error)error(users.error);else setAdminUsers(visibleUsers.map(u=>({...u,...(directory.error?{}:byUser.get(u.id)??{})})));
 if(farmsResult.error)error(farmsResult.error);else setAdminFarms(visibleFarms.map(f=>({...f,...(directory.error?{}:byFarm.get(f.id)??{})})));
 if(directory.error)console.warn('Admin-Verzeichnis 2.4.4:',directory.error.message);
 if(stats.error)error(stats.error);else setAdminStats({...stats.data,users:users.error?stats.data.users:visibleUsers.length,farms:farmsResult.error?stats.data.farms:visibleFarms.length});
 const loc=await db.rpc('admin_list_farm_locations');if(generation!==adminRun19.current)return;
 if(loc.error){setFarmLocations([]);console.warn('Standorte:',loc.error.message);}
 else{setFarmLocations((loc.data??[]).filter((f:FarmLocation)=>!excludedFarms.has(f.id)))}
 if(exclusions.error)console.info('Admin-Bereinigung benötigt SQL-Migration 2.4.2:',exclusions.error.message);
}
 const memberQuery362=useRef(0);
 async function openAdminFarm(id:string){if(!db)return;const seq=++memberQuery362.current;setAdminFarmDetail(id);setAdminFarmMembers([]);const {data,error:e}=await db.rpc('admin_farm_members_244',{p_farm_id:id});if(seq!==memberQuery362.current||currentUser29.current!==user?.id)return;if(e)error(e);else setAdminFarmMembers(data??[])}
async function removeMember(id:string){if(!db||!farm||!await ask18('Mitarbeiter aus diesem Betrieb entfernen?'))return;const {error:e}=await db.rpc('remove_farm_member',{p_farm_id:farm.id,p_user_id:id});if(e)error(e);else await refreshData()}
async function adminBlock(id:string,blocked:boolean){if(!db||!isAdmin||!await ask18(blocked?'Nutzer entsperren?':'Nutzer sperren?'))return;const {error:e}=await db.rpc('admin_manage',{p_action:blocked?'unblock':'block',p_target:id});if(e)error(e);else await loadAdminStats()}

async function invokeAdminDelete(body:Record<string,unknown>){
  if(!db)throw new Error('Keine Verbindung.');
  const {data:sessionData,error:sessionError}=await db.auth.getSession();
  if(sessionError||!sessionData.session?.access_token)throw new Error('Bitte melde dich erneut an.');
  const {data,error:invokeError}=await db.functions.invoke('admin-delete-user',{body,headers:{Authorization:`Bearer ${sessionData.session.access_token}`}});
  if(invokeError){let detail='';const context=(invokeError as {context?:Response}).context;try{detail=(await context?.json())?.message??''}catch{}throw new Error(detail||invokeError.message||'Löschen fehlgeschlagen.');}
  return data;
}
async function adminDelete(u:AdminUser){
  if(!db||!isAdmin||!user||u.id===user.id||busy)return;
  setMessage('');setBusy(true);
  try{const data=await invokeAdminDelete({action:'preview',target_id:u.id});const p=data?.preview;if(!p||p.user_id!==u.id||typeof p.email!=='string'||!Array.isArray(p.farms))throw new Error('Ungültige Löschvorschau.');setDeletePreview(p)}catch(e){error(e)}finally{setBusy(false)}
}
async function confirmAdminDelete(email:string,farm?:DeleteFarm){
  if(!deletePreview||!isAdmin||busy)return;
  setBusy(true);setMessage('');
  try{const data=await invokeAdminDelete({action:farm?'delete_farm':'delete',target_id:deletePreview.user_id,confirmation_email:email,...(farm?{farm_id:farm.farm_id,farm_name:farm.farm_name,calf_count:farm.calves,confirm_delete:true}:{})});if(data?.user_deleted!==true)throw new Error('Kontolöschung nicht bestätigt.');setMessage(data.message+(data.audit_logged===false?' Erfolgsprotokoll fehlt.':''));}catch(e){error(e)}finally{setDeletePreview(null);try{await loadAdminStats()}finally{setBusy(false)}}
}

function openAccount(){
  if(!user)return;
  setProfileFirst(String(user.user_metadata?.first_name??''));
  setProfileLast(String(user.user_metadata?.last_name??''));
  setProfileEmail(user.email??'');
  setProfilePassword('');
  setProfilePasswordRepeat('');
  setProfileNotice('');
  setShowAccount(true);
  setMyPublicId(null);
  if(navigator.onLine)void db?.rpc('my_public_id_244').then(({data,error:e})=>{if(!e&&currentUser29.current===user.id)setMyPublicId(typeof data==='number'?data:null)});
}
async function saveAccount(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(!db||!user||profileBusy)return;
  if(profilePassword&&profilePassword.length<8){setProfileNotice('Das Passwort muss mindestens 8 Zeichen lang sein.');return;}
  if(profilePassword!==profilePasswordRepeat){setProfileNotice('Die beiden Passwörter stimmen nicht überein.');return;}
  setProfileBusy(true);
  setProfileNotice('');
  try{
    const newEmail=profileEmail.trim();
    const emailChanged=newEmail.toLowerCase()!==(user.email??'').toLowerCase();
    const changes:{email?:string;password?:string;data?:Record<string,string>}={data:{first_name:profileFirst.trim(),last_name:profileLast.trim()}};
    if(!profileFirst.trim()||!profileLast.trim())throw new Error('Vor- und Nachname sind Pflichtfelder.');
    if(emailChanged)changes.email=newEmail;
    if(profilePassword)changes.password=profilePassword;
    const {data,error:saveError}=await db.auth.updateUser(changes);
    if(saveError)throw saveError;
    if(data.user)setUser(data.user);
    setProfilePassword('');
    setProfilePasswordRepeat('');
    saved18('.account-dialog form');setProfileNotice(emailChanged?'Änderungen gespeichert. Bitte bestätige die neue E-Mail-Adresse über die Bestätigungsnachricht.':'Änderungen erfolgreich gespeichert.');
  }catch(err){setProfileNotice(reason22(err));}
  finally{setProfileBusy(false);}
}
async function sendProfileReset(){
  if(!db||!user?.email||profileBusy)return;
  setProfileBusy(true);
  try{
    const {error:resetError}=await db.auth.resetPasswordForEmail(user.email,{redirectTo:window.location.origin+window.location.pathname});
    if(resetError)throw resetError;
    setProfileNotice('Wenn die Adresse für die Passwortwiederherstellung berechtigt ist, erhältst du eine E-Mail mit weiteren Anweisungen.');
  }catch(err){setProfileNotice(reason22(err));}
  finally{setProfileBusy(false);}
}

useEffect(()=>{
 if(!isAdmin||page!=='Administration')return
 let running=false,lastFull=0
 const refresh=async(force=false)=>{
  if(document.hidden||!navigator.onLine||running)return
  running=true
  const full=force||Date.now()-lastFull>=120000
  try{await loadAdminStats(full);if(full)lastFull=Date.now()}finally{running=false}
 }
 const resume=()=>void refresh(true)
 resume()
 const timer=setInterval(()=>void refresh(),30000)
 document.addEventListener('visibilitychange',resume);window.addEventListener('online',resume)
 return ()=>{adminRun19.current++;clearInterval(timer);document.removeEventListener('visibilitychange',resume);window.removeEventListener('online',resume)}
},[isAdmin,page,user?.id]);
function exportCsv(){const rows=[['Ohrmarke','Name','Geburtsdatum','Geschlecht','Rasse','Status','Notizen'],...filtered.map(c=>[c.ear_tag,c.name??'',c.birth_date,c.sex,c.breed??'',c.status,c.notes??''])];const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='calfmanager-kaelber.csv';link.click();URL.revokeObjectURL(link.href)}
async function addMember(e:React.FormEvent){e.preventDefault();if(!db||!farm||inviting)return;setInviting(true);const {error:e2}=await db.functions.invoke('send-team-invite',{body:{farm_id:farm.id,email:inviteEmail.trim().toLowerCase(),redirect_base:window.location.origin+window.location.pathname}});setInviting(false);if(e2)error(e2);else{saved18('form.inline-form[data-draft18]');setInviteEmail('');setMessage('Einladung per E-Mail verschickt.');await refreshTeamSettings()}}
const displayEvents=React.useMemo<RecordRow[]>(()=>{
 if(!pending.length)return events
 const known=new Set(events.map(e=>e.id))
 return [...events,...pending.filter(w=>!known.has(w.id)).map(w=>({id:w.id,calf_id:w.calfId,event_date:w.eventDate,kind:'weight',details:w.details+' (noch nicht synchronisiert)',weight_kg:w.weightKg}))]
},[events,pending])
const {calfEvents,latest}=React.useMemo(()=>eventIndex(displayEvents),[displayEvents])
const boxNames28=React.useMemo(()=>new Map(boxes.map(b=>[b.id,b.name])),[boxes])
const [mobile28,setMobile28]=useState(()=>window.matchMedia('(max-width:760px)').matches)
useEffect(()=>{
 const query=window.matchMedia('(max-width:760px)')
 const resize=()=>setMobile28(query.matches)
 query.addEventListener('change',resize)
 resize()
 return ()=>query.removeEventListener('change',resize)
},[])
const role=members.find(m=>m.user_id===user?.id)?.role,owner=role==='owner'
const filtered=React.useMemo(()=>{
 if(page!=='Kälber')return []
 const needle=search.trim().toLowerCase()
 const earOrder=new Intl.Collator('de',{numeric:true})
 return calves.filter(c=>(statusFilter==='archived'?c.status==='archived'||c.status==='left':c.status==='active')&&(statusFilter==='archived'||healthFilter==='all'||(c.health_status||'green')===healthFilter)&&(c.ear_tag+' '+(c.name??'')+' '+(c.breed??'')).toLowerCase().includes(needle)).sort((a,b)=>calfSort==='ear'?earOrder.compare(a.ear_tag,b.ear_tag):calfSort==='name'?(a.name??'').localeCompare(b.name??'','de'):calfSort==='oldest'?a.birth_date.localeCompare(b.birth_date):b.birth_date.localeCompare(a.birth_date))
},[calves,page,statusFilter,healthFilter,search,calfSort])
useEffect(()=>{const handler=(e:Event)=>{const id=(e as CustomEvent<string>).detail;const calf=calves.find(c=>c.id===id);if(calf)setDetail(calf)};window.addEventListener('calfmanager:open-calf',handler);return()=>window.removeEventListener('calfmanager:open-calf',handler)},[calves]);
useEffect(()=>{const refresh=()=>{void refreshData()};window.addEventListener('calfmanager:refresh',refresh);return()=>window.removeEventListener('calfmanager:refresh',refresh)},[farm?.id,user?.id]);
if(!db)return <div className="setup"><h1>🐄 CalfManager Pro</h1><p>Bitte zuerst die Supabase-Zugangsdaten in <code>.env</code> eintragen. Die Datei <code>.env.example</code> dient als Vorlage.</p></div>;
const desk=useAdmin362(db,roleReady&&!gate15?user?.id||'':'',online);
useVisit3610(db,user&&roleReady&&!gate15&&!isAdmin&&online?farm?.id:undefined)
if(user&&gate15&&db)return <main className="gate15"><section className="panel"><h2>CalfManager Pro</h2>{gate15==='mfa'?<Factor client={db} challenge/>:<><p role="status">{gate15}</p><button className="primary" onClick={()=>location.reload()}>Erneut versuchen</button></>}<button className="outline" onClick={async()=>{localStorage.removeItem(offlineIdentityKey);await db?.auth.signOut({scope:'local'});setUser(null);setPassword('')}}>Abmelden</button></section></main>
if(loading||(user&&!roleReady))return <LoadingShell/>;
const listed369=isAdmin?adminUsers.filter(u=>[u.id,u.first_name,u.last_name,u.email].join(" ").toLowerCase().includes(adminSearch.toLowerCase())).filter(u=>status369==='all'||!!u.blocked===(status369==='blocked')):[];
const visible364=isAdmin&&adminView==='farms'?adminFarms.filter(f=>match364(desk.d.tariff?.status?.[f.id],desk.filter364)&&[f.id,f.name,f.city,f.postal_code,f.street_address].join(" ").toLowerCase().includes(adminSearch.toLowerCase())):[];
const updates=<ReleasePanel blocked={busy||syncing||pending.length>0||issues.includes('QUEUE')}/>;
const history12=()=>window.dispatchEvent(new Event('cm-history'));
if(!user)return <main className="auth-page auth-340 auth-video3511">{updates}<div className="auth-hero"><LoginFilm/><div className="hof-brand"><div className="auth-logo"><img src={brandLogo} alt="CMan"/></div><div><h1>CalfManager <b>Pro</b></h1></div></div><div className="claim12"><p>Die moderne Arbeitsplattform für deinen landwirtschaftlichen Betrieb – vom ersten Lebenstag bis zur Aufzucht.</p><strong>Einfach erfassen · Gemeinsam arbeiten · Sicher verwalten</strong></div></div><form className="auth-card" onSubmit={once19(auth)}><div className="eyebrow">WILLKOMMEN</div><h2>{mode==='login'?'Anmelden':'Konto erstellen'}</h2><p>{mode==='login'?'Melde dich bei deinem Betrieb an.':'Starte kostenlos in die Testphase.'}</p>{mode==='register'&&<><div className="eyebrow" style={{marginTop:16}}>PERSÖNLICHE DATEN</div><div className="form-grid"><label>Vorname *<input required autoComplete="given-name" maxLength={100} value={regFirst} onChange={e=>setRegFirst(e.target.value)}/></label><label>Nachname *<input required autoComplete="family-name" maxLength={100} value={regLast} onChange={e=>setRegLast(e.target.value)}/></label></div><div className="eyebrow" style={{marginTop:16}}>BETRIEBSDATEN</div><label>Betriebsname *<input required maxLength={150} value={regFarmName} onChange={e=>setRegFarmName(e.target.value)}/></label><label>Straße und Hausnummer *<input required autoComplete="street-address" maxLength={160} value={regStreet} onChange={e=>setRegStreet(e.target.value)}/></label><div className="form-grid"><label>Postleitzahl *<input required inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" title="Bitte eine fünfstellige deutsche Postleitzahl eingeben" maxLength={5} value={regZip} onChange={e=>setRegZip(e.target.value)}/></label><label>Ort *<input required autoComplete="address-level2" maxLength={100} value={regCity} onChange={e=>setRegCity(e.target.value)}/></label></div><p className="subtle">Die Stalladresse dient später zur regionale Zuordnung deines Betriebs. Mitarbeiter können nach der Registrierung einem bestehenden Betrieb zugeordnet werden.</p></> }<label>E-Mail-Adresse<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Passwort<Password15 required minLength={6} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)}/></label><button className={busy?'primary spin18':'primary'} aria-busy={busy} disabled={busy}>{busy?'Bitte warten …':mode==='login'?'Anmelden':'Registrieren'}</button><button type="button" className="text-button" onClick={()=>{setMode(mode==='login'?'register':'login');setMessage('')}}>{mode==='login'?'Noch kein Konto? Jetzt registrieren':'Bereits registriert? Anmelden'}</button>{mode==='login'&&<button type="button" className="text-button" onClick={async()=>{if(!email)return setMessage('Bitte zuerst deine E-Mail-Adresse eingeben.');const {error:e}=await db.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});setMessage(e?e.message:'E-Mail zum Zurücksetzen wurde verschickt.')}}>Passwort vergessen?</button>}<WindowHint client={db}/>{message&&<Feedback text={String(message)} close={()=>setMessage('')}/>}</form></main>;
return <div className={isAdmin?"app admin348":"app farmer-app"}><a className="skip24" href="#content24" onClick={e=>{e.preventDefault();document.getElementById("content24")?.focus()}}>Zum Inhalt</a>{updates}<aside className={'sidebar '+(sidebar?'open':'')+(isAdmin?'':' farmer-sidebar')}><div className="brand"><img className={isAdmin?"admin-brand-logo":"desktop-brand-logo"} src={brandLogo} alt="CalfManager Pro"/> <span>CalfManager <b>Pro</b><small>BETRIEBSMANAGEMENT</small></span><button className="mobile-close" onClick={()=>setSidebar(false)}><X size={20}/></button></div>{!isAdmin&&<div className="farm-chip"><div><small>AKTUELLER BETRIEB</small><select aria-label="Betrieb auswählen" value={farm?.id??''} onChange={e=>{const target=farms.find(f=>f.id===e.target.value)??null;void leave18(()=>{setFarm(target);})}}>{farms.length?farms.map(f=><option key={f.id} value={f.id}>{f.name}</option>):<option value="">Kein Betrieb</option>}</select></div></div>}<nav>{!isAdmin&&tabs.map(([label,Icon])=><button key={label} aria-current={page===label?'page':undefined} className={page===label?'active':''} onClick={()=>void leave18(()=>{setPage(label);setSidebar(false);setMessage('')},page===label?':not(*)':'form')}><Icon size={19}/>{label}</button>)}{isAdmin&&<><small>VERWALTUNG</small><div className="wide367" role="group" aria-label="Administration" onKeyDown={groupKeys24}>{(['overview','users','farms','system',...(desk.d.root?['finance' as const]:[])] as const).map((v,i)=><button key={v} aria-pressed={adminView===v} className={adminView===v?'primary':'outline'} onClick={()=>{setAdminView(v);setStatus369('all');setSidebar(false);window.scrollTo(0,0);desk.select364('');setAdminSearch('')}}>{React.createElement([Grid367,People367,Farm367,Pulse367,Money367][i],{size:19})}{['Dashboard','Nutzerverwaltung','Betriebsverwaltung','Systemstatus','Finanzen'][i]}</button>)}</div><small>SCHNELLZUGRIFF</small><button onClick={()=>{setSidebar(false);setAdminView('overview');setTimeout(()=>document.querySelector('.farm-map-section')?.scrollIntoView({block:'center'}),80)}}><Pin367 size={19}/>Regionen</button><button onClick={()=>{setSidebar(false);setShowcase(true)}}><Film367 size={19}/>Live Showcase</button><button onClick={()=>{setSidebar(false);openAccount()}}><UserRound size={19}/>Mein Konto</button></>}</nav><div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user.email?.[0]?.toUpperCase()}</div><span>{user.email}<small>{isAdmin?'Plattformadministrator':owner?'Betriebsinhaber':'Mitarbeiter'}</small></span></div><button className="logout" onClick={()=>void leave18(()=>void logout29())}><LogOut size={17}/> Abmelden</button></div></aside><div className={isAdmin?"content":"content farmer-content"}><header className="topbar">{isAdmin&&<button className="menu" onClick={()=>setSidebar(true)} aria-label="Menü öffnen" title="Alle Arbeitsbereiche"><Menu/></button>}{!isAdmin&&page!=='Dashboard'&&<button className="outline back-home" type="button" onClick={()=>void leave18(()=>{setPage('Dashboard');setMessage('')})}><ArrowLeft size={17}/> Übersicht</button>}<div className="topbar-heading"><span className="topbar-title">{isAdmin?<><img className="header-logo" src={brandLogo} alt="CMan"/><span className="breadcrumb">CalfManager Pro /</span> <span className="adminText367">{page}</span></>:<><img className="header-logo" src={brandLogo} alt="CMan"/><span>CalfManager <b>Pro</b></span></>}</span></div><div className="topbar-account" style={{display:"flex",alignItems:"center",gap:8,marginLeft:"auto"}}><div className="header-status356"><button type="button" className="test-pill version12" onClick={history12} title="Was ist neu?">VERSION 3.8.2</button>{!isAdmin&&farm&&<SyncStatus key={sessionScope} online={online} busy={syncing} pending={pending.length} saved={lastCached} issues={issues} boxError={boxReadError} retryAt={retryAt} blocked={blockedSend} retry={()=>{void syncWeights();void refreshBoxes();void tasks.refresh()}}/>}</div><button type="button" className="outline" onClick={openAccount} title="Mein Konto" aria-label="Mein Konto öffnen" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,minWidth:44,minHeight:44,padding:"8px 10px"}}><UserRound size={19}/><span className="account-button-label">Konto</span></button></div></header>{!isAdmin&&<nav className="mobile-nav" aria-label="Hauptnavigation">{(["Dashboard","Stallübersicht","Kälber","Fütterung","Aufgaben","Einstellungen"] as const).map(label=>{const Icon=tabs.find(t=>t[0]===label)![1];return <button key={label} aria-current={page===label?"page":undefined} className={page===label?"active":""} onClick={()=>void leave18(()=>{setPage(label);setMessage('')},page===label?':not(*)':'form')}><Icon size={21}/><span>{label==="Dashboard"?"Übersicht":label==="Stallübersicht"?"Stall":label==="Einstellungen"?"Betrieb":label}</span></button>})}</nav>}<main className="main" id="content24" tabIndex={-1}><Top19 page={page}/>{!isAdmin&&page==='Dashboard'&&farm&&db&&<Trial3612 key={sessionScope} id={farm.id} client={db} online={online}/>}{!isAdmin&&<Tools362 key={user.id} b={desk} root={false} users={[]}/>}{isAdmin&&deletePreview&&<AdminDeleteDialog key={deletePreview.user_id} preview={deletePreview} busy={busy} onClose={()=>setDeletePreview(null)} onConfirm={confirmAdminDelete}/>}{!isAdmin&&online&&(!String(user.user_metadata?.first_name??'').trim()||!String(user.user_metadata?.last_name??'').trim())&&<div className="notice" role="alert" style={{marginBottom:14,padding:16,border:'2px solid #dca529',borderRadius:12}}><strong>Persönliche Angaben unvollständig.</strong> Vorname und Nachname sind Pflichtfelder. <button className="primary" type="button" onClick={openAccount}>Profil vervollständigen</button></div>}{!isAdmin&&farm&&online&&(!farm.street_address?.trim()||!/^[0-9]{5}$/.test(farm.postal_code??'')||!farm.city?.trim())&&<div className="notice" role="alert" style={{marginBottom:14,padding:16,border:'2px solid #dca529',borderRadius:12}}><strong>Betriebsadresse unvollständig.</strong> {owner?'Bitte ergänze die Pflichtangaben, bevor du weiterarbeitest.':'Bitte informiere den Betriebsinhaber, damit die Pflichtangaben ergänzt werden.'} {owner&&<button className="primary" type="button" onClick={()=>setPage('Einstellungen')} style={{marginLeft:10}}>Jetzt vervollständigen</button>}</div>}{!isAdmin&&<div className={"farmer-toolbar "+(page==='Dashboard'?'dashboard-toolbar':'')}><h1 className="farmer-brand">{page==='Dashboard'?<><span className="dashboard-greeting">Guten Tag{String(user?.user_metadata?.first_name??'').trim()?`, ${String(user?.user_metadata?.first_name).trim()}`:''}!</span></>:<span>{page}</span>}</h1><label className="farmer-select-label"><select aria-label="Betrieb auswählen" title={farm?.name||"Betrieb auswählen"} value={farm?.id??''} onChange={e=>{const target=farms.find(f=>f.id===e.target.value)??null;void leave18(()=>{setFarm(target);setPage('Dashboard')})}}>{farms.length?farms.map(f=><option key={f.id} value={f.id}>{f.name}</option>):<option value="">Kein Betrieb</option>}</select></label></div>}<WindowHint client={db}/>{message&&<Feedback text={String(message)} close={()=>setMessage('')}/>}{isAdmin?<section className="panel admin-panel"><div className="panel-head"><div><h1>Administrator-Dashboard</h1><p className="date367">{new Date().toLocaleDateString('de-DE',{dateStyle:'full'})}</p>{showcase&&db&&<React.Suspense fallback={<p>Präsentation wird geladen …</p>}><LiveShowcase key={user.id} db={db} onClose={()=>setShowcase(false)}/></React.Suspense>}</div></div><div className="admin-tabs compact367" role="group" aria-label="Administration" onKeyDown={groupKeys24}>{(['overview','users','farms','system',...(desk.d.root?['finance' as const]:[])] as const).map((v,i)=><button key={v} aria-label={['Dashboard','Nutzerverwaltung','Betriebsverwaltung','Systemstatus','Finanzen'][i]} aria-pressed={adminView===v} className={adminView===v?'primary':'outline'} onClick={()=>{setAdminView(v);setStatus369('all');desk.select364('');setAdminSearch('')}}>{['Dashboard','Nutzer','Betriebe','System','Finanzen'][i]}</button>)}</div>{(adminView==='users'||adminView==='farms'||adminView==='system')&&<h2 className="title368">{adminView==='users'?'Nutzerverwaltung':adminView==='farms'?'Betriebsverwaltung':'Systemstatus'}</h2>}{adminView==='finance'&&desk.d.root&&db&&<Finance365 client={db}/>}{(adminView==='system'||desk.d.verify)&&<Tools362 b={desk} root users={adminUsers}/>}{adminView==='overview'&&<div className="board367">
<section className="welcome367" style={{backgroundImage:'linear-gradient(90deg,#103c30 0%,#123e30ed 25%,#123e3033 92%),url('+import.meta.env.BASE_URL+'login-poster.jpg)'}}><h2>Hallo{String(user.user_metadata?.first_name||'').trim()?', '+String(user.user_metadata?.first_name).trim():''}!</h2><p>Deine Plattform im Überblick</p><button className="outline" onClick={()=>setShowcase(true)}><Film367 size={18}/> Live Showcase starten</button></section>
<div className="inbox367">{desk.d.failed&&<p role="status">{desk.d.failed} <button className="outline" onClick={desk.reload}>Erneut versuchen</button></p>}<Notices362 b={desk} open={id=>{setAdminView('farms');setAdminSearch('');void openAdminFarm(id)}}/></div>
{desk.d.root&&<Care3610 key={user.id} db={db} revision={desk.n} open={id=>{setAdminView("farms");desk.select364("");setAdminSearch("");void openAdminFarm(id)}}/>}
<AdminMetrics m={metrics348} onView={setAdminView}/>{!metrics348&&adminStats&&<p className="base367">Basisdaten: {adminStats.users} Nutzer · {adminStats.farms} Betriebe · {adminStats.calves} Kälber</p>}<AdminActivity m={metrics348} error={metricsError}/><AdminAnalytics m={metrics348} onUser={id=>{setStatus369("all");setAdminView("users");setAdminSearch(id)}}/ >
{desk.d.root&&<button className="mail367" onClick={()=>{setAdminView('system');requestAnimationFrame(()=>document.querySelector('.digest366')?.scrollIntoView({block:'center'}))}}><strong>Tägliche Admin-Übersicht ↗</strong><span>{desk.d.digest?(desk.d.digest.enabled?'Aktiv':'Pausiert')+' · '+desk.d.digest.time+' Uhr · Berlin':'Versandstatus nicht verfügbar'}</span></button>}<Summary364 b={desk} farms={adminFarms} go={()=>{setAdminSearch('');setAdminView('farms')}}/><div className={'admin349-mapgrid '+(mapLarge?'expanded':'')}><div className={'farm-map-section '+(mapLarge?'admin348-map-large':'')}><button className="outline" onClick={()=>setMapLarge(x=>!x)}>{mapLarge?'Karte verkleinern':'Karte vergrößern'}</button><h2>Regionale Betriebsverteilung</h2><AreaMap farms={adminFarms.map(f=>({...f,...(farmLocations.find(l=>l.id===f.id)??{})}))} counts={metrics348?.farm_counts} onFarm={id=>{setAdminView('farms');void openAdminFarm(id)}}/></div></div></div>}{adminView==='system'&&<Safe16 client={db}/>}{adminView==='system'&&<Maintenance client={db} actors={actors19} actorId={user.id} actorName={[user.user_metadata?.first_name,user.user_metadata?.last_name].filter(Boolean).join(' ').trim()||String(user.user_metadata?.full_name||'Mein Administratorkonto')}/>}{adminView==='system'&&<SyncReport client={db}/>}{adminView==='system'&&<AdminSystem m={metrics348} error={metricsError} onPreview={async()=>{if(!db)throw new Error("Keine Verbindung");const {data,error}=await db.rpc("cleanup_preview_354");if(error)throw error;return data;}}/ >}{(adminView==='users'||adminView==='farms')&&<div className="find369"><input className="admin348-search" type="search" aria-label="Suchen" placeholder={adminView==='users'?'Name, E-Mail oder Nutzer-ID':'Betrieb, Ort, PLZ oder Adresse'} value={adminSearch} onChange={e=>setAdminSearch(e.target.value)}/>{adminView==='users'&&<select aria-label="Kontostatus" value={status369} onChange={e=>setStatus369(e.target.value)}><option value="all">Alle Konten</option><option value="active">Aktiv</option><option value="blocked">Gesperrt</option></select>}<strong role="status">{adminView==='users'?listed369.length:visible364.length} von {adminView==='users'?adminUsers.length:adminFarms.length}</strong></div>}{(adminView==='overview'||adminView==='system')&&<MonitorPanel data={monitor14} ids={adminUsers.map(u=>u.id)} system={adminView==='system'}/>}{adminView==='users'&&<EmergencySwitch client={db}/>}{adminView==='users'&&<div className="table-wrap list369 users369"><table><thead><tr><th>Vorname</th><th>Nachname</th><th>E-Mail</th><th>Registriert</th><th>Letzte Anmeldung</th><th>Version · letzte Nutzung</th><th>Bestandsabgleich</th><th>Betriebe</th><th>Status</th><th>Aktion</th></tr></thead><tbody>{listed369.map(u=><tr key={u.id}><td>{u.first_name||"–"}</td><td>{u.last_name||"–"}</td><td>{u.email}</td><td>{date19(u.created_at)}</td><td>{date19(u.last_sign_in_at)}</td><UsageCell device={monitor14?.devices[u.id]}/><td>{monitor14?.synced?.[u.id]?new Date(monitor14.synced[u.id]).toLocaleString("de-DE",{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):"–"}</td><td>{u.farms}</td><td><span className={u.blocked?'blocked369':'active369'}>{u.blocked?'Gesperrt':'Aktiv'}</span></td><td><button className="outline" disabled={u.id===user.id} onClick={()=>adminBlock(u.id,u.blocked)}>{u.blocked?'Entsperren':'Sperren'}</button>{u.id!==user.id&&<button className="icon-danger" style={{marginLeft:10}} title={`Benutzer ${u.email} dauerhaft löschen`} aria-label={`Benutzer ${u.email} dauerhaft löschen`} disabled={busy} onClick={()=>adminDelete(u)}><Trash2 size={16}/> Löschen</button>}</td></tr>)}</tbody></table></div>}{adminView==='farms'&&<><Filters364 b={desk}/>{!visible364.length&&adminFarms.length>0&&<p role="status">Keine Betriebe für diese Auswahl. <button className="outline" onClick={()=>{desk.select364('');setAdminSearch('')}}>Alle Betriebe anzeigen</button></p>}</>}{adminView==='farms'&&<div className="table-wrap list369 farms369"><table><thead><tr><th>Betrieb</th><th>Nutzer-ID</th><th>Adresse</th><th>Erstellt</th><th>Mitglieder</th><th>Aktive Kälber</th></tr></thead><tbody>{visible364.map(f=><tr key={f.id}><td><button type="button" className="tag-link" onClick={()=>void openAdminFarm(f.id)}>{f.name}</button><Badge362 b={desk} id={f.id}/></td><td>{metrics348?.farm_owners?.[f.id]?.join(", ")||"–"}</td><td>{[f.street_address,[f.postal_code,f.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")||"Noch nicht hinterlegt"}</td><td>{date19(f.created_at)}</td><td>{f.members}</td><td>{metrics348?.farm_counts?.[f.id]??"–"}</td></tr>)}</tbody></table></div>}</section>:!farm?<section className="welcome"><div className="eyebrow">LOS GEHT'S</div><h1>Willkommen bei CalfManager Pro 👋</h1><p>Lege deinen ersten Betrieb an. Danach kannst du Kälber erfassen und Mitarbeiter hinzufügen.</p><form className="farm-settings-form create18" onSubmit={once19(createFarm)}><label>Betriebsname *<input required maxLength={150} value={farmName} placeholder={String(user.user_metadata?.stall_farm_name??'')} onChange={e=>setFarmName(e.target.value)}/></label><label>Straße und Hausnummer *<input required maxLength={160} value={newStreet} placeholder={String(user.user_metadata?.stall_street??'')} onChange={e=>setNewStreet(e.target.value)}/></label><div className="form-grid"><label>Postleitzahl *<input required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} value={newZip} placeholder={String(user.user_metadata?.stall_postal_code??'')} onChange={e=>setNewZip(e.target.value)}/></label><label>Ort *<input required maxLength={100} value={newCity} placeholder={String(user.user_metadata?.stall_city??'')} onChange={e=>setNewCity(e.target.value)}/></label></div><button className="primary" disabled={busy}>Betrieb anlegen</button></form></section>:<><div className="page-head compact-page-actions"><div className="actions">
 {page==='Fütterung'&&<button className="outline" onClick={()=>setShowEvent(true)}><Plus size={17}/> Fütterungseintrag</button>}
 {page==='Fütterung'&&<MatCalculatorButton key={farm.id} client={db} farmId={farm.id} online={online}/>}
 {page==='Aufgaben'&&<GroupTaskButton key={sessionScope} tasks={tasks} calves={calves.filter(calf=>calf.farm_id===farm.id)} boxes={boxes}/>}{page==='Aufgaben'&&<GroupTaskButton farmWide key={sessionScope+'farm'} tasks={tasks} calves={calves.filter(calf=>calf.farm_id===farm.id)} boxes={boxes}/>}
</div></div>{page==='Dashboard'&&<div className="dashboard340-grid">
<DashboardMetrics calves={calves.filter(c=>c.farm_id===farm.id)} available={!!bestand?.ready} notice={bestand?.error?"Bestand konnte nicht geladen werden.":!online?(bestand?.ready?"Offline – gespeicherter Bestand":"Offline – kein gespeicherter Bestand"):!bestand?.ready?"Bestand wird geladen …":""} at={bestand?.at??null} onSelect={h=>{setHealthFilter(h);setStatusFilter('active');setLiveSearch('');list23.reset();setPage('Kälber')}}/>
<section className="navigation-section" aria-label="Hauptarbeitsbereiche"><div className="navigation-heading"><div><h2>Arbeitsbereiche</h2></div></div><div className="navigation-grid dashboard-primary-grid">{tabs.filter(([label])=>label==='Fütterung'||label==='Aufgaben').map(([label,Icon])=><button key={label} type="button" className="navigation-tile" onClick={()=>void leave18(()=>{setPage(label);setMessage('')},page===label?':not(*)':'form')}><span className="navigation-tile-icon"><Icon size={28} strokeWidth={1.8}/></span><span className="navigation-tile-name">{label}</span>{label==='Aufgaben'&&tasks.available&&!tasks.error&&dueTaskCount>0&&<span className="task-count-badge" aria-label="Offene fällige Aufgaben">{dueTaskCount}</span>}</button>)}</div></section>
<DashboardWork rows={tasks.rows} farmCounts={tasks.farmCounts} farmDoneToday={tasks.farmDoneToday} available={tasks.available} notice={tasks.error?"Aufgaben konnten nicht geladen werden.":!online?(tasks.available?"Offline – gespeicherte Aufgaben":"Offline – keine gespeicherten Aufgaben"):tasks.loading?"Aufgaben werden geladen …":""} at={tasks.savedAt} onTasks={()=>setPage('Aufgaben')} onHealth={()=>(setTaskView('health'),setPage('Aufgaben'))}/>
<DesktopDashboard key={farm.id} farmId={farm.id} calves={calves.filter(c=>c.farm_id===farm.id&&c.status==='active')} rows={tasks.rows} dueCount={dueTaskCount} tasksReady={tasks.available&&!tasks.error} stockReady={!!bestand?.ready&&!bestand.error} online={online} onPage={setPage} onCalf={setDetail}/>
<section className="panel dashboard-quick"><h2>Schnellaktionen</h2><div className="dashboard-quick-grid"><GroupTaskButton farmWide key={sessionScope+"quick"} tasks={tasks} calves={calves.filter(c=>c.farm_id===farm.id)} boxes={boxes}/><button type="button" onClick={()=>{setSelected(null);setScannedTag(nextEarTag([...calves].sort((a,b)=>a.ear_tag.localeCompare(b.ear_tag,'de',{numeric:true})).map(c=>c.ear_tag)));setScanNotice('');setShowCalf(true)}}><Plus/>Kalb anlegen</button><button type="button" onClick={()=>setPage('Stallübersicht')}><Warehouse/>Stall öffnen</button><button type="button" onClick={()=>{setPage('Fütterung')}}><Milk/>Fütterungsampel erfassen</button><button type="button" onClick={()=>{setTaskView('treatment');setPage('Aufgaben');setTimeout(()=>document.getElementById('treatment-planner-320')?.scrollIntoView({block:'start'}),100)}}><HeartPulse/>Behandlung planen</button><GroupTaskButton key={sessionScope+"quickgroup"} tasks={tasks} calves={calves.filter(c=>c.farm_id===farm.id)} boxes={boxes}/></div></section>
<DashboardReminders key={farm.id} farmId={farm.id} online={online} calves={calves.filter(c=>c.farm_id===farm.id)} onCalf={setDetail} onOpen={r=>{setReminderFocus({...r,farmId:farm.id});(setTaskView('health'),setPage('Aufgaben'))}}/>
<section className="navigation-section dashboard-more" aria-label="Weitere Arbeitsbereiche"><div className="navigation-heading"><div><h2>Alle Arbeitsbereiche</h2></div></div><div className="navigation-grid dashboard-secondary-grid">{tabs.filter(([label])=>!['Dashboard','Fütterung','Aufgaben'].includes(label)).sort((a,b)=>['Kälber','Stallübersicht','Team','Einstellungen'].indexOf(a[0])-['Kälber','Stallübersicht','Team','Einstellungen'].indexOf(b[0])).map(([label,Icon])=><button key={label} type="button" className="navigation-tile" onClick={()=>void leave18(()=>{setPage(label);setMessage('')},page===label?':not(*)':'form')}><span className="navigation-tile-icon"><Icon size={22} strokeWidth={1.8}/></span><span className="navigation-tile-name">{label}<small>{label==='Kälber'?bestand?.ready&&!bestand.error?`${calves.filter(c=>c.status==='active').length} aktive Kälber`:'Bestand nicht bestätigt':label==='Stallübersicht'?`${boxes.length} Boxen`:label==='Team'?`${members.length} Mitglieder`:'Betrieb & App'}</small></span><span aria-hidden="true">›</span></button>)}</div></section>

</div>}
{page==='Stallübersicht'&&<><WorkspaceTiles title="Boxenübersicht" selected={stallView} onSelect={v=>void leave18(()=>{setMoveFocus(null);setStallView(v)},'form.box-create')} items={[['single','Einzelne Kälber umstallen',CalfIcon],['boxes','Boxen und Gruppen',LayoutDashboard],['group','Gruppe umstallen',Users],['manage','Boxen verwalten',Settings]]}/>{!stallView&&<><DesktopStall key={farm.id} calves={calves.filter(c=>c.farm_id===farm.id&&c.status==='active')} boxes={boxes} ready={!!bestand?.ready&&!bestand.error} onBox={id=>{setStallBoxFocus(id||'none');setStallView('boxes')}} onManage={()=>setStallView('manage')} onCalf={setDetail} onMove={()=>setStallView('single')} onGroup={()=>setStallView('group')}/><section className="panel stall-summary"><h2>Belegung nach Boxen</h2><div className="work-tabs" role="group" aria-label="Stallfilter">{[["all","Alle Plätze"],["single","Einzelboxen"],["group","Gruppen"],["unassigned","Ohne Box"]].map(([v,l])=><button key={v} aria-pressed={stallFilter===v} onClick={()=>setStallFilter(v)}>{l}</button>)}</div><div className="stall-summary-grid">{[...boxes,{id:'',name:'Ohne Box',kind:'unassigned'}].filter(b=>stallFilter==='all'||b.kind===stallFilter).map((b,i)=>{const residents=calves.filter(c=>c.status==='active'&&(c.box_id||'')===b.id);return <button type="button" key={b.id||'none'} className={'stall-summary-card tone-'+(b.kind==='single'?0:1+i%3)} onClick={()=>{setStallBoxFocus(b.id||'none');setStallView('boxes')}}><span className="stall-summary-title"><Users size={20}/>{b.name}<span aria-hidden="true">›</span></span><strong>{residents.length} {residents.length===1?"Kalb":"Kälber"}</strong><span className="stall-summary-signals">{(['green','yellow','red'] as const).map(h=><span key={h}><i className={'traffic-dot '+h}/>{residents.filter(c=>(c.health_status||'green')===h).length}</span>)}</span></button>})}</div></section><HealthDonut calves={calves} title="Belegung und Gesundheitsstatus" onSelect={health=>{setHealthFilter(health);setStatusFilter('active');setLiveSearch('');list23.reset();setPage('Kälber')}}/></>}</>}{page==='Kälber'&&<><div className="work-tabs calf-work-tabs" role="group" aria-label="Bestandsansicht"><button aria-pressed={statusFilter!=='archived'} onClick={()=>{setStatusFilter('active')}}>Aktive Kälber</button><button aria-pressed={statusFilter==='archived'} onClick={()=>{setStatusFilter('archived')}}>Archiv und Abgänge</button>{page==='Kälber'&&statusFilter!=='archived'&&<button className="primary calf-add-tab" onClick={()=>{setSelected(null);setScannedTag(nextEarTag([...calves].sort((a,b)=>a.ear_tag.localeCompare(b.ear_tag,'de',{numeric:true})).map(c=>c.ear_tag)));setScanNotice('');setShowCalf(true)}}><Plus size={17}/> Kalb anlegen</button>}</div>{statusFilter!=='archived'&&<div className="calf-status-tabs" onKeyDown={groupKeys24} role="group" aria-label="Gesundheitsfilter">{(['all','green','yellow','red'] as const).map(h=><button type="button" key={h} aria-pressed={statusFilter!=='archived'&&healthFilter===h} onClick={()=>{setHealthFilter(h);setStatusFilter('active')}}>{h==='all'?'Alle':h==='green'?'Gesund':h==='yellow'?'Auffällig':'Krank'} ({calves.filter(c=>c.status==='active'&&(h==='all'||(c.health_status||'green')===h)).length})</button>)}</div>}<section className="panel"><div className="panel-head"><h2>{statusFilter==='archived'?'Kälberarchiv':'Kälberübersicht'} <span className="count" aria-live="polite">{filtered.length}</span></h2><div className="search"><Search size={17}/><input aria-label="Ohrmarke, Name oder Rasse suchen" id="calf-search23" placeholder="Kälber suchen" value={search} onChange={e=>setSearch(e.target.value)}/></div><select aria-label="Sortierung" value={calfSort} onChange={e=>setCalfSort(e.target.value as 'newest'|'oldest'|'ear'|'name')}><option value="newest">Jüngste zuerst</option><option value="oldest">Älteste zuerst</option><option value="ear">Ohrmarke</option><option value="name">Name</option></select></div> {audit27&&(audit27.findings.length>0||audit27.unlinked>0)&&<details className="audit27"><summary>Daten prüfen · {audit27.findings.length+audit27.unlinked}</summary>
 <p>Geladene Daten des Betriebs einschließlich Archiv. Keine automatische Änderung.</p>
 {audit27.findings.map(item=><div key={item.id}><button className="tag-link" type="button" onClick={()=>setDetail(calves.find(c=>c.id===item.id&&c.farm_id===farm.id)??null)}>{item.label}</button> {item.message}</div>)}
 {!!audit27.unlinked&&<p>Ereignisse ohne passendes Kalb im geladenen Bestand · {audit27.unlinked}</p>}
 </details>}<Filters23 search={search} health={archive23?'all':healthFilter} sort={calfSort} reset={reset23}/>{statusFilter==='archived'&&<p className="archive-note">Archivierte und abgegangene Tiere · Historie bleibt erhalten.</p>}{mobile28?<div className="calf-mobile-list" role="region" aria-label="Gefilterte Kälber">{filtered.map(c=><article key={c.id} className={'calf-list-card signal-'+(c.health_status||'green')}><button type="button" className="calf-card-open" aria-label={c.ear_tag} data-calf23={c.id} onKeyDown={list23.key} onClick={e=>{list23.remember(e.currentTarget);setDetail(c)}}><span><strong>{c.name||c.ear_tag}</strong>{c.name&&<small>{c.ear_tag}</small>}<small>{c.breed||'Rasse nicht angegeben'} · {c.sex==='female'?'Weiblich':'Männlich'}</small><small>{boxNames28.get(c.box_id??"")||'Ohne Box'} · {calfAge(c.birth_date)}</small>{statusFilter==='archived'&&<small>{c.archive_reason||'Kein Abgangsgrund hinterlegt'}</small>}</span><span className="calf-card-status">{c.status!=='active'?(c.status==='archived'?'Archiviert':'Abgegangen'):c.health_status==='red'?'Krank':c.health_status==='yellow'?'Auffällig':'Gesund'} ›</span></button><div className="calf-card-actions"><button className="outline" type="button" onClick={()=>{setSelected(c);setScannedTag(null);setScanNotice('');setShowCalf(true)}}>Bearbeiten</button>{c.status!=='left'&&<button className="outline" type="button" disabled={busy} onClick={()=>void toggleArchive(c)}>{c.status==='archived'?'Reaktivieren':'Archivieren'}</button>}</div></article>)}{!filtered.length&&<Empty text="Keine Kälber gefunden."/>}</div>:<div className="table-wrap calf-desktop-table"><table><thead><tr><th>Ohrmarke</th><th>Name</th><th>Geburtsdatum</th><th>Alter</th><th>Gesundheit</th><th>Fütterung</th><th>Geschlecht</th><th>Rasse</th><th>Status</th><th>Aktionen</th></tr></thead><tbody>{filtered.map(c=><tr key={c.id}><td><button className="tag-link" data-calf23={c.id} onKeyDown={list23.key} onClick={e=>{list23.remember(e.currentTarget);setDetail(c)}}>{c.ear_tag}</button></td><td>{c.name||'–'}</td><td>{date19(c.birth_date)}</td><td>{calfAge(c.birth_date)}</td><td>{date19(latest(c.id,'health')?.event_date??'–')}</td><td>{latest(c.id,'feeding')?.milk_liters!=null?`${latest(c.id,'feeding')!.milk_liters} l`:(latest(c.id,'feeding')?.event_date??'–')}</td><td>{c.sex==='female'?'Weiblich':'Männlich'}</td><td>{c.breed||'–'}</td><td><span className="badge">{c.status==='active'?'Aktiv':c.status==='archived'?'Archiviert':'Abgegangen'}</span></td><td><button className="small-action" onClick={()=>{setSelected(c);setScannedTag(null);setScanNotice('');setShowCalf(true)}}>Bearbeiten</button>{c.status!=='left'&&<button className="outline" type="button" disabled={busy} onClick={()=>void toggleArchive(c)}>{c.status==='archived'?'Reaktivieren':'Archivieren'}</button>}</td></tr>)}</tbody></table>{!filtered.length&&<Empty text="Keine Kälber gefunden."/>}</div>}<div className="calf-bottom-actions">{filtered.length>8&&<Back23/>}<button className="outline" type="button" onClick={exportCsv}><Download size={16}/> CSV</button></div></section></>}{page==='Gewichte'&&<section className="panel"><div className="panel-head"><h2>Wachstumsübersicht</h2></div><p className="subtle">Die Tageszunahme wird aus den letzten beiden Messungen an unterschiedlichen Tagen berechnet. Bei nur einer Messung ist noch keine Berechnung möglich.</p>{owner&&<form className="inline-form" onSubmit={once19(saveGrowthSetting)}><label>Mindestzunahme (g/Tag)<input type="number" min="0" max="3000" step="10" value={minGain} onChange={e=>setMinGain(Number(e.target.value))}/></label><button className="outline">Grenzwert speichern</button></form>}<div className="table-wrap"><table><thead><tr><th>Kalb</th><th>Letzte Wiegung</th><th>Gewicht</th><th>Tageszunahme</th><th>Hinweis</th></tr></thead><tbody>{calves.filter(c=>c.status==='active').map(c=>{const g=growth(displayEvents,c.id);const overdue=!g.last||daysSince(g.last.event_date)>7;const low=g.adg!==null&&g.adg<minGain;return <tr key={c.id}><td><button type="button" className="tag-link" onClick={()=>setDetail(c)}>{c.ear_tag}</button></td><td>{date19(g.last?.event_date||'–')}</td><td>{g.last?.weight_kg!=null?g.last.weight_kg+' kg':'–'}</td><td>{g.adg!==null?g.adg+' g/Tag':'Noch nicht berechenbar'}</td><td><span className={'growth-tag '+(low?'growth-red':overdue?'growth-yellow':'growth-green')}>{low?'Unter Mindestwert':overdue?'Wiegung fällig':'Im Plan'}</span></td></tr>})}</tbody></table></div></section>}{page==='Fütterung'&&farm&&<FeedingPlanner key={sessionScope} farmId={farm.id} owner={owner} calves={calves} boxes={boxes} mode="feeding" onHealthChange={setCalfHealth}/>}{page==='Aufgaben'&&<div className="work-tabs" role="group" aria-label="Aufgabenbereiche">{[['list','Aufgabenliste'],['treatment','Behandlungen planen'],['health','Gesundheitsdokumentation']].map(([v,l])=><button type="button" key={v} aria-pressed={taskView===v} onClick={()=>void leave18(()=>{setReminderFocus(null);setTaskView(v)},taskView===v?':not(*)':'form')}>{l}</button>)}</div>}{page==='Aufgaben'&&taskView==='list'&&<TaskOverview key={sessionScope} tasks={tasks} boxes={boxes} fallbackRows={offlineTasks} onOpenCalf={id=>{const calf=calves.find(c=>c.id===id&&c.farm_id===farm.id);if(calf)setDetail(calf)}}/>}
{page==='Gewichte'&&<section className="panel"><div className="panel-head"><h2>Gewichte – Dokumentation</h2></div><div className="table-wrap"><table><thead><tr><th>Datum</th><th>Kalb</th><th>Beschreibung</th><th>Gewicht</th><th>Aktion</th></tr></thead><tbody>{displayEvents.filter(e=>e.kind==='weight').map(e=><tr key={e.id}><td>{date19(e.event_date)}</td><td>{calves.find(c=>c.id===e.calf_id)?.ear_tag??'–'}</td><td>{e.details||'–'}</td><td>{e.weight_kg!=null?`${e.weight_kg} kg`:'–'}</td><td><button className="icon-danger" aria-label="Eintrag löschen" onClick={()=>removeEvent(e.id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div></section>}
{page==='Aufgaben'&&taskView==='health'&&<><HealthDonut calves={calves} title="Gesundheitsübersicht" onSelect={health=>{setHealthFilter(health);setStatusFilter('active');setLiveSearch('');list23.reset();setPage('Kälber')}}/><HealthInsights farmId={farm.id} calves={calves}/><TreatmentArchive farmId={farm.id}/><HealthWorkspace key={farm.id} focus={reminderFocus?.farmId===farm.id?reminderFocus:null} onFocusClear={()=>setReminderFocus(null)} farmId={farm.id} calves={calves} onTasksChanged={()=>void tasks.refresh()}/></>}{page==='Aufgaben'&&taskView==='treatment'&&<TreatmentPlanner320 key={farm.id} farmId={farm.id} calves={calves} owner={owner} onRefresh={()=>void refreshData()}/>}{page==='Einstellungen'&&settingsView==='medicines'&&<HealthWorkspace key={farm.id+'medicines'} farmId={farm.id} calves={calves} onTasksChanged={()=>void tasks.refresh()} medicineOnly/>}{page==='Team'&&<section className="panel"><div className="panel-head"><h2>Teammitglieder</h2></div><p className="subtle">Ein Betrieb kann mehrere Mitarbeiter haben. Ein Benutzer kann auch mehreren Betrieben angehören.</p>{members.map(m=><div className="member-row" key={m.user_id}><span className="avatar">{m.email[0]?.toUpperCase()}</span><span>{m.email}<small>{m.role==='owner'?'Betriebsleiter':'Mitarbeiter'}{owner&&' · Letzte Anmeldung: '+(m.last_sign_in_at?new Date(m.last_sign_in_at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Noch nie')}</small></span>{owner&&m.role==='employee'&&<div className="team-actions"><button className="outline" onClick={()=>transferOwner(m.user_id)}>Leitung übergeben</button><button className="outline" onClick={()=>removeMember(m.user_id)}>Entfernen</button></div>}</div>)}{owner&&<><h3>Mitarbeiter einladen</h3><form className="inline-form" data-draft18="" onSubmit={once19(addMember)}><input type="email" required placeholder="E-Mail-Adresse des Mitarbeiters" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)}/><button className="primary" disabled={inviting}>{inviting?'Wird gesendet …':'Einladung senden'}</button></form><p className="subtle">Die Einladung ist sieben Tage gültig. Zugriff entsteht erst nach ausdrücklicher Annahme.</p><h3>Einladungen</h3>{invites.length?invites.map(i=><div className="member-row" key={i.id}><span>{i.email}<small>{i.status==='pending'&&new Date(i.expires_at).getTime()<Date.now()?'Abgelaufen':({pending:'Ausstehend',accepted:'Angenommen',revoked:'Widerrufen'} as Record<string,string>)[i.status]||i.status} · gültig bis {date19(i.expires_at)}</small></span>{i.status==='pending'&&new Date(i.expires_at).getTime()>=Date.now()&&<button className="outline" onClick={()=>withdrawInvite(i.id)}>Widerrufen</button>}</div>):<p className="subtle">Keine Einladungen vorhanden.</p>}</>}</section>}{page==='Stallübersicht'&&<>{(stallView==='boxes'||stallView==='single'||stallView==='group')&&<Move382 key={sessionScope+stallView+(moveFocus||'')} initial={moveFocus} focus={stallBoxFocus} mode={stallView} farmId={farm.id} calves={calves} boxes={boxes} online={online} onRefresh={()=>refreshData()} onCalf={setDetail}/>}{stallView==='manage'&&<section className="panel"><h2>Boxen verwalten</h2><p className="subtle">Einzel- und Gruppenplätze frei benennen. Die Zuordnung erfolgt beim Kalb.</p><div className="box-grid">{boxes.map(b=><div key={b.id} data-box-sort-id={b.id} className={"box-card box-kind-"+b.kind+(editingBox===b.id?" box-editing343":"")}><strong>{b.name}</strong><small>{b.kind==='group'?'Gruppenbox':'Einzelbox / Iglu'}</small><small>{calves.filter(c=>c.box_id===b.id&&c.status==='active').length} aktive Kälber</small>{owner&&<button type="button" className="outline" onClick={()=>void leave18(()=>{setEditingBox(b.id);setEditBoxName(b.name);setEditBoxKind(b.kind)},'.box-edit-form343')}>Bearbeiten</button>}{owner&&<div className="box-controls343"><BoxDragHandle id={b.id} name={b.name} disabled={!online||boxSaving} onDrop={(source,target)=>void reorderBox(source,target)}/><button type="button" className="outline" aria-label="Nach oben" disabled={!online||boxSaving||boxes[0]?.id===b.id} onClick={()=>void reorderBox(b.id,boxes[boxes.findIndex(x=>x.id===b.id)-1].id)}>↑</button><button type="button" className="outline" aria-label="Nach unten" disabled={!online||boxSaving||boxes[boxes.length-1]?.id===b.id} onClick={()=>void reorderBox(b.id,boxes[boxes.findIndex(x=>x.id===b.id)+1].id)}>↓</button><button type="button" className="icon-danger" disabled={!online||boxSaving||calves.some(c=>c.box_id===b.id&&c.status==='active')} onClick={()=>void archiveBox(b.id,b.name)}><Trash2 size={16}/> Löschen</button></div>}</div>)}</div>{owner&&editingBox&&<form data-draft18="" className="box-create box-edit-form343" onSubmit={once19(updateBox)}><label>Box umbenennen<input required maxLength={100} value={editBoxName} onChange={e=>setEditBoxName(e.target.value)}/></label><label>Typ ändern<select value={editBoxKind} onChange={e=>setEditBoxKind(e.target.value)}><option value="single">Einzelbucht</option><option value="group">Gruppenbucht</option></select></label><button className="primary" type="submit">Änderungen speichern</button><button type="button" onClick={()=>void leave18(()=>setEditingBox(null),'.box-edit-form343')}>Abbrechen</button></form>}{owner&&<form data-draft18="" className="box-create box-new-form343" onSubmit={once19(addBox)}><label>Neue Box<input value={boxName} onChange={e=>setBoxName(e.target.value)} placeholder="z. B. Iglu 1 oder Gruppe A" required maxLength={100}/></label><label>Typ<select value={boxKind} onChange={e=>setBoxKind(e.target.value)}><option value="single">Einzelbox / Iglu</option><option value="group">Gruppenbox</option></select></label><button className="primary" type="submit">Box hinzufügen</button></form>}</section>}</>}{page==='Einstellungen'&&<section className="settings-hub"><div className="panel-head"><h2>Betriebseinstellungen</h2>{settingsView&&<button className="outline" onClick={()=>void leave18(()=>setSettingsView(''))}><ArrowLeft size={17}/> Zurück</button>}</div>{!settingsView&&<><SettingsGroup title="Betrieb & Nutzer" tone="green" items={[["Betriebsdaten",Settings,()=>setSettingsView('data')],["Benutzer & Rechte",Users,()=>setPage('Team')],["Stallbereiche & Boxen",CalfIcon,()=>{setStallView('manage');setPage('Stallübersicht')}],...(owner?[["Vertrag & Rechnungen",PortalIcon363,()=>setSettingsView('portal')],["Aufgabenvorlagen",ClipboardList,()=>setSettingsView('tasks')]] as SettingsItem[]:[])]}/><SettingsGroup title="Fütterung" tone="yellow" items={[["Tränkekurven",Milk,()=>setSettingsView('curves')],["MAT-Rechner",Scale,()=>setSettingsView('mat')]]}/><SettingsGroup title="Gesundheit" tone="red" items={[["Medikamente verwalten",HeartPulse,()=>setSettingsView('medicines')]]}/><SettingsGroup title="Konto & System" tone="blue" items={[["Mein Benutzerkonto",UserRound,openAccount]]}/><p className="settings-version">{farm.name} · Version 3.8.2 · {online?'Online':'Offline'}</p></>}</section>}{page==='Einstellungen'&&farm&&(settingsView==='curves'||settingsView==='mat')&&<FeedingPlanner key={farm.id+settingsView} farmId={farm.id} owner={owner} calves={calves} boxes={boxes} mode={settingsView==='mat'?'mat':'settings'}/>}{page==='Einstellungen'&&settingsView==='tasks'&&owner&&<TaskTemplateSettings key={sessionScope} tasks={tasks}/>}
{page==='Einstellungen'&&settingsView==='mat'&&<><section className="panel"><MatCalculatorButton key={farm.id} client={db} farmId={farm.id} online={online}/></section><MatSettings key={farm.id} client={db} farmId={farm.id} owner={owner} online={online}/></>}
{page==='Einstellungen'&&settingsView==='portal'&&owner&&db&&<Portal363 key={sessionScope} farm={farm} online={online} client={db}/>}{page==='Einstellungen'&&settingsView==='data'&&<section className="panel farm-data-panel"><h2>Betriebsdaten & Profil</h2><p><strong>Angemeldet als:</strong> {[user.user_metadata?.first_name,user.user_metadata?.last_name].filter(Boolean).join(' ')||'Kein Name hinterlegt'} <button type="button" className="text-button" onClick={openAccount}>Profil bearbeiten</button></p><p className="subtle">Deine Rolle: {owner?'Betriebsinhaber':'Mitarbeiter'}. {owner?'Du kannst die Betriebsdaten hier bearbeiten.':'Die Betriebsdaten können nur vom Betriebsinhaber geändert werden.'}</p><h3>Betriebsdaten</h3><form key={farm.id} onSubmit={once19(saveFarmSettings)} className="farm-settings-form"><Save22/><label>Betriebsname<input name="farm_name" required maxLength={150} defaultValue={farm.name} readOnly={!owner}/></label><label>Straße und Hausnummer des Stalls<input name="street_address" required={owner} maxLength={160} autoComplete="street-address" defaultValue={farm.street_address??''} readOnly={!owner} placeholder="Noch keine Adresse hinterlegt"/></label><div className="form-grid"><label>Postleitzahl<input name="postal_code" required={owner} inputMode="numeric" pattern="[0-9]{5}" title="Fünfstellige Postleitzahl" maxLength={5} autoComplete="postal-code" defaultValue={farm.postal_code??''} readOnly={!owner}/></label><label>Ort<input name="city" required={owner} maxLength={100} autoComplete="address-level2" defaultValue={farm.city??''} readOnly={!owner}/></label></div>{owner&&<button type="submit" className={busy?'primary spin18':'primary'} aria-busy={busy} disabled={busy}>{busy?'Bitte warten …':'Betriebsdaten speichern'}</button>}</form><p className="subtle" style={{marginTop:18}}>Die Stalladresse wird für die spätere Standortkarte des Plattformadministrators verwendet.</p>{owner&&<><hr className="settings-divider"/><h3>Weiteren Betrieb anlegen</h3><form className="farm-settings-form create18" onSubmit={once19(createFarm)}><label>Betriebsname *<input required maxLength={150} value={farmName} onChange={e=>setFarmName(e.target.value)}/></label><label>Straße und Hausnummer *<input required maxLength={160} autoComplete="street-address" value={newStreet} onChange={e=>setNewStreet(e.target.value)}/></label><div className="form-grid"><label>Postleitzahl *<input required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} value={newZip} onChange={e=>setNewZip(e.target.value)}/></label><label>Ort *<input required maxLength={100} value={newCity} onChange={e=>setNewCity(e.target.value)}/></label></div><button className="outline" disabled={busy}>Betrieb hinzufügen</button></form></>}</section>}{page==='Administration'&&isAdmin&&<section className="panel"><h2>Plattformadministration</h2><p>Du bist als Plattformadministrator angemeldet.</p><p className="subtle">Datenschutzfreundliche Gesamtzahlen ohne Offenlegung fremder Betriebsdaten. Keine globalen Bearbeitungsrechte.</p><button className="outline" onClick={()=>void loadAdminStats()}><RefreshCw size={16}/> Statistik laden</button>{adminStats&&<div className="stats"><Stat icon="🌿" label="Betriebe" value={adminStats.farms}/><Stat icon="👤" label="Registrierte Benutzer" value={adminStats.users}/><Stat icon="🐄" label="Kälber gesamt" value={adminStats.calves}/></div>}</section>}</> }</main></div>{adminFarmDetail&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAdminFarmDetail(null)}}><section className="modal" role="dialog" aria-modal="true" aria-label="Betriebsmitglieder" style={{maxWidth:700,width:"min(95vw,700px)"}}><div className="modal-head"><h2>{adminFarms.find(f=>f.id===adminFarmDetail)?.name??'Betrieb'} – Betriebsdetails</h2><button type="button" onClick={()=>setAdminFarmDetail(null)} aria-label="Schließen"><X/></button></div><Farm362 key={adminFarmDetail} id={adminFarmDetail} b={desk}/><h3>Betriebsmitglieder</h3><div className="table-wrap list369 members369"><table><thead><tr><th>Nutzer-ID</th><th>Vorname</th><th>Nachname</th><th>E-Mail</th><th>Rolle</th></tr></thead><tbody>{adminFarmMembers.map(m=><tr key={m.user_id}><td>{m.public_id??'–'}</td><td>{m.first_name||'–'}</td><td>{m.last_name||'–'}</td><td>{m.email}</td><td>{m.role==='owner'?'Betriebsinhaber':'Mitarbeiter'}</td></tr>)}</tbody></table></div>{!adminFarmMembers.length&&<p className="subtle">Keine Mitglieder geladen.</p>}</section></div>}{showAccount&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)void leave18(()=>setShowAccount(false),'.account-dialog form')}}><section className="modal account-dialog" role="dialog" aria-modal="true" aria-label="Mein Benutzerkonto" style={{maxWidth:540,maxHeight:"90dvh",overflowY:"auto",width:"min(94vw,540px)"}}><div className="modal-head"><h2>Mein Benutzerkonto</h2><button type="button" onClick={()=>void leave18(()=>setShowAccount(false),'.account-dialog form')} aria-label="Schließen"><X/></button></div><p className="subtle">Hier kannst du deine persönlichen Kontodaten verwalten.</p>{!isAdmin&&usageNotice&&<p className="subtle" role="status">Nutzungsstatistik konnte nicht gespeichert werden: {usageNotice}</p>}<p className="subtle"><strong>Deine Nutzer-ID:</strong> {myPublicId??(navigator.onLine?"Wird geladen …":"Offline nicht verfügbar")} <small>(nicht veränderbar)</small></p><form onSubmit={once19(saveAccount)}><Save22/><div className="form-grid"><label>Vorname<input autoComplete="given-name" value={profileFirst} onChange={e=>setProfileFirst(e.target.value)} required/></label><label>Nachname<input autoComplete="family-name" value={profileLast} onChange={e=>setProfileLast(e.target.value)} required/></label></div><label>E-Mail-Adresse<input type="email" required autoComplete="email" value={profileEmail} onChange={e=>setProfileEmail(e.target.value)}/></label><h3 style={{marginTop:22}}>Passwort ändern</h3><p className="subtle">Nur ausfüllen, wenn du ein neues Passwort vergeben möchtest.</p><label>Neues Passwort<Password15 minLength={8} autoComplete="new-password" value={profilePassword} onChange={e=>setProfilePassword(e.target.value)} placeholder="Mindestens 8 Zeichen"/></label><label>Neues Passwort wiederholen<Password15 minLength={8} autoComplete="new-password" value={profilePasswordRepeat} onChange={e=>setProfilePasswordRepeat(e.target.value)}/></label><button className="primary" type="submit" disabled={profileBusy} style={{minHeight:46,width:"100%",marginTop:12}}>{profileBusy?'Bitte warten …':'Änderungen speichern'}</button></form><Account15 client={db} admin={isAdmin}/><button type="button" className="outline" disabled={profileBusy} onClick={sendProfileReset} style={{minHeight:44,width:"100%",marginTop:12}}>Passwort per E-Mail zurücksetzen</button>{profileNotice&&<Feedback text={profileNotice} close={()=>setProfileNotice('')}/>}<button type="button" className="outline" onClick={()=>void leave18(()=>void logout29())} style={{minHeight:44,width:"100%",marginTop:12,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><LogOut size={17}/> Abmelden</button></section></div>}{detail&&detail.farm_id===farm?.id&&<CalfDetails onWeaningRefresh={()=>void refreshData()} key={detail.id} tasks={tasks} boxes={boxes} calf={calves.find(c=>c.id===detail.id)??detail} events={calfEvents(detail.id)} onHealthChange={next=>setCalfHealth(calves.find(c=>c.id===detail.id)??detail,next)} onClose={()=>setDetail(null)} onSave={async changes=>{if(!db||!farm)return "Keine Verbindung zur Datenbank.";const payload=changes.status==='active'&&detail.archived_at?{...changes,archived_at:null,archive_reason:null}:changes;const {error:saveError}=await db.from("calves").update(payload).eq("id",detail.id).eq("farm_id",farm.id);if(saveError)return saveError.message;await refreshData();return null}} onMove={()=>{setMoveFocus(detail.id);setDetail(null);setPage('Stallübersicht');setStallView('single')}} onArchive={()=>void toggleArchive(calves.find(c=>c.id===detail.id)??detail)} archiveBusy={busy}/>}{showCalf&&farm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)void leave18(()=>setShowCalf(false),'.calf-entry-dialog')}}><form className="modal calf-entry-dialog" role="dialog" aria-modal="true" aria-label={selected?'Kalb bearbeiten':'Neues Kalb anlegen'} onSubmit={once19(saveCalf)}><Save22/><div className="modal-head"><h2>{selected?'Kalb bearbeiten':'Neues Kalb anlegen'}</h2><button type="button" onClick={()=>void leave18(()=>setShowCalf(false),'.calf-entry-dialog')} aria-label="Schließen"><X/></button></div><div className="form-grid"><label>Ohrmarke *<div className="ear-tag-input"><input name="ear_tag" required maxLength={50} readOnly={!!selected} aria-readonly={!!selected} value={selected?.ear_tag??scannedTag??''} onChange={e=>setScannedTag(e.target.value)}/>{!selected&&<label className="outline camera-button" title="Ohrmarke fotografieren"><Camera size={19}/><input type="file" accept="image/*" capture="environment" onChange={e=>void scanEarTag(e.target.files?.[0]??null)} hidden/></label>}</div>{!selected&&<label>Erkennung<select value={ocrMode} onChange={e=>setOcrMode(e.target.value as 'local'|'online')}><option value="local">Lokal (Tesseract)</option><option value="online">Online (Cloud, Bildübertragung)</option></select></label>}{selected&&<small>Ohrmarkennummer ist nach dem Anlegen unveränderlich.</small>}{scanBusy&&<small>Ohrmarke wird gelesen …</small>}{scanNotice&&<small role="status">{scanNotice}</small>}</label><label>Name<input name="name" defaultValue={selected?.name??''}/></label><label>Geburtsdatum *<input name="birth_date" type="date" required defaultValue={selected?.birth_date??today27}/></label><label>Geschlecht<select name="sex" defaultValue={selected?.sex??'female'}><option value="female">Weiblich</option><option value="male">Männlich</option></select></label><label>Rasse<select name="breed" defaultValue={selected?.breed??'Fleckvieh'}>{["Fleckvieh","Schwarzbunt","Braunvieh","Jersey"].map(b=><option key={b} value={b}>{b}</option>)}</select></label><label>Mutter (Name oder Nummer)<input name="mother_reference" defaultValue={selected?.mother_reference??''} maxLength={120}/></label><label>Box / Iglu<select name="box_id" defaultValue={selected?.box_id??''}><option value="">Nicht zugeordnet</option>{boxes.map(b=><option key={b.id} value={b.id}>{b.kind==='group'?'Gruppe':'Einzel'} · {b.name}</option>)}</select></label><label>Tränkekurve<select name="milk_curve_id" value={milkChoice} onChange={e=>setMilkChoice(e.target.value)}><option value="">Automatisch nach Rasse/Geschlecht</option>{milkChoice&&!calfMilkCurves.some(c=>c.id===milkChoice)&&<option value={milkChoice}>Bisherige Tränkekurve</option>}{calfMilkCurves.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Status<select name="status" defaultValue={selected?.status??'active'}><option value="active">Aktiv</option><option value="left">Abgegangen</option>{selected?.status==='archived'&&<option value="archived">Archiviert</option>}</select></label><label>Geburtsgewicht (kg, optional)<input name="birth_weight_kg" type="number" min="0.1" max="2000" step="0.1" defaultValue={selected?.birth_weight_kg??''}/></label></div><label>Notizen<textarea name="notes" rows={3} defaultValue={selected?.notes??''}/></label>{!selected&&<BirthTreatment359 key={farm.id} farmId={farm.id}/>}<div className="entry-actions"><button className="primary" disabled={busy}>{selected?'Änderungen speichern':'Kalb speichern'}</button><button type="button" className="outline" onClick={()=>void leave18(()=>setShowCalf(false),'.calf-entry-dialog')}>Abbrechen</button></div></form></div>}{showEvent&&farm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)void leave18(()=>setShowEvent(false),'.event-entry-dialog')}}><form className="modal event-entry-dialog" onSubmit={once19(saveEvent)}><div className="modal-head"><h2>Neuen Eintrag erfassen</h2><button type="button" onClick={()=>void leave18(()=>setShowEvent(false),'.event-entry-dialog')} aria-label="Schließen"><X/></button></div><label>Kalb<select name="calf_id" required>{calves.map(c=><option key={c.id} value={c.id}>{c.ear_tag} {c.name??''}</option>)}</select></label><label>Datum<input name="event_date" type="date" required defaultValue={new Date().toISOString().slice(0,10)}/></label>{page==='Gewichte'&&<label>Gewicht (kg) *<input required name="weight_kg" type="number" step="0.1" min="0" max="2000"/></label>}{page==='Fütterung'&&<label>Milchmenge (Liter, optional)<input name="milk_liters" type="number" step="0.1" min="0" max="1000"/></label>}<label>Beschreibung<textarea name="details" rows={3}/></label><button className="primary" disabled={!calves.length}>Speichern</button>{!calves.length&&<p className="subtle">Bitte zuerst ein Kalb anlegen.</p>}</form></div>}</div>}


// v2.1.0: Gesundheitsmonitor – ausschließlich betriebsgebundene Daten, keine automatische medizinische Diagnose.
function DesktopDashboard({farmId,calves,rows,dueCount,tasksReady,stockReady,online,onPage,onCalf}:{farmId:string;calves:Calf[];rows:FarmTask[];dueCount:number;tasksReady:boolean;stockReady:boolean;online:boolean;onPage:(p:string)=>void;onCalf:(c:Calf)=>void}){
 const [feeding,setFeeding]=useState<{calf_id:string;status:string}[]|null>(null);
 const [round,setRound]=useState('morning');
 const [desktop,setDesktop]=useState(()=>window.matchMedia('(min-width:1100px)').matches);
 useEffect(()=>{const media=window.matchMedia('(min-width:1100px)');const change=()=>setDesktop(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[]);
 useEffect(()=>{let live=true;setFeeding(null);if(!desktop||!online||!db)return;void db.from('calf_feeding_rounds').select('calf_id,status').eq('farm_id',farmId).eq('feeding_date',dateInFarmTime()).eq('round',round).then(({data,error})=>{if(live&&!error)setFeeding(data??[])});return()=>{live=false}},[farmId,online,round,desktop]);
 const today=dateInFarmTime();const due=rows.filter(r=>r.category==='today'||r.category==='overdue');const todays=rows.filter(r=>r.due_date===today&&(r.category==='today'||r.category==='completed'));const warnings=calves.filter(c=>c.health_status==='red'||c.health_status==='yellow');
 if(!desktop)return null;
 const signals=feeding?.filter(r=>calves.some(c=>c.id===r.calf_id));
 return <details className="panel desktop-extra341"><summary>Weitere Tagesübersicht</summary><div className="desktop-work8"><article className="panel"><h2><Milk/> Fütterungsübersicht</h2><div className="desktop-rows8"><select aria-label="Dashboard Fütterungsrunde" value={round} onChange={e=>setRound(e.target.value)}><option value="morning">Früh</option><option value="noon">Mittag</option><option value="evening">Abend</option></select>{!online||!stockReady||!signals?<p>Rundenstatus nicht verfügbar.</p>:<>{(['green','yellow','red'] as const).map((h,i)=><div key={h} className={'desktop-signal8 '+h}><i className={'traffic-dot '+h}/><strong>{signals.filter(r=>r.status===h).length}</strong> {['Normal','Reduziert','Nichts getrunken'][i]}</div>)}<small>{calves.filter(c=>!signals.some(r=>r.calf_id===c.id)).length} ohne Rundeneintrag</small></>}</div><button className="primary" onClick={()=>onPage('Fütterung')}>Fütterung öffnen</button></article><article className="panel"><h2><HeartPulse/> Gesundheitsübersicht</h2><div className="desktop-rows8">{!stockReady?<p>Bestand nicht verfügbar.</p>:!warnings.length?<p>Keine auffälligen Kälber.</p>:warnings.slice(0,5).map(c=><button className="desktop-row8" key={c.id} onClick={()=>onCalf(c)}><BreedPortrait breed={c.breed}/><div><strong>{c.name||c.ear_tag}</strong><small>{c.health_status==='red'?'Krank':'Auffällig'}</small></div><i className={'traffic-dot '+c.health_status}/></button>)}</div><button className="outline" onClick={()=>onPage('Gesundheit')}>Gesundheit öffnen</button></article></div></details>
}
function DesktopStall({calves,boxes,ready,onBox,onManage,onCalf,onMove,onGroup}:{calves:Calf[];boxes:{id:string;name:string;kind:string}[];ready:boolean;onBox:(id:string)=>void;onManage:()=>void;onCalf:(c:Calf)=>void;onMove:()=>void;onGroup:()=>void}){
 const [query,setQuery]=useState(''),[area,setArea]=useState('all'),[group,setGroup]=useState('all'),[status,setStatus]=useState('all');
 const entries=[...boxes,{id:'',name:'Ohne Box',kind:'unassigned'}].map(b=>({...b,residents:calves.filter(c=>(c.box_id||'')===b.id)}));
 const visible=entries.filter(b=>(area==='all'||b.kind===area)&&(group==='all'||b.id===group)&&(status==='all'||b.residents.some(c=>(c.health_status||'green')===status))&&(!query.trim()||[b.name,...b.residents.flatMap(c=>[c.ear_tag,c.name||''])].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))));
 return <section className="desktop-stall8"><div className="panel desktop-stall-filters8"><input aria-label="Stall suchen" placeholder="Kalb, Ohrmarke oder Box suchen" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Stallbereich" value={area} onChange={e=>{setArea(e.target.value);setGroup('all')}}><option value="all">Alle Bereiche</option><option value="single">Einzelboxen</option><option value="group">Gruppen</option><option value="unassigned">Ohne Box</option></select><select aria-label="Stallgruppe" value={group} onChange={e=>{setGroup(e.target.value);setArea('all')}}><option value="all">Alle Gruppen</option>{boxes.filter(b=>b.kind!=='single').map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select><select aria-label="Stall Gesundheitsstatus" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Alle Status</option><option value="green">Gesund</option><option value="yellow">Auffällig</option><option value="red">Krank</option></select></div><div className="desktop-stall-counts8">{[['Aktive Kälber',calves.length],['Einzelboxen',boxes.filter(b=>b.kind==='single').length],['Gruppen',boxes.filter(b=>b.kind!=='single').length],['Gesund',calves.filter(c=>(c.health_status||'green')==='green').length],['Auffällig',calves.filter(c=>c.health_status==='yellow').length],['Krank',calves.filter(c=>c.health_status==='red').length]].map(([label,n])=><div key={label}><strong>{ready?n:'–'}</strong><small>{label}</small></div>)}</div>{!ready?<p className="notice">Bestand nicht bestätigt. Bitte Verbindung prüfen.</p>:<div className="desktop-stall-columns8">{[true,false].map(single=><article className="panel" key={String(single)}><h2>{single?'Einzelboxen':'Gruppen und ohne Box'} <button className="outline" onClick={onManage}>Verwalten</button></h2>{visible.filter(b=>(b.kind==='single')===single).map(b=><div className="desktop-stall-row8" key={b.id}><button className="tag-link" onClick={()=>onBox(b.id)}>{b.name}</button><div>{single?b.residents.map(c=><button className="tag-link" key={c.id} onClick={()=>onCalf(c)}>{c.name||c.ear_tag}<small>{calfAge(c.birth_date)}</small></button>):<strong>{b.residents.length} {b.residents.length===1?'Kalb':'Kälber'}</strong>}{single&&!b.residents.length&&<small>Frei</small>}</div><div className="desktop-stall-signals8">{(['green','yellow','red'] as const).map(h=><span key={h}><i className={'traffic-dot '+h}/>{b.residents.filter(c=>(c.health_status||'green')===h).length}</span>)}</div><button className="outline" onClick={()=>onBox(b.id)} aria-label={'Box öffnen '+b.name}>›</button></div>)}{!visible.some(b=>(b.kind==='single')===single)&&<p>Keine passenden Boxen.</p>}</article>)}</div>}<div className="desktop-stall-actions8"><button className="primary" onClick={onMove}>Kälber umstallen</button><button className="outline" onClick={onGroup}>Gruppe umstallen</button><button className="outline" onClick={onManage}>Boxen verwalten</button></div></section>
}
function DashboardDataNotice({available,notice,at}:{available:boolean;notice:string;at:number|null}){return notice?<p className="notice" role="status">{notice}{available&&at?` · Stand: ${new Date(at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}`:''}</p>:null}
function DashboardMetrics({calves,onSelect,available,notice,at}:{calves:Calf[];onSelect:(h:string)=>void;available:boolean;notice:string;at:number|null}){
 const active=calves.filter(c=>c.status==='active');
 const percentages=healthPercentages(active.map(c=>c.health_status||"green"));
 const items=[['all','Kälber',CalfIcon],['green','Gesund',HeartPulse],['yellow','Auffällig',Eye],['red','Krank',HeartPulse]] as const;
 return <><DashboardDataNotice available={available} notice={notice} at={at}/><section className="dashboard-metrics" aria-label="Bestandsübersicht">{items.map(([h,label,Icon])=>{const n=active.filter(c=>h==='all'||(c.health_status||'green')===h).length;return <button key={h} className={'dashboard-metric metric-'+h} onClick={()=>onSelect(h)}><Icon size={24}/><strong>{available?n:"–"}</strong><span>{h==='all'&&available&&n===1?'Kalb':label}</span><small aria-hidden={h==='all'}>{h==='all'?" ":available?(percentages[h]+" %"):"–"}</small></button>})}</section></>
}
function shortTreatmentName(name:string){return name.replace(/\s*(?:[-–—,:;]\s*)?(?:\(?\d+\s*Tage?\b|nur nach (?:tier)?ärztlicher Anweisung).*$/i,'').trim().replace(/[\s,;:–—-]+$/,'')||name}
function DashboardWork({rows,farmCounts,farmDoneToday,onTasks,onHealth,available,notice,at}:{rows:FarmTask[];farmCounts?:Partial<Record<import('./task-model').TaskCategory,number>>;farmDoneToday?:number;onTasks:()=>void;onHealth:()=>void;available:boolean;notice:string;at:number|null}){
 const treatments=rows.filter(r=>r.is_treatment&&(r.category==='today'||r.category==='overdue'));
 return <><DashboardDataNotice available={available} notice={notice} at={at}/><section className="dashboard-work"><article className="panel"><button className="dashboard-card-heading" onClick={onHealth}><HeartPulse size={20}/> Anstehende Behandlungen <span>›</span></button>{available?<><p><strong>{treatments.length}</strong> fällig</p>{treatments.slice(0,3).map((r,i)=><div className="dashboard-treatment" key={i}><span>{shortTreatmentName(r.name)}<small>{r.ear_tag}</small></span><time dateTime={r.due_date}>{r.due_date.split('-').reverse().join('.')}</time></div>)}</>:<p>Nicht verfügbar</p>}</article></section></>

}
function DashboardReminders({farmId,online,calves,onOpen,onCalf}:{farmId:string;online:boolean;calves:Calf[];onCalf:(calf:Calf)=>void;onOpen:(r:{id:string;table:HealthTable})=>void}){
 const [items,setItems]=useState<{id:string;table:HealthTable;label:string;date:string;calfId:string}[]|null>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{let cancelled=false;setItems(null);setFailed(false);if(!online||!db)return;void Promise.all([db.from('calf_followups').select('id,calf_id,title,due_on,status').eq('farm_id',farmId).eq('status','open'),db.from('calf_vaccinations').select('id,calf_id,vaccine_name,next_due_on').eq('farm_id',farmId)]).then(([a,b])=>{if(cancelled)return;if(a.error||b.error){setFailed(true);return;}setItems([...(a.data||[]).filter(r=>r.due_on).map(r=>({id:String(r.id),table:'calf_followups' as const,label:String(r.title||'Nachkontrolle'),date:String(r.due_on),calfId:String(r.calf_id)})),...(b.data||[]).filter(r=>r.next_due_on).map(r=>({id:String(r.id),table:'calf_vaccinations' as const,label:String(r.vaccine_name||'Folgeimpfung'),date:String(r.next_due_on),calfId:String(r.calf_id)}))].sort((x,y)=>x.date.localeCompare(y.date)));},()=>{if(!cancelled)setFailed(true)});return()=>{cancelled=true}},[farmId,online]);
 return <section className="panel dashboard-reminders"><h2>Hinweise &amp; Erinnerungen</h2>{!online?<p>Offline nicht verfügbar.</p>:failed?<p>Erinnerungen konnten nicht geladen werden.</p>:items===null?<p>Erinnerungen werden geladen …</p>:!items.length?<p>Keine offenen Erinnerungen.</p>:items.slice(0,3).map(r=>{const calf=calves.find(c=>c.id===r.calfId);return <div className="reminder-row342" key={r.table+r.id}><div><button className="reminder-title342" onClick={()=>onOpen(r)}>{shortTreatmentName(r.label)}</button><small>{calf?<button className="reminder-tag342" onClick={()=>onCalf(calf)}>{calf.ear_tag}</button>:'Tier nicht im Bestand'}{calf?.status==='archived'?' · Archiviert':calf?.status==='left'?' · Abgegangen':''}</small></div><time>{r.date.split('-').reverse().join('.')}</time><button className="reminder-open342" aria-label="Erinnerung öffnen" onClick={()=>onOpen(r)}>›</button></div>})}</section>
}
function HealthDonut({calves,onSelect,onAdd,title="Kälber – Übersicht"}:{calves:Calf[];onSelect:(health:string)=>void;onAdd?:()=>void;title?:string}){
 const active=calves.filter(c=>c.status==='active');
 const counts={green:0,yellow:0,red:0};
 active.forEach(c=>{const h=c.health_status||'green';if(h==='yellow'||h==='red')counts[h]++;else counts.green++});
 const total=active.length;
 const colors={green:'#24a56a',yellow:'#e5b52e',red:'#d95252'};
 let cursor=0;
 const segments=(['green','yellow','red'] as const).map(k=>{const begin=cursor;cursor+=total?counts[k]/total*100:0;return `${colors[k]} ${begin}% ${cursor}%`});
 return <section id="dashboard-health-overview" className="panel health-donut-panel"><h2><CalfIcon size={24}/> {title}</h2><div className="health-donut-layout"><div className="health-donut" role="img" aria-label={`${total} ${total===1?"aktives Kalb":"aktive Kälber"}: ${counts.green} grün, ${counts.yellow} gelb, ${counts.red} rot`} style={{background:total?`conic-gradient(${segments.join(',')})`:'#d8e1dc'}}><div className="health-donut-center"><strong>{total}</strong><span>{total===1?"aktives Kalb":"aktive Kälber"}</span></div></div><div className="health-donut-legend">{(['green','yellow','red'] as const).map(k=><button key={k} type="button" className="outline" onClick={()=>onSelect(k)}><span className="traffic-dot" style={{background:colors[k]}}/> {k==='green'?'Gesund':k==='yellow'?'Auffällig':'Krank'} <strong>{counts[k]}</strong></button>)}</div></div>{onAdd&&<button type="button" className="primary dashboard-add" onClick={onAdd}><Plus size={20}/> Kalb anlegen</button>}</section>
}
function MiniHealthOverview({calves,onSelect}:{calves:Calf[];onSelect:(signal:'green'|'yellow'|'red')=>void}){
 const active=calves.filter(c=>c.status==='active');
 const counts={green:0,yellow:0,red:0};
 active.forEach(c=>{const h=c.health_status||'green';if(h==='red'||h==='yellow')counts[h]++;else counts.green++});
 const total=active.length;
 const colors={green:'#24a56a',yellow:'#e5b52e',red:'#d95252'};
 let cursor=0;
 const segments=(['green','yellow','red'] as const).map(k=>{const begin=cursor;cursor+=total?counts[k]/total*100:0;return `${colors[k]} ${begin}% ${cursor}%`});
 const scrollToHealth=()=>document.getElementById('dashboard-health-overview')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 return <div className="mini-health-overview" aria-label={`Gesundheitsstatus: ${total} ${total===1?"aktives Kalb":"aktive Kälber"}`}>
  <button type="button" className="mini-health-ring-button" title="Zur großen Gesundheitsübersicht" aria-label={`${total} ${total===1?"aktives Kalb":"aktive Kälber"}. Zur Gesundheitsübersicht springen`} onClick={scrollToHealth}>
   <span className="mini-health-ring" style={{background:total?`conic-gradient(${segments.join(',')})`:'#d8e1dc'}}><span>{total}</span></span>
  </button>
  <div className="mini-health-numbers" aria-label="Gesundheitsfilter">{(['green','yellow','red'] as const).map(k=><button type="button" key={k} className="mini-health-filter" title={`${counts[k]} ${k==='green'?'gesund':k==='yellow'?'unter Beobachtung':'krank'} – Kälber anzeigen`} aria-label={`${counts[k]} ${k==='green'?'gesunde':k==='yellow'?'zu beobachtende':'kranke'} Kälber anzeigen`} onClick={()=>onSelect(k)}><i className={'mini-dot '+k}/>{counts[k]}</button>)}</div>
  {counts.red>0&&<button type="button" className="mini-health-warning" onClick={()=>onSelect('red')}>{counts.red} {counts.red===1?'Kalb':'Kälber'} benötigt {counts.red===1?'Aufmerksamkeit':'Aufmerksamkeit'}</button>}
 </div>;
}

function HealthInsights({farmId,calves,compact=false,initialSignal=null}:{farmId:string;calves:Calf[];compact?:boolean;initialSignal?:'red'|'yellow'|'green'|null}){
 const [selectedSignal,setSelectedSignal]=useState<'red'|'yellow'|'green'|'all'|null>(initialSignal);
 const [selectedDaily,setSelectedDaily]=useState<number|null>(null);
 const [cases,setCases]=useState<HealthRow[]>([]),[followups,setFollowups]=useState<HealthRow[]>([]),[vaccines,setVaccines]=useState<HealthRow[]>([]),[treatments,setTreatments]=useState<HealthRow[]>([]),[loadError,setLoadError]=useState(''),[loadingHealth,setLoadingHealth]=useState(true);
 useEffect(()=>{let cancelled=false;setLoadingHealth(true);setLoadError('');void (async()=>{
  if(!db)return;const tables=['calf_health_cases','calf_followups','calf_vaccinations','calf_treatments'] as const;
  const results=await Promise.all(tables.map(t=>db!.from(t).select('*').eq('farm_id',farmId)));
  if(cancelled)return;const failed=results.find(r=>r.error);if(failed?.error){setLoadError(failed.error.message);setLoadingHealth(false);return;}
  setCases((results[0].data??[]) as HealthRow[]);setFollowups((results[1].data??[]) as HealthRow[]);setVaccines((results[2].data??[]) as HealthRow[]);setTreatments((results[3].data??[]) as HealthRow[]);setLoadingHealth(false);
 })();return()=>{cancelled=true}},[farmId]);
 const today=healthDate();const inSeven=new Date(today+'T12:00:00');inSeven.setDate(inSeven.getDate()+7);const seven=inSeven.toLocaleDateString('sv-SE');
 const openCases=cases.filter(c=>c.status==='open'||c.status==='in_treatment');
 const pending=followups.filter(f=>f.status==='open'&&!!f.due_on).map(f=>({calfId:f.calf_id||'',date:String(f.due_on),label:'Nachkontrolle: '+String(f.title||'Kontrolle')})).concat(vaccines.filter(v=>!!v.next_due_on).map(v=>({calfId:v.calf_id||'',date:String(v.next_due_on),label:'Folgeimpfung: '+String(v.vaccine_name||'Impfung')})));
 const alerts=pending.filter(x=>x.date<=seven).sort((a,b)=>a.date.localeCompare(b.date));
 const withdrawals=treatments.flatMap(t=>[{date:t.milk_withdrawal_until,label:'Milch',calfId:t.calf_id},{date:t.meat_withdrawal_until,label:'Fleisch',calfId:t.calf_id}]).filter(x=>x.date&&String(x.date)>=today);
 const calfTag=(id:unknown)=>calves.find(c=>c.id===id)?.ear_tag||'Unbekannt';
 const calfLink=(id:string|undefined)=>id ? <button type="button" className="tag-link" onClick={()=>window.dispatchEvent(new CustomEvent('calfmanager:open-calf',{detail:id}))}>{calfTag(id)}</button> : <span className="subtle">Kalb nicht zugeordnet</span>;
 const status=(id:string)=>calves.find(c=>c.id===id)?.health_status||'green';
 const counts={red:calves.filter(c=>c.status==='active'&&status(c.id)==='red').length,yellow:calves.filter(c=>c.status==='active'&&status(c.id)==='yellow').length,green:calves.filter(c=>c.status==='active'&&status(c.id)==='green').length};
 const reasons=(id:string)=>{const found:string[]=[status(id)==='red'?'Vom Mitarbeiter auf Rot gesetzt':status(id)==='yellow'?'Vom Mitarbeiter auf Gelb gesetzt':''];for(const c of openCases.filter(x=>x.calf_id===id))found.push('Krankheitsfall: '+String(c.diagnosis||c.symptoms||'offen / in Behandlung'));for(const a of pending.filter(x=>x.calfId===id&&x.date<=seven))found.push(a.label+' · '+a.date);for(const w of withdrawals.filter(x=>x.calfId===id))found.push('Wartezeit '+w.label+' bis '+String(w.date));return [...new Set(found.filter(Boolean))]};
 const selectedCalves=calves.filter(c=>c.status==='active'&&(selectedSignal==='all'||status(c.id)===selectedSignal));
 if(loadingHealth)return <section className="panel"><p className="subtle">Gesundheitsmonitor wird geladen …</p></section>;
 if(loadError)return <section className="panel"><p className="notice">Gesundheitsmonitor konnte nicht geladen werden: {explain19(loadError)}</p></section>;
 return <section className="panel health-monitor"><div className="panel-head"><div><h2>{compact?'Gesundheitsampel im Bestand':'Tagesübersicht und Gesundheitswarnungen'}</h2></div></div>
 {compact&&<div className="health-traffic-stats"><button type="button" className="traffic-select" aria-pressed={selectedSignal==='red'} onClick={()=>setSelectedSignal(selectedSignal==='red'?null:'red')}><strong className="traffic-dot red"/> {counts.red} in Behandlung / krank</button><button type="button" className="traffic-select" aria-pressed={selectedSignal==='yellow'} onClick={()=>setSelectedSignal(selectedSignal==='yellow'?null:'yellow')}><strong className="traffic-dot yellow"/> {counts.yellow} Aufmerksamkeit</button><button type="button" className="traffic-select" aria-pressed={selectedSignal==='green'} onClick={()=>setSelectedSignal(selectedSignal==='green'?null:'green')}><strong className="traffic-dot green"/> {counts.green} ohne offene Meldung</button><button type="button" className="traffic-select traffic-all" aria-pressed={selectedSignal==='all'} onClick={()=>setSelectedSignal(selectedSignal==='all'?null:'all')}>Alle Kälber · {counts.red+counts.yellow+counts.green}</button></div>}
 {!compact&&<><div className="health-traffic-stats">{(['red','yellow'] as const).map(h=><button key={h} type="button" className="traffic-select" aria-pressed={selectedSignal===h} onClick={()=>setSelectedSignal(selectedSignal===h?null:h)}><span className={'traffic-dot '+h}/>{h==='red'?'Kranke Kälber':'Auffällige Kälber'} ({counts[h]})</button>)}</div><div className="health-insight-grid">{[
 {label:'Offene Krankheitsfälle',count:openCases.length},
 {label:'Heute fällig oder überfällig',count:alerts.filter(a=>a.date<=today).length},
 {label:'In den nächsten 7 Tagen',count:alerts.filter(a=>a.date>today).length},
 {label:'Dokumentierte laufende Wartezeiten',count:withdrawals.length}
 ].map((item,i)=><button key={i} type="button" className="daily-summary-tile" aria-expanded={selectedDaily===i} onClick={()=>setSelectedDaily(selectedDaily===i?null:i)}><strong>{item.count}</strong><span>{item.label}</span><span aria-hidden="true">{selectedDaily===i?'▴':'▾'}</span></button>)}</div>
 {selectedDaily!==null&&<div className="daily-detail" role="region" aria-label="Details zur Tagesübersicht"><h3>{['Offene Krankheitsfälle','Heute fällig oder überfällig','In den nächsten 7 Tagen','Dokumentierte laufende Wartezeiten'][selectedDaily]}</h3>{selectedDaily===0?(openCases.length?openCases.map(c=><div className="health-alert-row" key={c.id}>{calfLink(c.calf_id)}<span>{String(c.diagnosis||c.symptoms||'Offener Krankheitsfall')}</span></div>):<p className="subtle">Keine offenen Krankheitsfälle.</p>):selectedDaily===3?(withdrawals.length?withdrawals.map((w,i)=><div className="health-alert-row" key={i}>{calfLink(w.calfId)}<span>Wartezeit {w.label}</span><time>bis {date19(String(w.date))}</time></div>):<p className="subtle">Keine laufenden Wartezeiten.</p>):(alerts.filter(a=>selectedDaily===1?a.date<=today:a.date>today).length?alerts.filter(a=>selectedDaily===1?a.date<=today:a.date>today).map((a,i)=><div className="health-alert-row" key={i}>{calfLink(a.calfId)}<span>{a.label}</span><time>{date19(a.date)}</time></div>):<p className="subtle">Keine Einträge vorhanden.</p>)}</div>}
 <h3>Anstehende Maßnahmen</h3>{alerts.length?alerts.slice(0,15).map((a,i)=><div className="health-alert-row" key={i}><span className={a.date<today?'alert-overdue':a.date===today?'alert-today':'alert-soon'}>{a.date<today?'Überfällig':a.date===today?'Heute':'Bald'}</span>{calfLink(a.calfId)}<span>{a.label}</span><time>{date19(a.date)}</time></div>):<p className="subtle">Keine fälligen oder innerhalb von sieben Tagen anstehenden Kontrollen oder Folgeimpfungen.</p>}
 {withdrawals.length>0&&<><h3>Dokumentierte Wartezeiten</h3>{withdrawals.slice(0,12).map((w,i)=><div className="health-alert-row" key={i}><span className="alert-soon">{w.label}</span>{calfLink(w.calfId)}<span>Wartezeit laut Eintrag</span><time>bis {date19(String(w.date))}</time></div>)}</>}
 </>}
 {compact&&selectedSignal&&<div className="health-traffic-list" role="region" aria-label="Gefilterte Kälber">{selectedCalves.map(c=><div key={c.id}><span className={'traffic-dot '+status(c.id)}/><button type="button" className="tag-link" onClick={()=>window.dispatchEvent(new CustomEvent('calfmanager:open-calf',{detail:c.id}))}>{c.ear_tag}</button><span>{status(c.id)==='red'?'Behandlung erforderlich':status(c.id)==='yellow'?'Beobachtung':'Unauffällig'}</span></div>)}{!selectedCalves.length&&<p className="subtle">Keine Kälber in dieser Auswahl.</p>}</div>}
 {(!compact||selectedSignal==='red'||selectedSignal==='yellow')&&(['red','yellow'] as const).filter(signal=>compact?selectedSignal===signal:!selectedSignal||selectedSignal===signal).map(signal=><div key={signal} className={'traffic-detail traffic-detail-'+signal}><h3>{signal==='red'?'Kranke Kälber':'Auffällige Kälber'} ({counts[signal]})</h3>{calves.filter(c=>c.status==='active'&&status(c.id)===signal).map(c=><div className="traffic-detail-row" key={c.id}>{!compact&&<BreedPortrait breed={c.breed}/>}<button type="button" className="outline" onClick={()=>window.dispatchEvent(new CustomEvent('calfmanager:open-calf',{detail:c.id}))}>{c.ear_tag}{c.name?' · '+c.name:''}</button><ul>{reasons(c.id).map((r,i)=><li key={i}>{r}</li>)}</ul></div>)}{!counts[signal]&&<p className="subtle">Keine betroffenen Kälber.</p>}</div>)}
 </section>;
}

// Erweiterte Gesundheitsverwaltung 2.0.0. Alle Daten sind betriebsgebunden.
type HealthTable='farm_medicines'|'calf_health_cases'|'calf_treatments'|'calf_vaccinations'|'calf_followups';
type HealthRow={id:string;farm_id:string;calf_id?:string;name?:string;kind?:string;archived?:boolean;status?:string;onset_date?:string;started_on?:string;ended_on?:string;administered_on?:string;next_due_on?:string;due_on?:string;title?:string;diagnosis?:string;symptoms?:string;medicine_name?:string;vaccine_name?:string;withdrawal_meat_days?:number|null;withdrawal_milk_days?:number|null;meat_withdrawal_until?:string|null;milk_withdrawal_until?:string|null;notes?:string;completed_on?:string;[key:string]:unknown};
const healthKinds=[['calf_health_cases','Krankheiten'],['calf_treatments','Behandlungen'],['calf_vaccinations','Impfungen'],['calf_followups','Nachkontrollen'],['farm_medicines','Medikamentenliste']] as const;
const healthFields:Record<HealthTable,Array<[string,string,string?]>>={
 farm_medicines:[['name','Medikament / Impfstoff *'],['kind','Art','kind'],['active_ingredient','Wirkstoff'],['manufacturer','Hersteller'],['dosage_form','Darreichungsform'],['administration_route','Verabreichungsart'],['default_dose','Standarddosis','number'],['dose_unit','Einheit'],['withdrawal_milk_days','Wartezeit Milch (Tage)','integer'],['withdrawal_meat_days','Wartezeit Fleisch (Tage)','integer'],['batch_number','Chargennummer'],['expires_on','Verfallsdatum','date'],['notes','Hinweise','textarea']],
 calf_health_cases:[['calf_id','Kalb *','calf'],['onset_date','Krankheitsbeginn *','date'],['symptoms','Symptome','textarea'],['diagnosis','Diagnose'],['veterinarian','Tierarzt'],['status','Status','case_status'],['resolved_on','Abgeschlossen am','date'],['notes','Verlauf / Hinweise','textarea']],
 calf_treatments:[['calf_id','Kalb *','calf'],['health_case_id','Zugehörige Krankheit','case'],['medicine_id','Medikament aus Liste','medicine'],['medicine_name','Medikament *'],['active_ingredient','Wirkstoff'],['manufacturer','Hersteller'],['batch_number','Charge'],['dosage_form','Darreichungsform'],['administration_route','Verabreichungsart'],['dose','Tatsächliche Dosis','number'],['dose_unit','Einheit'],['veterinarian','Tierarzt'],['started_on','Beginn *','date'],['ended_on','Letzte Anwendung *','date'],['withdrawal_milk_days','Wartezeit Milch ab letzter Gabe (Tage)','integer'],['withdrawal_meat_days','Wartezeit Fleisch ab letzter Gabe (Tage)','integer'],['notes','Behandlungsverlauf','textarea']],
 calf_vaccinations:[['calf_id','Kalb *','calf'],['medicine_id','Impfstoff aus Liste','vaccine'],['vaccine_name','Impfstoff *'],['manufacturer','Hersteller'],['batch_number','Charge'],['administered_on','Impfdatum *','date'],['next_due_on','Nächster Impftermin','date'],['dose','Dosis','number'],['dose_unit','Einheit'],['administration_route','Verabreichungsart'],['veterinarian','Tierarzt'],['notes','Hinweise','textarea']],
 calf_followups:[['calf_id','Kalb *','calf'],['health_case_id','Zugehörige Krankheit','case'],['due_on','Kontrolltermin *','date'],['title','Anlass *'],['notes','Hinweise','textarea'],['status','Status','follow_status']]
};
const healthDate = () => dateInFarmTime();
const healthLabel=(row:HealthRow,table:HealthTable)=>table==='farm_medicines'?row.name:table==='calf_health_cases'?(row.diagnosis||row.symptoms||'Krankheitsmeldung'):table==='calf_treatments'?row.medicine_name:table==='calf_vaccinations'?row.vaccine_name:row.title;
const healthWhen=(row:HealthRow,table:HealthTable)=>String(row.onset_date||row.started_on||row.administered_on||row.due_on||row.expires_on||'');
function HealthWorkspace({farmId,calves,onTasksChanged,focus,onFocusClear,medicineOnly=false,calfScope}:{medicineOnly?:boolean;calfScope?:string;focus?:{id:string;table:HealthTable}|null;onFocusClear?:()=>void;farmId:string;calves:Calf[];onTasksChanged:()=>void}){
 const [tab,setTab]=useState<HealthTable>(medicineOnly?'farm_medicines':focus?.table||'calf_health_cases');
 const [rows,setRows]=useState<Record<HealthTable,HealthRow[]>>({farm_medicines:[],calf_health_cases:[],calf_treatments:[],calf_vaccinations:[],calf_followups:[]});
 const [editing,setEditing]=useState<HealthRow|null>(null),[formOpen,setFormOpen]=useState(false),[saving,setSaving]=useState(false),[notice,setNotice]=useState(''),[filter,setFilter]=useState('');
 const [values,setValues]=useState<Record<string,string>>({});
 async function load(){if(!db)return;const result=await Promise.all(healthKinds.map(([t])=>db.from(t).select('*').eq('farm_id',farmId)));const next={...rows};result.forEach((r,i)=>{const t=healthKinds[i][0];if(r.error)setNotice('Daten konnten nicht geladen werden ('+t+'): '+r.error.message);else next[t]=(r.data??[]) as HealthRow[]});setRows(next)}
 useEffect(()=>{void load()},[farmId]);
 const medicines=rows.farm_medicines.filter(x=>!x.archived);
 const calfName=(id:unknown)=>calves.find(c=>c.id===id)?.ear_tag||'–';
 function openNew(){setEditing(null);setValues({...(calfScope?{calf_id:calfScope}:{}),onset_date:healthDate(),started_on:healthDate(),ended_on:healthDate(),administered_on:healthDate(),due_on:healthDate(),kind:'medicine',status:tab==='calf_followups'?'open':'open'});setFormOpen(true);setNotice('')}
 function openEdit(row:HealthRow){setEditing(row);setValues(Object.fromEntries(Object.entries(row).filter(([k,v])=>v!==null&&v!==undefined).map(([k,v])=>[k,String(v)])));setFormOpen(true);setNotice('')}
 function change(k:string,v:string){setValues(old=>({...old,[k]:v}))}
 function medicineSelect(id:string){const m=medicines.find(x=>x.id===id);if(!m){change('medicine_id','');return;}const map:Record<string,string>={medicine_id:id,manufacturer:String(m.manufacturer??''),batch_number:String(m.batch_number??''),administration_route:String(m.administration_route??''),dose_unit:String(m.dose_unit??'')};if(tab==='calf_treatments'){map.medicine_name=String(m.name??'');map.active_ingredient=String(m.active_ingredient??'');map.dosage_form=String(m.dosage_form??'');map.dose=String(m.default_dose??'');map.withdrawal_milk_days=String(m.withdrawal_milk_days??'');map.withdrawal_meat_days=String(m.withdrawal_meat_days??'')}else{map.vaccine_name=String(m.name??'');map.dose=String(m.default_dose??'')}setValues(old=>({...old,...map}))}
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;if(!db||saving)return;setSaving(true);setNotice('');try{
 const payload:Record<string,unknown>={farm_id:farmId};for(const [key,,type] of healthFields[tab]){const raw=(values[key]??'').trim();if(!raw){if(['calf_id','name','medicine_name','vaccine_name','title','onset_date','started_on','ended_on','administered_on','due_on'].includes(key))throw new Error('Bitte alle Pflichtfelder ausfüllen.');payload[key]=null;continue;}payload[key]=type==='number'||type==='integer'?Number(raw):raw}
 if(tab==='calf_treatments'&&String(payload.ended_on)<String(payload.started_on))throw new Error('Das Behandlungsende darf nicht vor dem Beginn liegen.');
 if(tab==='calf_followups'&&payload.status==='done')payload.completed_on=editing?.status==='done'?editing.completed_on??null:healthDate();
 if(tab==='calf_followups'&&payload.status!=='done')payload.completed_on=null;
 const result=editing?await db.from(tab).update(payload).eq('id',editing.id).eq('farm_id',farmId):await db.from(tab).insert(payload);
 if(result.error)throw result.error;setFormOpen(false);setNotice('Eintrag gespeichert.');if(tab==='calf_followups'||tab==='calf_vaccinations')onTasksChanged();await load();
 }catch(err){feedback22(form,reason22(err))}finally{setSaving(false)}}
 async function archive(m:HealthRow){if(!db||!await ask18('Medikament archivieren? Frühere Behandlungen bleiben erhalten.'))return;const {error:e}=await db.from('farm_medicines').update({archived:true}).eq('id',m.id).eq('farm_id',farmId);if(e)setNotice(e.message);else await load()}
 async function done(r:HealthRow){if(!db)return;const {error:e}=await db.from('calf_followups').update({status:'done',completed_on:healthDate()}).eq('id',r.id).eq('farm_id',farmId).eq('status','open');if(e)setNotice(e.message);else{onTasksChanged();await load()}}
 const now=healthDate();const due=rows.calf_followups.filter(x=>x.status==='open'&&String(x.due_on)<=now).length+rows.calf_vaccinations.filter(x=>x.next_due_on&&String(x.next_due_on)<=now).length;
 const active=rows.calf_health_cases.filter(x=>x.status==='open'||x.status==='in_treatment').length;
 useEffect(()=>{if(focus){setTab(focus.table);setFilter('');setFormOpen(false)}},[focus?.id,focus?.table]);
 useEffect(()=>{if(focus)document.getElementById('health-entry-'+focus.id)?.scrollIntoView({block:'center'})},[focus,rows,tab]);
 const shown=rows[tab].filter(x=>(!calfScope||x.calf_id===calfScope)&&(!focus||x.id===focus.id)&&(tab!=='farm_medicines'||!x.archived)&&(`${healthLabel(x,tab)} ${calfName(x.calf_id)} ${x.status??''}`).toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>healthWhen(b,tab).localeCompare(healthWhen(a,tab)));
 return <section className="panel health-workspace"><div className="panel-head"><div><h2>Gesundheit und Behandlungen</h2></div><button className="outline" onClick={()=>void load()}><RefreshCw size={16}/> Aktualisieren</button></div>

 <div role="group" onKeyDown={groupKeys24} className="health-tabs" aria-label="Gesundheitsbereiche">{focus&&<button className="outline" onClick={onFocusClear}>Alle Einträge anzeigen</button>}{healthKinds.filter(([t])=>medicineOnly?t==='farm_medicines':t!=='farm_medicines').map(([t,label])=><button key={t} aria-pressed={tab===t} className={tab===t?'primary':'outline'} onClick={()=>{onFocusClear?.();setTab(t);setFilter('');setNotice('')}}>{label}</button>)}</div>
 <div className="health-actions"><input aria-label="Gesundheitsdaten suchen" placeholder="Einträge oder Ohrmarke suchen" value={filter} onChange={e=>setFilter(e.target.value)}/><button className="primary" onClick={openNew}><Plus size={16}/> {tab==='farm_medicines'?'Medikament anlegen':'Eintrag erfassen'}</button></div>
 {notice&&<Feedback text={notice} close={()=>setNotice('')}/>}
 <div className="health-list">{shown.map(r=><div className="health-row" id={"health-entry-"+r.id} key={r.id}><div><strong>{healthLabel(r,tab)}</strong><small>{tab!=='farm_medicines'?'Ohrmarke '+calfName(r.calf_id)+' · ':''}{date19(healthWhen(r,tab))}{r.status?' · '+r.status:''}</small>{tab==='calf_treatments'&&<small>Wartezeit bis: Milch {date19(r.milk_withdrawal_until||'nicht angegeben')} · Fleisch {date19(r.meat_withdrawal_until||'nicht angegeben')}</small>}{tab==='calf_vaccinations'&&r.next_due_on&&<small>Nächste Impfung: {date19(r.next_due_on)}</small>}{tab==='farm_medicines'&&<small>{r.kind==='vaccine'?'Impfstoff':'Medikament'} · {String(r.active_ingredient||'Kein Wirkstoff angegeben')}</small>}</div><div className="health-row-buttons"><button className="outline" onClick={()=>openEdit(r)}>Bearbeiten</button>{tab==='calf_followups'&&r.status==='open'&&<button className="outline" onClick={()=>void done(r)}>Erledigt</button>}{tab==='farm_medicines'&&<button className="outline" onClick={()=>void archive(r)}>Archivieren</button>}</div></div>)}{!shown.length&&<Empty text="Noch keine Einträge vorhanden."/>}</div>
 {formOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)void leave18(()=>setFormOpen(false),'.health-modal')}}><form className="modal health-modal" onSubmit={once19(save)}><Save22/><div className="modal-head"><h2>{editing?'Eintrag bearbeiten':tab==='calf_treatments'?'Behandlung erfassen':tab==='calf_health_cases'?'Erkrankung erfassen':'Neuen Eintrag erfassen'}</h2><button type="button" onClick={()=>void leave18(()=>setFormOpen(false),'.health-modal')} aria-label="Schließen"><X/></button></div><div className="form-grid">{healthFields[tab].map(([key,label,type])=><label className={"health-field health-field-"+type} key={key}>{label}{type==='calf'?<select required disabled={!!calfScope||(tab==='calf_followups'&&editing?.status==='done')} value={values[key]||''} onChange={e=>change(key,e.target.value)}><option value="">Kalb auswählen</option>{calves.map(c=><option key={c.id} value={c.id}>{c.ear_tag}{c.name?' · '+c.name:''}</option>)}</select>:type==='medicine'||type==='vaccine'?<select value={values[key]||''} onChange={e=>medicineSelect(e.target.value)}><option value="">{type==='vaccine'?'Impfstoff':'Medikament'} auswählen</option>{medicines.filter(m=>type!=='vaccine'||m.kind==='vaccine').map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>:type==='case'?<select value={values[key]||''} onChange={e=>change(key,e.target.value)}><option value="">Keine Zuordnung</option>{rows.calf_health_cases.filter(x=>!values.calf_id||x.calf_id===values.calf_id).map(x=><option key={x.id} value={x.id}>{x.diagnosis||x.symptoms||date19(x.onset_date)}</option>)}</select>:type==='kind'?<select value={values[key]||'medicine'} onChange={e=>change(key,e.target.value)}><option value="medicine">Medikament</option><option value="vaccine">Impfstoff</option></select>:type==='case_status'?<select value={values[key]||'open'} onChange={e=>change(key,e.target.value)}><option value="open">Offen</option><option value="in_treatment">In Behandlung</option><option value="recovered">Genesen</option><option value="closed">Abgeschlossen</option></select>:type==='follow_status'?<select disabled={editing?.status==='done'} value={values[key]||'open'} onChange={e=>change(key,e.target.value)}><option value="open">Offen</option><option value="done">Erledigt</option><option value="cancelled">Abgesagt</option></select>:type==='textarea'?<textarea rows={3} value={values[key]||''} onChange={e=>change(key,e.target.value)}/>:<input type={type==='date'?'date':type==='number'||type==='integer'?'number':'text'} min={type==='number'?'0.001':type==='integer'?'0':undefined} step={type==='number'?'0.001':type==='integer'?'1':undefined} required={label.endsWith('*')} value={values[key]||''} onChange={e=>change(key,e.target.value)}/>}</label>)}</div><p className="subtle">Wartezeiten ausschließlich nach tierärztlicher bzw. verbindlicher Arzneimittelvorgabe eintragen. Die Enddaten werden ab dem letzten Anwendungstag berechnet.</p><button className="primary" type="submit" disabled={saving}>{saving?'Speichert …':'Speichern'}</button>{notice&&<Feedback text={notice} close={()=>setNotice('')}/>}</form></div>}</section>
}
function HealthHistory({calfId,farmId}:{calfId:string;farmId:string}){
 const [items,setItems]=useState<Array<{date:string;title:string;description:string}>>([]);
 useEffect(()=>{if(!db)return;let cancelled=false;void Promise.all((['calf_health_cases','calf_treatments','calf_vaccinations','calf_followups'] as HealthTable[]).map(t=>db!.from(t).select('*').eq('farm_id',farmId).eq('calf_id',calfId))).then(results=>{if(cancelled)return;const all:Array<{date:string;title:string;description:string}>=[];results.forEach((r,i)=>{const t=(['calf_health_cases','calf_treatments','calf_vaccinations','calf_followups'] as HealthTable[])[i];for(const x of (r.data||[]) as HealthRow[]){all.push({date:healthWhen(x,t),title:String(healthKinds.find(k=>k[0]===t)?.[1]||''),description:String(healthLabel(x,t)||'')+(x.status?' · '+x.status:'')})}});setItems(all.sort((a,b)=>b.date.localeCompare(a.date)))});return()=>{cancelled=true}},[calfId,farmId]);
 return <div className="health-profile-history"><h3>Erweiterte Gesundheitsakte ({items.length})</h3>{items.map((x,i)=><div className="calf-history-row" key={i}><b>{date19(x.date)} · {x.title}</b><p>{x.description}</p></div>)}{!items.length&&<p className="subtle">Noch keine erweiterten Gesundheitsdaten vorhanden.</p>}</div>
}

function calfAge(iso:string){
 const date=new Date(`${iso}T12:00:00`);if(Number.isNaN(date.getTime()))return '–';
 const today=new Date();const days=Math.floor((new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime()-new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime())/86400000);
 if(days<0)return 'Noch nicht geboren';if(days<14)return `${days} Tage`;
 if(days<70)return `${Math.floor(days/7)} Wochen`;
 const months=(today.getFullYear()-date.getFullYear())*12+today.getMonth()-date.getMonth()-(today.getDate()<date.getDate()?1:0);
 return months<24?`${Math.max(0,months)} Monate`:`${Math.floor(months/12)} J. ${months%12} Mon.`;
}
function CalfDetails({onWeaningRefresh,boxes,calf,events,tasks,onHealthChange,onClose,onSave,onArchive,onMove,archiveBusy}:{onWeaningRefresh:()=>void;onMove:()=>void;tasks:FarmTasks;boxes:{id:string;name:string;kind:string}[];calf:Calf;events:RecordRow[];onHealthChange:(status:'green'|'yellow'|'red')=>Promise<void>;onClose:()=>void;onSave:(changes:Record<string,string|null>)=>Promise<string|null>;onArchive:()=>void;archiveBusy:boolean}){
 const [healthBusy,setHealthBusy]=useState(false),[healthNotice,setHealthNotice]=useState('');
 async function changeHealth(next:'green'|'yellow'|'red'){if(healthBusy)return;setHealthBusy(true);setHealthNotice('');try{await onHealthChange(next)}catch(e){setHealthNotice(e instanceof Error?e.message:String(e))}finally{setHealthBusy(false)}}
 const [filter,setFilter]=useState('all');
 const [healthRevision,setHealthRevision]=useState(0);
 const panel24=useRef<HTMLElement>(null)
 React.useLayoutEffect(()=>{
  panel24.current?.querySelector<HTMLButtonElement>('.modal-head button')?.focus({preventScroll:true})
 },[])
 const [profileTab,setProfileTab]=useState<'Übersicht'|'Historie'|'Gesundheit'|'Fütterung'|'Aufgaben'>('Übersicht');
 const [taskHistory, setTaskHistory] = useState<FarmTask[] | null>(null);
 const [taskHistoryError, setTaskHistoryError] = useState(false);
 useEffect(() => {
  if (!db || profileTab !== 'Historie' || !tasks.online) return;
  let active = true;
  void db.rpc('list_calf_task_history_322', {p_farm_id:calf.farm_id,p_calf_id:calf.id}).then(({data,error}) => {
   if (!active) return;
   if (error || !Array.isArray(data)) setTaskHistoryError(true);
   else { setTaskHistory(data);setTaskHistoryError(false); }
  });
  return () => { active = false; };
 }, [calf.farm_id, calf.id, profileTab, tasks.online, tasks.revision]);
 const [boxMoves,setBoxMoves]=useState<Array<{id:string;moved_at:string;from_box_id:string|null;to_box_id:string|null}>>([]);
 const [movesNotice,setMovesNotice]=useState('');
 useEffect(()=>{
  if(profileTab!=='Historie')return;
  setBoxMoves([]);
  if(!db||!tasks.online){setMovesNotice('Standortwechsel sind nur online verfügbar.');return}
  let active=true;
  setMovesNotice('Standortwechsel werden geladen …');
  void db.from('calf_box_moves').select('id,moved_at,from_box_id,to_box_id').eq('farm_id',calf.farm_id).eq('calf_id',calf.id).order('moved_at',{ascending:false}).then(({data,error})=>{
   if(!active)return;
   setMovesNotice(error?'Standortwechsel konnten nicht geladen werden.':'');
   if(!error)setBoxMoves(data||[]);
  });
  return()=>{active=false};
 },[calf.id,calf.farm_id,profileTab,tasks.online]);
 const [draft,setDraft]=useState({birth_weight_kg:String(calf.birth_weight_kg??''),name:calf.name??'',birth_date:calf.birth_date,sex:calf.sex,breed:calf.breed??'Fleckvieh',mother_reference:calf.mother_reference??'',status:calf.status,notes:calf.notes??'',box_id:calf.box_id??'',milk_curve_id:calf.milk_curve_id??''});
 const [saving,setSaving]=useState(false);
 const [saveNotice,setSaveNotice]=useState('');
 const changed=draft.birth_weight_kg!==String(calf.birth_weight_kg??'')||draft.name!==(calf.name??'')||draft.birth_date!==calf.birth_date||draft.sex!==calf.sex||draft.breed!==(calf.breed??'Fleckvieh')||draft.mother_reference!==(calf.mother_reference??'')||draft.status!==calf.status||draft.notes!==(calf.notes??'');
 const updateDraft=(field:keyof typeof draft,value:string)=>{setDraft(current=>({...current,[field]:value}));setSaveNotice('')};
 const saveInline=async()=>{if(!changed||saving)return;if(draft.birth_weight_kg!==''&&(!Number.isFinite(Number(draft.birth_weight_kg))||Number(draft.birth_weight_kg)<=0||Number(draft.birth_weight_kg)>2000)){setSaveNotice('Bitte gültiges Geburtsgewicht eingeben.');return;}const invalid=birthIssue(draft.birth_date,dateInFarmTime());if(invalid){setSaveNotice(invalid);return;}setSaving(true);try{const failure=await onSave({birth_weight_kg:draft.birth_weight_kg||null,name:draft.name.trim()||null,birth_date:draft.birth_date,sex:draft.sex,breed:draft.breed||null,mother_reference:draft.mother_reference.trim()||null,status:draft.status,notes:draft.notes.trim()||null});setSaveNotice(failure?`Speichern fehlgeschlagen: ${failure}`:'Änderungen gespeichert.')}catch(e){setSaveNotice(`Speichern fehlgeschlagen: ${e instanceof Error?e.message:String(e)}`)}finally{setSaving(false)}};

 const ordered=[...events].sort((a,b)=>b.event_date.localeCompare(a.event_date));
 const latest=(kind:string)=>ordered.find(e=>e.kind===kind);
 const historicalTasks: RecordRow[] = (taskHistory ?? []).map(task => ({
  id: `task-${task.source}-${task.event_id ?? task.assignment_id}-${task.due_date}-${task.occurrence ?? 1}`,
  calf_id: calf.id,
  event_date: task.completed_on ?? (task.completed_at ? dateInFarmTime(new Date(task.completed_at)) : ordered.find(e=>e.id===task.event_id)?.event_date ?? task.due_date),
  kind: 'task',
  details: [task.name, task.notes].filter(Boolean).join(' · '),
  weight_kg: null,
  completed_at: task.completed_at,
  completed_by_name: task.completed_by_name,
 }));
 const timeline: RecordRow[] = [
  ...ordered.filter(e => e.kind!=='weight'&&(!taskHistory || e.kind !== 'task' || e.task_status !== 'done')),
  ...historicalTasks,
  {id:'birth-'+calf.id,calf_id:calf.id,event_date:calf.birth_date,kind:'birth',details:'Geburt des Kalbs',weight_kg:null},
  ...(calf.archived_at?[{id:'archive-'+calf.id,calf_id:calf.id,event_date:calf.archived_at.slice(0,10),kind:'archive',details:calf.archive_reason||'Tränkephase abgeschlossen',weight_kg:null}]:[]),
 ];
 const filtered = timeline.filter(e=>filter==='all'||e.kind===filter)
  .sort((a,b)=>b.event_date.localeCompare(a.event_date)||(b.completed_at??'').localeCompare(a.completed_at??''));
 const weights=ordered.filter(e=>e.kind==='weight'&&e.weight_kg!=null).reverse();
 async function close24(){
  if(saving||healthBusy)return
  if(changed&&!await ask18('Deine Änderungen im Kälberprofil sind noch nicht gespeichert.','Verwerfen','Eingaben verwerfen?','Weiter bearbeiten'))return
  onClose()
 }
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)void close24()}}><section ref={panel24} data-unsaved26={changed||saving||healthBusy?true:undefined} onKeyDown={e=>profileKeys24(e,()=>void close24())} className="modal calf-detail-modal"  role="dialog" aria-modal="true" aria-label={`Kalb ${calf.ear_tag}`}>
 <div className="modal-head"><div><div className="eyebrow">KÄLBERPROFIL · OHRMARKE {calf.ear_tag}</div><h2>{calf.name||calf.ear_tag}</h2></div><div style={{display:"flex",alignItems:"center",gap:8}}><button type="button" disabled={saving||healthBusy} onClick={()=>void close24()} aria-label="Schließen"><X/></button></div></div>
 <WeaningBadge calf={calf}/><div className="calf-profile-top"><BreedPortrait breed={calf.breed}/><span>Rasse: {calf.breed||'–'}</span><span>Geburt: {date19(calf.birth_date)}</span><span>Alter: {calfAge(calf.birth_date)}</span><span>Geschlecht: {calf.sex==='female'?'Weiblich':'Männlich'}</span><span>Mutter: {calf.mother_reference||'–'}</span><span>Gesundheit: {calf.health_status==='red'?'Krank':calf.health_status==='yellow'?'Auffällig':'Gesund'}</span><span>Standort: {boxes.find(b=>b.id===calf.box_id)?.name||'Ohne Box'}</span></div>
 <div className="calf-health-actions"><strong>Gesundheitsampel (manuell)</strong><div>{(['green','yellow','red'] as const).map(v=><button key={v} type="button" className={"health-choice "+v+( (calf.health_status||'green')===v?' selected':'')} aria-pressed={(calf.health_status||'green')===v} disabled={healthBusy||calf.status!=='active'||(calf.health_status||'green')===v} onClick={()=>void changeHealth(v)}>{v==='green'?'🟢 Grün':v==='yellow'?'🟡 Gelb':'🔴 Rot'}</button>)}</div><small>Rot: Behandlung erforderlich. Gelb: Beobachtung. Die Tränkekurve bleibt unverändert.</small>{healthNotice&&<p role="status">{explain19(healthNotice)}</p>}</div>
 <div className="calf-inline-actions"><CalfTaskButton tasks={tasks} calf={calf}/></div>
 <nav onKeyDown={groupKeys24} className="calf-profile-tabs" aria-label="Kälberprofil">{(['Übersicht','Historie','Gesundheit','Fütterung','Aufgaben'] as const).map(t=><button key={t} type="button" aria-pressed={profileTab===t} className={profileTab===t?'active':''} onClick={()=>setProfileTab(t)}>{t}</button>)}</nav>
 {profileTab==='Aufgaben'&&<CalfTaskAssignments tasks={tasks} calf={calf} boxes={boxes}/>}
 {profileTab==='Übersicht'&&<><div className="calf-detail-grid calf-inline-grid">
 <div><small>Ohrmarke · gesperrt</small><strong>{calf.ear_tag}</strong></div>
 <div><small>Alter · automatisch</small><strong>{calfAge(draft.birth_date)}</strong></div>
 <label><small>Name</small><input aria-label="Name" value={draft.name} onChange={e=>updateDraft('name',e.target.value)}/></label>
 <label><small>Geburtsdatum</small><input aria-label="Geburtsdatum" type="date" required value={draft.birth_date} onChange={e=>updateDraft('birth_date',e.target.value)}/></label>
 <label><small>Geburtsgewicht (kg, optional)</small><input aria-label="Geburtsgewicht" type="number" min="0.1" max="2000" step="0.1" value={draft.birth_weight_kg} onChange={e=>updateDraft('birth_weight_kg',e.target.value)}/></label><label><small>Geschlecht</small><select aria-label="Geschlecht" value={draft.sex} onChange={e=>updateDraft('sex',e.target.value)}><option value="female">Weiblich</option><option value="male">Männlich</option></select></label>
 <label><small>Rasse</small><select aria-label="Rasse" value={draft.breed} onChange={e=>updateDraft('breed',e.target.value)}>{['Fleckvieh','Schwarzbunt','Braunvieh','Jersey'].map(b=><option key={b} value={b}>{b}</option>)}</select></label>
 <label><small>Mutter</small><input aria-label="Mutter" maxLength={120} value={draft.mother_reference} onChange={e=>updateDraft('mother_reference',e.target.value)}/></label>
 <label><small>Status</small><select aria-label="Status" value={draft.status} onChange={e=>updateDraft('status',e.target.value)}><option value="active">Aktiv</option><option value="left">Abgegangen</option>{draft.status==='archived'&&<option value="archived">Archiviert</option>}</select></label>
 <label className="calf-inline-notes"><small>Notizen</small><textarea aria-label="Notizen" rows={2} value={draft.notes} onChange={e=>updateDraft('notes',e.target.value)}/></label>
 </div><div className="calf-inline-actions"><button type="button" className="primary" onClick={()=>void saveInline()} disabled={!changed||saving}>{saving?'Speichert …':'Änderungen speichern'}</button>{saveNotice&&<span role="status">{explain19(saveNotice)}</span>}</div>
 <h3>Aktueller Überblick</h3><div className="calf-summary-grid"><div><small>Letzte Gesundheitsmeldung</small><strong>{date19(latest('health')?.event_date||'–')}</strong><span>{latest('health')?.details||'Keine Meldung'}</span></div><div><small>Letzte Fütterung</small><strong>{latest('feeding')?.milk_liters!=null?`${latest('feeding')!.milk_liters} l`:latest('feeding')?.event_date||'–'}</strong><span>{latest('feeding')?.details||latest('feeding')?.event_date||'Kein Eintrag'}</span></div></div>


 </>}{profileTab==='Gesundheit'&&<><HealthWorkspace key={calf.id} farmId={calf.farm_id} calves={[calf]} calfScope={calf.id} onTasksChanged={()=>{setHealthRevision(v=>v+1);void tasks.refresh();window.dispatchEvent(new Event('calfmanager:refresh'))}}/><HealthHistory key={calf.id+':'+healthRevision} calfId={calf.id} farmId={calf.farm_id}/></>}
 {profileTab==='Historie'&&<><h3>Standortwechsel</h3>{movesNotice&&<p role="status">{movesNotice}</p>}{boxMoves.map(m=><p key={m.id} className="calf-history-row">{new Date(m.moved_at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})} · {boxes.find(b=>b.id===m.from_box_id)?.name||'Ohne Box'} → {boxes.find(b=>b.id===m.to_box_id)?.name||'Ohne Box'}</p>)}<div className="calf-history-head"><h3>Tierhistorie ({filtered.length})</h3><select aria-label="Tierhistorie filtern" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Alle Ereignisse</option><option value="health">Gesundheit</option><option value="feeding">Fütterung</option><option value="task">Aufgaben</option><option value="birth">Geburt</option><option value="archive">Archiv</option></select></div>
 {taskHistoryError&&tasks.online&&(filter==='all'||filter==='task')&&<p role="status" className="subtle">Durchführungsdetails konnten nicht geladen werden.</p>}
 {filtered.length?filtered.map(e=><div className="calf-history-row" key={e.id}><div><b>{date19(e.event_date)} · {kindName(e.kind)}</b><p>{e.details||'Keine Beschreibung'}{e.weight_kg!=null?` · ${e.weight_kg} kg`:''}{e.milk_liters!=null?` · ${e.milk_liters} l`:''}</p>{(e.completed_at||e.completed_by_name)&&<small>{[e.completed_at&&new Date(e.completed_at).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}),e.completed_by_name].filter(Boolean).join(' · ')}</small>}</div></div>):<Empty text="Keine Einträge für diesen Filter vorhanden."/>}
 </>} {profileTab==='Fütterung'&&<><WeaningControls calves={[calf]} farmId={calf.farm_id} onRefresh={onWeaningRefresh}/><p className="subtle">Tränkekurve und Mengen werden in der Fütterungsübersicht verwaltet. Bisherige Fütterungseinträge sind unter Historie verfügbar.</p></>}
 {calf.status==='active'&&<button type="button" className="outline" onClick={onMove}>Kalb umstallen</button>}{calf.status!=='left'&&<div style={{marginTop:24,paddingTop:18,borderTop:'1px solid #d8e1da'}}><button type="button" className="outline" style={{width:'100%',minHeight:46}} disabled={archiveBusy} onClick={onArchive}>{archiveBusy?'Bitte warten …':calf.status==='archived'?'↩ Kalb wieder aktivieren':'📁 Kalb archivieren'}</button></div>}
 </section></div>;
}
function Stat({icon,label,value,suffix=''}:{icon:string;label:string;value:number|string;suffix?:string}){return <div className="stat"><span className="stat-icon">{icon}</span><small>{label}</small><strong>{value}{suffix&&<span className="stat-suffix">{suffix}</span>}</strong></div>}
function Empty({text}:{text:string}){return <div className="empty">🐄<p>{text}</p></div>}
function kindName(kind:string){return ({health:'Gesundheit',weight:'Gewicht',feeding:'Fütterung',task:'Aufgabe',birth:'Geburt',archive:'Archiv'} as Record<string,string>)[kind]??kind}
function Move382({farmId,calves,boxes,online,onRefresh,onCalf,initial,focus,mode}:{
 farmId:string;calves:Calf[];boxes:{id:string;name:string;kind:string}[];online:boolean;
 onRefresh:()=>Promise<unknown>;onCalf:(c:Calf)=>void;initial?:string|null;focus?:string|null;mode:'single'|'boxes'|'group'
}){
 const active=calves.filter(c=>c.farm_id===farmId&&c.status==='active')
 const groups=[...boxes,{id:'',name:'Ohne Box',kind:'group'}].map(b=>({...b,rows:active.filter(c=>(c.box_id||'')===b.id)}))
 const source=(c:Calf)=>c.box_id||''
 const [picked,pick]=useState<string[]>(initial?[initial]:[])
 const [expanded,expand]=useState<string[]>(()=>groups.filter(g=>(g.id||'none')===focus||g.rows.some(c=>c.id===initial)||!g.id).map(g=>g.id))
 const [plan,prepare]=useState<Calf[]>([]),[target,setTarget]=useState<string|null>(null)
 const [notice,tell]=useState(''),[busy,lock]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),saving=useRef(false)
 const chosen=active.filter(c=>picked.includes(c.id))
 const dest=groups.find(g=>g.id===target)
 const sources=groups.filter(g=>plan.some(c=>source(c)===g.id))
 const unavailable=(b:typeof groups[number])=>sources.some(g=>g.id===b.id)?'Ausgangsbox':b.kind==='single'?(b.rows.length?'Belegt':plan.length>1?'Nur ein Kalb':''):''
 const stale=plan.some(c=>!active.some(x=>x.id===c.id&&source(x)===source(c)))
 function check(rows:Calf[],label:string){
  const ids=rows.map(c=>c.id),n=ids.filter(id=>picked.includes(id)).length
  return <label className="check382"><input type="checkbox" aria-label={label} checked={n===ids.length}
   ref={e=>{if(e)e.indeterminate=n>0&&n<ids.length}} onChange={e=>{tell('');pick(e.target.checked?[...new Set([...picked,...ids])]:picked.filter(id=>!ids.includes(id)))}}/></label>
 }
 function start(rows:Calf[]){
  if(!rows.length||busy)return
  tell('');prepare(rows);setTarget(null);dialog.current?.showModal()
 }
 function arrow(rows:Calf[],label:string){
  const marked=rows.some(c=>picked.includes(c.id))
  return <button type="button" className="arrow382" aria-label={marked?'Auswahl umstallen über '+label:'Umstallen '+label}
   disabled={!online||busy} onClick={()=>start(marked?chosen:rows)}><Chevrons382 size={21}/></button>
 }
 async function save(){
  if(!db||saving.current||!online||!navigator.onLine||!dest||unavailable(dest)||stale||!plan.length)return
  saving.current=true;lock(true)
  try{
   const moves=sources.map(g=>({source_box_id:g.id||null,target_box_id:dest.id||null,calf_ids:plan.filter(c=>source(c)===g.id).map(c=>c.id)}))
   if(moves.reduce((a,m)=>a+m.calf_ids.length,0)!==plan.length)throw Error()
   const {data,error}=moves.length===1?
    await db.rpc('move_farm_calves_320',{p_farm_id:farmId,p_calf_ids:moves[0].calf_ids,p_target_box_id:dest.id||null,p_expected_source_box_id:moves[0].source_box_id}):
    await db.rpc('move_farm_boxes_320',{p_farm_id:farmId,p_moves:moves})
   if(error||Number(data)!==plan.length)throw Error()
   pick(ids=>ids.filter(id=>!plan.some(c=>c.id===id)))
   expand(ids=>[...new Set([...ids,dest.id])])
   tell('Boxenzuordnung gespeichert. '+plan.length+' '+(plan.length===1?'Kalb':'Kälber')+' → '+dest.name)
  }catch{tell('Wechsel nicht bestätigt. Bitte Belegung prüfen, bevor du es erneut versuchst.')}
  finally{
   dialog.current?.close();prepare([])
   try{await onRefresh()}catch{tell('Stand konnte nicht geladen werden. Bitte aktualisieren.')}
   saving.current=false;lock(false)
  }
 }
 let count=0
 function row(c:Calf,label:string,index:number){
  const health=c.health_status==='red'?'Rot':c.health_status==='yellow'?'Gelb':'Grün'
  return <div key={c.id} className={'row381 calf382'+(index%2?' mint381':'')+(picked.includes(c.id)?' selected382':'')}>
   {check([c],'Kalb auswählen '+c.ear_tag)}
   <strong className="place381">{label}</strong>
   <button type="button" className="animal381" aria-label={c.ear_tag} onClick={()=>onCalf(c)}>
    <span>{c.ear_tag}</span><WeaningBadge calf={c}/><small>Mutter {c.mother_reference||'–'}</small>
   </button>
   <span role="img" aria-label={'Gesundheit '+health} title={'Gesundheit '+health}>{health==='Rot'?'🔴':health==='Gelb'?'🟡':'🟢'}</span>
   {arrow([c],c.ear_tag)}
  </div>
 }
 return <section className="panel move382" aria-label="Umstallen">
 <h2>Kälber umstallen</h2>
 {!online&&<p role="status">Umstallen ist nur online möglich.</p>}
 {notice&&<p className="notice" role="status">{notice}</p>}
 <div className="feed381">
 {chosen.length>0&&<div className="bar382"><button type="button" aria-label="Auswahl aufheben" onClick={()=>pick([])}>×</button>
 <strong>{chosen.length} gewählt</strong><button type="button" disabled={!online||busy} onClick={()=>start(chosen)}>Umstallen →</button></div>}
 {groups.map(g=>{
  if(!g.rows.length&&!g.id)return null
  const id='stall-box-'+(g.id||'none'),open=expanded.includes(g.id)
  if(g.kind==='single'&&g.rows.length===1)return <div id={id} className="single381" key={id}>{row(g.rows[0],g.name,count++)}</div>
  if(!g.rows.length)return <div id={id} className={'empty382 '+(g.kind==='single'?'single381':'box381')} key={id}><strong>{g.name}</strong> · Leer</div>
  return <div className="box381" id={id} key={id}>
   <div className="head382">
    {check(g.rows,'Alle auswählen '+g.name)}
    <button className="toggle381" type="button" aria-expanded={open} onClick={()=>expand(a=>open?a.filter(x=>x!==g.id):[...a,g.id])}>
     <Warehouse size={20}/><strong>{g.name}</strong><span>{g.rows.length} {g.rows.length===1?'Kalb':'Kälber'}</span><Arrow381 size={20}/>
    </button>{arrow(g.rows,g.name)}
   </div>
   {open&&g.rows.map((c,i)=>row(c,'Kalb '+(i+1),i))}
  </div>
 })}
 {!active.length&&<p>Keine aktiven Kälber.</p>}
 </div>
 {mode==='boxes'?<details><summary>Abtränken nach Box</summary>{groups.filter(g=>g.rows.length).map(g=><div key={g.id}><h3>{g.name}</h3><WeaningControls farmId={farmId} calves={g.rows} onRefresh={()=>void onRefresh()}/></div>)}</details>:
 <details><summary>{mode==='single'?'Abgang und weitere Optionen':'Mehrere Zielboxen zuweisen'}</summary><BatchMoves320 farmId={farmId} calves={active} boxes={boxes} mode={mode} initialCalf={initial} onRefresh={()=>void onRefresh()}/></details>}
 <dialog className="dest382" ref={dialog} aria-label="Zielbox wählen" onCancel={e=>{if(busy)e.preventDefault()}}>
 <h2>Zielbox wählen</h2>
 {sources.map(g=><p key={g.id}><strong>{g.name}</strong> · {plan.filter(c=>source(c)===g.id).map(c=>c.ear_tag).join(', ')}</p>)}
 <label>Wohin sollen die Tiere?<select aria-label="Zielbox" value={target??'choose'} onChange={e=>setTarget(e.target.value)} disabled={busy}>
 <option disabled value="choose">Bitte wählen</option>
 {groups.map(g=><option key={g.id} value={g.id} disabled={!!unavailable(g)}>{g.name} · {unavailable(g)||g.rows.length+' → '+(g.rows.length+plan.length)}</option>)}
 </select></label>
 {dest&&<p><strong>{dest.name}</strong> · Belegung {dest.rows.length} → {dest.rows.length+plan.length}</p>}
 {stale&&<p role="alert">Die Belegung hat sich geändert. Bitte neu auswählen.</p>}
 <footer><button type="button" className="outline" disabled={busy} onClick={()=>dialog.current?.close()}>Abbrechen</button>
 <button type="button" className="primary" disabled={!online||busy||stale||!dest||!!unavailable(dest)} onClick={()=>void save()}>{busy?'Speichern …':plan.length+(plan.length===1?' Kalb':' Kälber')+' umstallen'}</button></footer>
 </dialog>
 </section>
}

function BatchMoves320({farmId,calves,boxes,onRefresh,mode,initialCalf}:{initialCalf?:string|null;mode:'single'|'group';farmId:string;calves:Calf[];boxes:{id:string;name:string;kind:string}[];onRefresh:()=>void}){
 const [departureReason,setDepartureReason]=useState('Verkauf');
 const [targets,setTargets]=useState<Record<string,string>>({}),[selected,setSelected]=useState<string[]>(initialCalf?[initialCalf]:[]),[target,setTarget]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const active=calves.filter(c=>c.status==='active');
 const groups=[{id:'',name:'Ohne Box'},...boxes];
 const sourceOptions=groups.filter(g=>active.some(c=>(c.box_id||'')===g.id));
 const [source,setSource]=useState(initialCalf?(active.find(c=>c.id===initialCalf)?.box_id||''):(sourceOptions[0]?.id??''));
 const candidates=active.filter(c=>(c.box_id||'')===source);
 const batch=sourceOptions.filter(g=>targets[g.id]!==undefined&&targets[g.id]!==g.id).map(g=>({source:g.id,target:targets[g.id]||null}));
 async function submitMoves(moves:Array<{source:string;target:string|null;ids?:string[]}>){if(!db||busy||!navigator.onLine)return;const summary=moves.map(m=>`${m.ids?.length??active.filter(c=>(c.box_id||'')===m.source).length} Kalb/Kälber: ${groups.find(g=>g.id===m.source)?.name||'Ohne Box'} → ${groups.find(g=>g.id===(m.target||''))?.name||'Ohne Box'}`).join('\n');if(!await ask18(`Umstallungen gemeinsam durchführen?\n${summary}\nVorhandene Kälber bleiben in den Zielboxen.`))return;setBusy(true);setNotice('');const {data,error}=await db.rpc('move_farm_boxes_320',{p_farm_id:farmId,p_moves:moves.map(m=>({source_box_id:m.source||null,target_box_id:m.target,calf_ids:m.ids||null}))});setBusy(false);if(error)setNotice(error.message);else{setNotice(`${data} ${Number(data)===1?"Kalb":"Kälber"} umgestallt.`);setSelected([]);setTargets({});onRefresh()}}
 async function depart(){if(!db||busy||!selected.length)return;if(!await ask18(`${selected.length} ausgewählte Kälber als ${departureReason} dokumentieren? Die Historie bleibt erhalten.`))return;setBusy(true);const {data,error}=await db.rpc('depart_calves_320',{p_farm_id:farmId,p_calf_ids:selected,p_reason:departureReason});setBusy(false);if(error)setNotice(error.message);else{setNotice(`${data} Abgänge gespeichert.`);setSelected([]);onRefresh()}}
 return <section className="panel movement-panel"><h2>{mode==='group'?'Mehrere Boxen gemeinsam verschieben':'Einzelne Kälber umstallen'}</h2>{mode==='group'&&<><p className="subtle">Ganze Gruppen verschieben. Für einzelne Tiere bitte den Bereich Einzelne Kälber umstallen wählen.</p><div className="move-grid">{sourceOptions.map(g=><label key={g.id}>{g.name} ({active.filter(c=>(c.box_id||'')===g.id).length})<select aria-label={'Ziel für '+g.name} value={targets[g.id]??g.id} onChange={e=>setTargets(t=>({...t,[g.id]:e.target.value}))}>{groups.map(b=><option value={b.id} key={b.id}>{b.name}</option>)}</select></label>)}</div><button className="primary" type="button" disabled={busy||!navigator.onLine||!batch.length} onClick={()=>void submitMoves(batch)}>Alle gewählten Gruppen umstallen ({batch.length})</button></>}{mode==='single'&&<><div className="form-grid"><label>Ausgangsbox<select value={source} onChange={e=>{setSource(e.target.value);setSelected([])}}>{sourceOptions.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><label>Zielbox<select value={target} onChange={e=>setTarget(e.target.value)}>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label></div><div className="move-calf-list"><label><input type="checkbox" checked={candidates.length>0&&candidates.every(c=>selected.includes(c.id))} onChange={e=>setSelected(e.target.checked?candidates.map(c=>c.id):[])}/> Alle Kälber aus dieser Box</label>{candidates.map(c=><label key={c.id}><input type="checkbox" checked={selected.includes(c.id)} onChange={e=>setSelected(a=>e.target.checked?[...a,c.id]:a.filter(x=>x!==c.id))}/>{c.ear_tag}</label>)}</div><button className="outline" type="button" disabled={busy||!navigator.onLine||!selected.length||target===source} onClick={()=>void submitMoves([{source,target:target||null,ids:selected}])}>Ausgewählte Kälber umstallen ({selected.length})</button><div className="departure-panel"><h3>Verkauf oder sonstigen Abgang dokumentieren</h3><label>Abgangsgrund<select value={departureReason} onChange={e=>setDepartureReason(e.target.value)}><option>Verkauf</option><option>Sonstiger Abgang</option></select></label><button type="button" className="outline" disabled={busy||!selected.length} onClick={()=>void depart()}>Ausgewählte Kälber als Abgang dokumentieren ({selected.length})</button></div></>}{notice&&<Feedback text={notice} close={()=>setNotice('')}/>}</section>
}
type TreatmentTemplate320={id:string;name:string;days:number;times_per_day:number;is_halocur:boolean;notes:string|null;dose_359:number|null;unit_359:string|null};
function TreatmentFields359({templates,optional=false}:{templates:TreatmentTemplate320[];optional?:boolean}){
 const [id,setId]=useState(''),[days,setDays]=useState(1),[times,setTimes]=useState(1),[dose,setDose]=useState(''),[unit,setUnit]=useState('ml');
 return <div className="treatment-fields359"><label>Behandlungsvorlage<select name="treatment_template" required={!optional} value={id} onChange={e=>{const t=templates.find(x=>x.id===e.target.value);setId(e.target.value);setDays(t?.days??1);setTimes(t?.times_per_day??1);setDose(t?.dose_359==null?'':String(t.dose_359));setUnit(t?.unit_359??'ml')}}><option value="">{optional?'Keine Behandlung planen':'Vorlage auswählen'}</option>{templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>{id&&<><div className="form-grid"><label>Beginn<input name="treatment_start" type="date" required defaultValue={dateInFarmTime()}/></label><label>Dauer (Tage)<input name="treatment_days" type="number" min="1" max="90" required value={days} onChange={e=>setDays(Number(e.target.value))}/></label><label>Anwendungen pro Tag<input name="treatment_times" type="number" min="1" max="6" required value={times} onChange={e=>setTimes(Number(e.target.value))}/></label><label>Menge je Anwendung<input name="treatment_dose" type="number" min="0.0001" max="100000" step="any" required value={dose} onChange={e=>setDose(e.target.value)}/></label><label>Einheit<select name="treatment_unit" value={unit} onChange={e=>setUnit(e.target.value)}>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label></div><label className="treatment-check359"><input type="checkbox" required/> Angaben nach tierärztlicher Vorgabe geprüft</label></>}</div>
}
function BirthTreatment359({farmId}:{farmId:string}){
 const [templates,setTemplates]=useState<TreatmentTemplate320[]>([]),[notice,setNotice]=useState('');
 useEffect(()=>{let live=true;if(db)void db.from('farm_treatment_templates_320').select('*').eq('farm_id',farmId).eq('archived_359',false).order('name').then(r=>{if(live){if(r.error)setNotice(r.error.message);else setTemplates((r.data??[]) as TreatmentTemplate320[])}});return()=>{live=false}},[farmId]);
 return <details className="treatment-birth359"><summary>+ Behandlung vormerken (optional)</summary>{notice&&<p role="alert">{notice}</p>}<TreatmentFields359 templates={templates} optional/></details>
}
async function schedule359(farmId:string,ids:string[],fd:FormData){if(!db)throw new Error('Keine Datenbankverbindung');return db.rpc('schedule_treatment_359',{p_farm_id:farmId,p_calf_ids:ids,p_template_id:String(fd.get('treatment_template')),p_start_date:String(fd.get('treatment_start')),p_days:Number(fd.get('treatment_days')),p_times:Number(fd.get('treatment_times')),p_dose:Number(fd.get('treatment_dose')),p_unit:String(fd.get('treatment_unit'))})}
function TreatmentPlanner320({farmId,calves,owner,onRefresh}:{farmId:string;calves:Calf[];owner:boolean;onRefresh:()=>void}){
 const [templates,setTemplates]=useState<TreatmentTemplate320[]>([]),[enabled,setEnabled]=useState(false),[editing,setEditing]=useState<TreatmentTemplate320|null>(null),[form,setForm]=useState(false),[planning,setPlanning]=useState(false),[ids,setIds]=useState<string[]>([]),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 async function load(){if(!db)return;const [a,b]=await Promise.all([db.from('farm_treatment_templates_320').select('*').eq('farm_id',farmId).eq('archived_359',false).order('name'),db.from('farm_treatment_settings_320').select('suggest_halocur').eq('farm_id',farmId).maybeSingle()]);if(a.error)setNotice(a.error.message);else setTemplates((a.data??[]) as TreatmentTemplate320[]);if(!b.error)setEnabled(Boolean(b.data?.suggest_halocur))}
 useEffect(()=>{void load()},[farmId]);
 async function saveSetting(next:boolean){if(!db||!owner)return;if(next){const r=await db.rpc('ensure_halocur_template_320',{p_farm_id:farmId});if(r.error){setNotice(r.error.message);return}}const r=await db.from('farm_treatment_settings_320').upsert({farm_id:farmId,suggest_halocur:next},{onConflict:'farm_id'});if(r.error)setNotice(r.error.message);else{setEnabled(next);await load()}}
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db||!owner)return;const f=new FormData(e.currentTarget);const values={name:String(f.get('name')).trim(),days:Number(f.get('days')),times_per_day:Number(f.get('times')),dose_359:f.get('dose')?Number(f.get('dose')):null,unit_359:String(f.get('unit')),notes:String(f.get('notes')).trim()||null};if(!values.name)return;const editor=e.currentTarget;setBusy(true);try{const r=editing?await db.from('farm_treatment_templates_320').update(values).eq('farm_id',farmId).eq('id',editing.id):await db.from('farm_treatment_templates_320').insert({...values,farm_id:farmId,is_halocur:false});if(r.error)feedback22(editor,reason22(r.error));else{setForm(false);setEditing(null);await load();setNotice('Vorlage gespeichert.')}}finally{setBusy(false)}}
 async function archive(t:TreatmentTemplate320){if(!db||!owner||!await ask18('Vorlage ausblenden? Bestehende Behandlungen bleiben erhalten.'))return;const r=await db.from('farm_treatment_templates_320').update({archived_359:true}).eq('farm_id',farmId).eq('id',t.id);if(r.error)setNotice(r.error.message);else await load()}
 async function schedule(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!ids.length||busy)return;const editor=e.currentTarget;const f=new FormData(editor);if(!await ask18('Behandlungsaufgaben für '+ids.length+' Kalb/Kälber planen? Keine Gabe wird bestätigt.'))return;setBusy(true);try{const r=await schedule359(farmId,ids,f);if(r.error)feedback22(editor,reason22(r.error));else{setNotice(`${r.data} Anwendungen geplant.`);setPlanning(false);setIds([]);onRefresh()}}catch(err){feedback22(editor,reason22(err))}finally{setBusy(false)}}
 return <section id="treatment-planner-320" className="panel treatment359"><button type="button" className="primary treatment-hero359" onClick={()=>void leave18(()=>setPlanning(v=>!v),'.planning18')}><Plus/> Behandlung planen</button>{planning&&<form data-draft18="" className="planning18" onSubmit={once19(schedule)}><Save22/><h3>Kälber auswählen</h3><div className="move-calf-list">{calves.filter(c=>c.status==='active'&&!c.archived_at).map(c=><label key={c.id}><input type="checkbox" checked={ids.includes(c.id)} onChange={e=>setIds(v=>e.target.checked?[...v,c.id]:v.filter(x=>x!==c.id))}/>{c.ear_tag}</label>)}</div><TreatmentFields359 templates={templates}/><button className="primary" disabled={busy||!ids.length}>Behandlung planen ({ids.length})</button></form>}<div className="panel-head"><h2>Vorlagenbibliothek</h2>{owner&&<button type="button" className="outline" onClick={()=>void leave18(()=>{setEditing(null);setForm(true)},'form.template18')}>+ Neue Vorlage</button>}</div>{templates.map(t=><article className="treatment-card359" key={t.id}><strong>{t.name}</strong><small>{t.days} Tage · {t.times_per_day}× täglich{t.dose_359!=null?' · '+t.dose_359+' '+t.unit_359:''}</small>{owner&&<div className="treatment-actions359"><button type="button" className="outline" onClick={()=>void leave18(()=>{setEditing(t);setForm(true)},'form.template18')}>Bearbeiten</button><button type="button" className="outline" onClick={()=>void archive(t)}>Ausblenden</button></div>}</article>)}{!templates.length&&<p>Keine Vorlagen vorhanden.</p>}{form&&owner&&<form data-draft18="" className="template18" key={editing?.id??'new'} onSubmit={once19(save)}><Save22/><h3>{editing?'Vorlage bearbeiten':'Neue Vorlage'}</h3><label>Name<input name="name" required maxLength={65} defaultValue={editing?.name??''}/></label><div className="form-grid"><label>Tage<input name="days" type="number" min="1" max="90" required defaultValue={editing?.days??1}/></label><label>Anwendungen pro Tag<input name="times" type="number" min="1" max="6" required defaultValue={editing?.times_per_day??1}/></label><label>Menge je Anwendung (optional)<input name="dose" type="number" min="0.0001" max="100000" step="any" defaultValue={editing?.dose_359??''}/></label><label>Einheit<select name="unit" defaultValue={editing?.unit_359??'ml'}>{['ml','mg','g','Stück','I.E.'].map(u=><option key={u}>{u}</option>)}</select></label></div><label>Hinweise<textarea name="notes" defaultValue={editing?.notes??''}/></label><div className="treatment-actions359"><button className="primary" disabled={busy}>Speichern</button><button type="button" className="outline" onClick={()=>void leave18(()=>setForm(false),'.template18')}>Abbrechen</button></div></form>}{owner&&<label className="treatment-check359"><input type="checkbox" checked={enabled} onChange={e=>void saveSetting(e.target.checked)}/> Halocur-Vorlage bereitstellen</label>}<details><summary>ⓘ Hinweise zur Behandlungsplanung</summary><p>Vorlagen sind Organisationshilfen. Beginn, Zulässigkeit, Dosierung, Wartezeiten und Gegenanzeigen tierärztlich bzw. anhand der Fachinformation prüfen. Planung ist keine dokumentierte Gabe.</p></details>{notice&&<Feedback text={notice} close={()=>setNotice('')}/>}</section>
}

createRoot(document.getElementById('root')!).render(<App/>);

// Betriebliche Tränkekurven und Planmengen.
type MilkCurve={weaning_days?:number;id:string;farm_id:string;name:string;breed:string;sex:string;milk_type:'whole'|'mat';grams_per_liter:number;feedings_per_day?:2|3;points:{day:number;liters:number}[]};
const breeds260=['Fleckvieh','Schwarzbunt','Braunvieh','Jersey'];
const sex260=[{id:'female',name:'Weiblich'},{id:'male',name:'Männlich'}];
const defaultPoints260=[{day:0,liters:4},{day:7,liters:6},{day:21,liters:8},{day:49,liters:8},{day:70,liters:4},{day:84,liters:0}];
function litersFor260(points:{day:number;liters:number}[],age:number):number{
 const sorted=[...points].sort((a,b)=>a.day-b.day);
 if(!sorted.length)return 0;
 if(age<=sorted[0].day)return sorted[0].liters;
 for(let i=1;i<sorted.length;i++){if(age<=sorted[i].day){const a=sorted[i-1],b=sorted[i];return Math.max(0,a.liters+(b.liters-a.liters)*(age-a.day)/(b.day-a.day));}}
 return Math.max(0,sorted[sorted.length-1].liters);
}
async function saveFeedingHealthTask(client:NonNullable<typeof db>,target:{farm_id:string;calf_id:string},date:string,next:'yellow'|'red'){
 const marker='[AUTO-GESUNDHEIT]';
 const {data:existing,error:lookupError}=await client.from('calf_events').select('id,priority').eq('farm_id',target.farm_id).eq('calf_id',target.calf_id).eq('kind','task').in('task_status',['open','progress']).like('details',marker+'%').limit(1);
 if(lookupError)return 'Aufgabenprüfung fehlgeschlagen: '+lookupError.message;
 if(existing?.length){
  if(next==='red'&&existing[0].priority!=='urgent'){
   const {error}=await client.from('calf_events').update({priority:'urgent'}).eq('id',existing[0].id).eq('farm_id',target.farm_id).in('task_status',['open','progress']);
   if(error)return 'Aufgabenpriorität konnte nicht erhöht werden: '+error.message;
  }
  return;
 }
 const {error}=await client.from('calf_events').insert({...target,event_date:date,kind:'task',details:marker+' '+(next==='red'?'Dringende Gesundheitskontrolle':'Gesundheitskontrolle')+' – auffällige Tränke',task_status:'open',priority:next==='red'?'urgent':'normal',due_date:date});
 if(error)return 'Kontrollaufgabe konnte nicht angelegt werden: '+error.message;
}
function FeedingPlanner({farmId,owner,calves,boxes,mode='feeding',onHealthChange}:{farmId:string;owner:boolean;calves:Calf[];boxes:{id:string;name:string;kind:string}[];mode?:'feeding'|'settings'|'mat';onHealthChange?:(calf:Calf,next:HealthStatus,round:FeedingRound)=>Promise<void>}){
 const [curves,setCurves]=useState<MilkCurve[]>([]),[breed,setBreed]=useState('Fleckvieh'),[sex,setSex]=useState('female'),[type,setType]=useState<'whole'|'mat'>('whole'),[grams,setGrams]=useState(140),[feedingsPerDay,setFeedingsPerDay]=useState<2|3>(2),[points,setPoints]=useState(defaultPoints260),[saving,setSaving]=useState(false),[notice,setNotice]=useState(''),[loadingCurves,setLoadingCurves]=useState(true);
 const [curveOpen,setCurveOpen]=useState(false);
 const [weaningDays,setWeaningDays]=useState(10);
 const [pointDrafts,setPointDrafts]=useState(defaultPoints260.map(p=>({day:String(p.day),liters:String(p.liters)})));
 const [matWater,setMatWater]=useState(''),[matOpen,setMatOpen]=useState(false),[curveName,setCurveName]=useState(''),[editingCurveId,setEditingCurveId]=useState<string|null>(null);
 useEffect(()=>{let active=true;setCurves([]);setLoadingCurves(true);if(!db){setLoadingCurves(false);return;}void db.from('farm_milk_curves').select('*').eq('farm_id',farmId).then(({data,error})=>{if(!active)return;if(error)setNotice('Tränkekurven konnten nicht geladen werden: '+error.message);else setCurves((data??[]) as MilkCurve[]);setLoadingCurves(false)});return()=>{active=false}},[farmId]);
 const chosen=curves.find(c=>c.id===editingCurveId);
 function editCurve(c:MilkCurve){setWeaningDays(c.weaning_days??10);setCurveOpen(true);setEditingCurveId(c.id);setCurveName(c.name);setBreed(c.breed);setSex(c.sex);setType(c.milk_type);setGrams(c.grams_per_liter);setFeedingsPerDay(c.feedings_per_day===3?3:2);setPoints(c.points);setPointDrafts(c.points.map(p=>({day:String(p.day),liters:String(p.liters)})))}
 function newCurve(){setWeaningDays(10);setCurveOpen(true);setEditingCurveId(null);setCurveName('');setType('whole');setGrams(140);setFeedingsPerDay(2);setPoints(defaultPoints260.map(p=>({...p})));setPointDrafts(defaultPoints260.map(p=>({day:String(p.day),liters:String(p.liters)})))}
 async function saveCurve(){if(!db||!owner)return;if(!Number.isInteger(weaningDays)||weaningDays<2||weaningDays>120){setNotice("Abtränkdauer: 2–120 Tage eingeben.");return;}const parsed=pointDrafts.map(p=>({day:p.day.trim()===''?NaN:Number(p.day),liters:p.liters.trim()===''?NaN:Number(p.liters.replace(',','.'))}));const sorted=[...parsed].sort((a,b)=>a.day-b.day);if(sorted.length<2||sorted.some(p=>!Number.isFinite(p.day)||p.day<0||!Number.isInteger(p.day)||!Number.isFinite(p.liters)||p.liters<0||p.liters>30)||new Set(sorted.map(p=>p.day)).size!==sorted.length||!Number.isFinite(grams)||grams<50||grams>300){setNotice('Bitte mindestens zwei unterschiedliche Altersstufen und gültige Mengen eintragen (MAT 50–300 g/l).');return;}
 if(!curveName.trim()){setNotice('Bitte eine Bezeichnung für die Tränkekurve eingeben.');return;}
 setSaving(true);setNotice('');const payload={farm_id:farmId,name:curveName.trim(),breed,sex,milk_type:type,grams_per_liter:grams,feedings_per_day:feedingsPerDay,weaning_days:weaningDays,points:sorted};const {data,error}=await (editingCurveId?db.from('farm_milk_curves').update(payload).eq('id',editingCurveId).eq('farm_id',farmId):db.from('farm_milk_curves').insert(payload)).select().single();setSaving(false);if(error)setNotice(error.message);else{setCurves(old=>[...old.filter(c=>c.id!==(data as MilkCurve).id),data as MilkCurve]);setEditingCurveId((data as MilkCurve).id);setCurveOpen(false);setNotice('Tränkekurve gespeichert.')}}
 const [online,setOnline]=useState(navigator.onLine);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 const [round,setRound]=useState<FeedingRound>('morning');
 const [expanded,setExpanded]=useState<string[]>([]);
 const [statusBusy,setStatusBusy]=useState<string[]>([]);
 const [roundNotice,setRoundNotice]=useState('');
 async function setRoundStatus(calf:Calf,next:HealthStatus){
  if(!onHealthChange||statusBusy.includes(calf.id))return;
  setStatusBusy(current=>[...current,calf.id]);setRoundNotice('');
  try{
   await onHealthChange(calf,next,round);
  }catch(error){
   setRoundNotice(error instanceof Error?error.message:String(error));
  }finally{
   setStatusBusy(current=>current.filter(id=>id!==calf.id));
  }
 }
 const active=calves.filter(c=>c.farm_id===farmId&&c.status==='active');
 const plans=active.map(c=>{const curve=curves.find(x=>x.id===c.milk_curve_id)??curves.filter(x=>x.breed===c.breed&&x.sex===c.sex).sort((a,b)=>a.id.localeCompare(b.id))[0];const age=Math.max(0,Math.floor((Date.parse(dateInFarmTime())-Date.parse(c.birth_date))/86400000));return {calf:c,curve:c.weaning?.milk_type?{...curve,milk_type:c.weaning.milk_type,grams_per_liter:c.weaning.grams_per_liter??140}:curve,age,liters:c.weaning?weaningLiters(c.weaning,dateInFarmTime()):curve?litersFor260(curve.points,age):null,feedings:(c.weaning?.feedings_per_day??curve?.feedings_per_day)===3?3:2}});
 const plannedPortion=(p:typeof plans[number])=>p.liters===null?0:roundFeedingPortion(p.liters/p.feedings);
 const whole=plans.filter(p=>p.curve?.milk_type==='whole').reduce((a,p)=>a+(p.liters===null?0:plannedPortion(p)*p.feedings),0);
 const mat=plans.filter(p=>p.curve?.milk_type==='mat').reduce((a,p)=>a+(p.liters===null?0:plannedPortion(p)*p.feedings),0);
 const powder=plans.filter(p=>p.curve?.milk_type==='mat').reduce((a,p)=>a+(p.liters===null?0:plannedPortion(p)*p.feedings)*(p.curve?.grams_per_liter??140)/1000,0);
 const matPortions=([0,1,2] as const).map(i=>plans.filter(p=>p.curve?.milk_type==='mat'&&(i!==1||p.feedings===3)).reduce((sum,p)=>sum+(p.liters===null?0:plannedPortion(p)),0));
 const matPowderPortions=([0,1,2] as const).map(i=>plans.filter(p=>p.curve?.milk_type==='mat'&&(i!==1||p.feedings===3)).reduce((sum,p)=>sum+(p.liters===null?0:plannedPortion(p))*(p.curve?.grams_per_liter??140)/1000,0));
 const unassigned=plans.filter(p=>p.liters===null).length;
 const fmt=(n:number)=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
 const grouped=[...boxes.map(b=>({id:b.id,name:b.name})),{id:'',name:'Ohne Box'}].map(b=>({...b,rows:plans.filter(p=>(p.calf.box_id||'')===b.id)})).filter(b=>b.rows.length);
 const roundIndex=round==='morning'?0:round==='noon'?1:2;
 const portion=(p:typeof plans[number],i:number)=>p.liters===null?null:i===1&&p.feedings!==3?0:plannedPortion(p);
 const sumRound=(rows:typeof plans,i:number)=>rows.reduce((sum,p)=>sum+(portion(p,i)??0),0);
 const totals=([0,1,2] as const).map(i=>sumRound(plans,i));
 const labels=['Früh','Mittag','Abend'];
 const isIglu=(id:string)=>boxes.find(b=>b.id===id)?.kind==='single';
 let igluIndex381=0
 const row381=(p:typeof plans[number],label:string,tint:boolean)=>
  <div className={'row381'+(tint?' mint381':'')} key={p.calf.id}>
   <strong className="place381">{label}</strong>
   <button type="button" className="animal381" aria-label={p.calf.ear_tag} title="Kälberprofil und Historie öffnen"
    onClick={()=>window.dispatchEvent(new CustomEvent('calfmanager:open-calf',{detail:p.calf.id}))}>
    <span>{p.calf.ear_tag}</span><WeaningBadge calf={p.calf}/>
    <small>Mutter {p.calf.mother_reference||'–'}</small>
   </button>
   <strong className="amount381">{p.liters===null?'–':fmt(portion(p,roundIndex)??0)+' l'}</strong>
   <select className={'feeding-status '+(p.calf.health_status||'green')} aria-label={'Tränkestatus '+p.calf.ear_tag} value={p.calf.health_status||'green'} disabled={!online||statusBusy.includes(p.calf.id)||(round==='noon'&&p.feedings!==3)} onChange={e=>void setRoundStatus(p.calf,e.target.value as HealthStatus)}><option value="green">🟢</option><option value="yellow">🟡</option><option value="red">🔴</option></select>
  </div>
 return <section className="panel milk-planner">
 {mode==='feeding'?<>
 <div className="panel-head"><h2>🥛 Fütterung</h2></div>
 <div className="feeding-round-tabs" role="group" aria-label="Fütterungsrunde">{(['morning','noon','evening'] as const).map((r,i)=><button type="button" key={r} className={'feeding-round '+r+(round===r?' active':'')} aria-pressed={round===r} onClick={()=>setRound(r)}>{labels[i]}</button>)}</div>
 <div className="feeding-totals">{totals.map((v,i)=><div className={'feeding-total '+(['morning','noon','evening'][i])} key={i}><small>{labels[i]}</small><strong>{fmt(v)} l</strong></div>)}</div>
 {roundNotice&&<p className="notice" role="status">{explain19(roundNotice)}</p>}
 {loadingCurves&&<div className="curve12" role="status">Tränkekurven werden geladen …</div>}
 {unassigned>0&&<p className="notice">{unassigned} {unassigned===1?"Kalb":"Kälber"} ohne Tränkekurve – diese Mengen fehlen in der Summe.</p>}
 {!online&&<p role="status" className="notice">Tränkestatus kann nur online geändert werden.</p>}<div className="feed381">{grouped.map(g=>{
 const single=isIglu(g.id)&&g.rows.length===1;
 const opened=expanded.includes(g.id);
 const total=sumRound(g.rows,roundIndex);
 if(single)return <div className="single381" key={g.id}>{row381(g.rows[0],g.name,igluIndex381++%2===1)}</div>
 return <div className="box381" key={g.id}>
  <button type="button" className="toggle381" aria-expanded={opened}
   onClick={()=>setExpanded(a=>a.includes(g.id)?a.filter(id=>id!==g.id):[...a,g.id])}>
   <Warehouse aria-hidden="true" size={23}/><strong>{g.name}</strong>
   <span>{g.rows.length} {g.rows.length===1?'Kalb':'Kälber'}</span>
   <strong className="amount381">{fmt(total)} l</strong>
   <Arrow381 aria-hidden="true" size={21}/>
  </button>
  {opened&&g.rows.map((p,i)=>row381(p,'Kalb '+(i+1),i%2===1))}
 </div>
})}</div>
 
 </>:<>{mode==='settings'&&<><div className="panel-head"><h2>Tränkekurven</h2></div>
 {notice&&<Feedback text={notice} close={()=>setNotice('')}/>}{loadingCurves&&<p>Tränkekurven werden geladen …</p>}
 {unassigned>0&&<p className="notice">Für {unassigned} {unassigned===1?"Kalb":"Kälber"} fehlt eine Tränkekurve.</p>}
 <h3>Tränkekurven verwalten</h3>
 {owner&&<div className="milk-actions"><button type="button" className="outline" onClick={()=>void leave18(newCurve,'.curve18')}>+ Neue Tränkekurve</button></div>}
 <div className="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Rasse</th><th>Geschlecht</th><th>Art</th><th>Tränkungen/Tag</th></tr></thead><tbody>{curves.map(c=><tr key={c.id} className={owner&&curveOpen&&editingCurveId===c.id?"curve-editing345":""}><td><div style={{display:"flex",alignItems:"center",justifyContent:"flex-start",gap:10,flexWrap:"wrap"}}><span>{c.name}</span><button type="button" className="outline" onClick={()=>void leave18(()=>editCurve(c),'.curve18')}>{owner?'Öffnen / bearbeiten':'Öffnen'}</button></div></td><td>{c.breed}</td><td>{c.sex==='female'?'Weiblich':'Männlich'}</td><td>{c.milk_type==='mat'?'MAT':'Vollmilch'}</td><td>{c.feedings_per_day===3?3:2} ×</td></tr>)}</tbody></table></div>
 {curveOpen&&<form className="curve18" data-draft18="" onSubmit={e=>e.preventDefault()}><div className="milk-actions"><button type="button" className="outline" onClick={()=>void leave18(()=>setCurveOpen(false),'.curve18')}>Kurve schließen</button></div><MilkCurveChart drafts={pointDrafts}/><label>Abtränkdauer (Tage)<input type="number" min="2" max="120" step="1" disabled={!owner} value={weaningDays} onChange={e=>setWeaningDays(Number(e.target.value))}/></label><label>Bezeichnung der Tränkekurve<input value={curveName} maxLength={120} disabled={!owner} onChange={e=>setCurveName(e.target.value)} placeholder="z. B. Fleckvieh Standard"/></label>
 <div className="form-grid"><label>Rasse<select disabled={!owner} value={breed} onChange={e=>setBreed(e.target.value)}>{breeds260.map(b=><option key={b}>{b}</option>)}</select></label><label>Geschlecht<select disabled={!owner} value={sex} onChange={e=>setSex(e.target.value)}>{sex260.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label><label>Tränkungen pro Tag<select disabled={!owner} value={feedingsPerDay} onChange={e=>setFeedingsPerDay(e.target.value==='3'?3:2)}><option value={2}>2 × täglich (morgens / abends)</option><option value={3}>3 × täglich (morgens / mittags / abends)</option></select></label><label>Tränkeart<select disabled={!owner} value={type} onChange={e=>setType(e.target.value as 'whole'|'mat')}><option value="whole">Vollmilch</option><option value="mat">Milchaustauscher (MAT)</option></select></label>{type==='mat'&&<label>MAT-Pulver (g pro Liter fertige Mischung)<input type="number" min="50" max="300" step="1" disabled={!owner} value={grams} onChange={e=>setGrams(Number(e.target.value))}/></label>}</div>
 <div className="table-wrap"><table><thead><tr><th>Alter (Tage)</th><th>Liter pro Tag</th><th></th></tr></thead><tbody>{pointDrafts.map((p,i)=><tr key={i}><td><input aria-label={'Alter Stufe '+(i+1)} type="number" min="0" max="365" step="1" disabled={!owner} value={p.day} onChange={e=>setPointDrafts(a=>a.map((v,j)=>j===i?{...v,day:e.target.value}:v))}/></td><td><input aria-label={'Liter Stufe '+(i+1)} type="number" min="0" max="30" step="0.1" disabled={!owner} value={p.liters} onChange={e=>setPointDrafts(a=>a.map((v,j)=>j===i?{...v,liters:e.target.value}:v))}/></td><td>{owner&&<button type="button" className="outline" disabled={pointDrafts.length<=2} data-mark18="" onClick={()=>setPointDrafts(a=>a.filter((_,j)=>j!==i))}>Entfernen</button>}</td></tr>)}</tbody></table></div>
 {owner?<div className="milk-actions"><button type="button" className="outline" data-mark18="" onClick={()=>setPointDrafts(a=>[...a,{day:String(Math.max(0,...a.map(p=>Number(p.day)||0))+7),liters:'0'}])}>+ Altersstufe</button><button type="button" className="primary" disabled={saving||!navigator.onLine} onClick={()=>void saveCurve()}>{saving?'Speichern …':'Tränkekurve speichern'}</button></div>:<p className="subtle">Nur die Betriebsleitung kann Tränkekurven ändern.</p>}
 </form>}</>}{mode==='mat'&&<div className="milk-mat-bottom">{loadingCurves&&<p role="status">Tränkekurven werden geladen …</p>}{notice&&<Feedback text={notice} close={()=>setNotice('')}/>}{!loadingCurves&&unassigned>0&&<p className="notice">Für {unassigned} {unassigned===1?"Kalb":"Kälber"} fehlt eine Tränkekurve.</p>}<h3>MAT-Planmengen</h3> <button type="button" className="outline" onClick={()=>setMatOpen(v=>!v)} aria-expanded={matOpen}>Information zur Wasserplanung {matOpen?'▲':'▼'}</button><div>{matOpen&&<p className="subtle">Berechnet Pulver für die fertige MAT-Menge. Die benötigte Wassermenge richtet sich nach den Herstellerangaben; fertige Mischung und Wasser sind nicht identisch.</p>}<p><strong>{fmt(mat)} l</strong> fertige MAT-Mischung täglich · <strong>{fmt(powder)} kg</strong> Pulver täglich. Pro Fütterungsrunde: morgens {fmt(matPortions[0])} l / {fmt(matPowderPortions[0])} kg, {matPortions[1]>0?`mittags ${fmt(matPortions[1])} l / ${fmt(matPowderPortions[1])} kg, `:''}abends {fmt(matPortions[2])} l / {fmt(matPowderPortions[2])} kg.</p><label>Wassermenge laut Hersteller für diese fertige Tagesmenge (optional, Liter)<input type="number" min="0" step="0.1" value={matWater} onChange={e=>setMatWater(e.target.value)} placeholder="Herstellerangabe eintragen"/></label>{matWater!==''&&<p className="subtle">Eingetragene Wassermenge: {fmt(Number(matWater))} l pro Tag, {fmt(Number(matWater)*(matPortions[0]/Math.max(mat,0.000001)))} l morgens, {matPortions[1]>0?`${fmt(Number(matWater)*(matPortions[1]/Math.max(mat,0.000001)))} l mittags, `:''}{fmt(Number(matWater)*(matPortions[2]/Math.max(mat,0.000001)))} l abends (anteilig nach MAT-Menge). Bitte Mischanleitung des Herstellers beachten.</p>}</div>
</div>}
</>}
</section>;
}

type SettingsItem=[string,typeof Warehouse,()=>void];
function SettingsGroup({title,tone,items}:{title:string;tone:string;items:SettingsItem[]}){return <section className={'settings-group tone-'+tone}><h3>{title}</h3><div className="settings-grid">{items.map(([label,Icon,action])=><button type="button" key={label} onClick={action}><span className="settings-icon"><Icon size={23}/></span><strong>{label}</strong><span aria-hidden="true">›</span></button>)}</div></section>}
function WorkspaceTiles({title,selected,onSelect,items}:{title:string;selected:string;onSelect:(value:string)=>void;items:[string,string,typeof CalfIcon][]}){
 return <section className="navigation-section workspace-navigation"><div className="panel-head"><h2>{selected?items.find(([id])=>id===selected)?.[1]||title:title}</h2>{selected&&<button type="button" className="outline" onClick={()=>onSelect('')}><ArrowLeft size={17}/> Zurück</button>}</div>{!selected&&<div className="navigation-grid dashboard-secondary-grid workspace-grid">{items.map(([id,label,Icon])=><button key={id} type="button" className="navigation-tile" aria-label={label} onClick={()=>onSelect(id)}><span className="navigation-tile-icon"><Icon size={22} strokeWidth={1.8}/></span><span className="navigation-tile-name">{label}</span><span className="workspace-chevron9" aria-hidden="true">›</span></button>)}</div>}</section>
}
function MilkCurveChart({drafts}:{drafts:{day:string;liters:string}[]}){
 const [selected,setSelected]=useState<number|null>(null);
 const points=drafts.filter(p=>p.day.trim()&&p.liters.trim()).map(p=>({day:Number(p.day),liters:Number(p.liters.replace(',','.'))})).filter(p=>Number.isFinite(p.day)&&p.day>=0&&Number.isInteger(p.day)&&Number.isFinite(p.liters)&&p.liters>=0&&p.liters<=30).sort((a,b)=>a.day-b.day);
 if(points.length<2||new Set(points.map(p=>p.day)).size!==points.length)return <p className="subtle">Für die Vorschau mindestens zwei unterschiedliche, gültige Altersstufen eingeben.</p>;
 const maxDay=Math.max(1,...points.map(p=>p.day)),maxLiters=Math.max(4,Math.ceil(Math.max(...points.map(p=>p.liters))/4)*4);
 const x=(day:number)=>48+day/maxDay*506,y=(liters:number)=>208-liters/maxLiters*176;
 const line=points.map((p,i)=>`${i?'L':'M'} ${x(p.day)} ${y(p.liters)}`).join(' ');
 const area=`${line} L ${x(points[points.length-1].day)} 208 L ${x(points[0].day)} 208 Z`;
 const current=points.find(p=>p.day===selected);
 const fmt=(n:number)=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
 return <div className="curve-chart"><div className="curve-chart-head"><div><small>TRÄNKEPLAN</small><h3>Tränkemenge pro Tag</h3></div><strong>{current?`Tag ${current.day} · ${fmt(current.liters)} l`:`Max. ${fmt(Math.max(...points.map(p=>p.liters)))} l`}</strong></div><svg viewBox="0 0 580 252" role="group" aria-label="Tränkekurve, Lebenstage und Liter pro Tag"><defs><linearGradient id="milkCurveFill" x1="0" y1="0" x2="0%" y2="100%"><stop offset="0%" stopColor="#43865d" stopOpacity=".28"/><stop offset="100%" stopColor="#43865d" stopOpacity=".02"/></linearGradient></defs>{[0,1,2,3,4].map(i=>{const v=maxLiters*i/4;return <g key={i}><line x1="48" x2="554" y1={y(v)} y2={y(v)} stroke="#dce7df" strokeDasharray="4 5"/><text x="39" y={y(v)+4} textAnchor="end">{fmt(v)} l</text></g>})}{[0,1,2,3,4].map(i=>{const day=maxDay*i/4;return <text key={i} x={x(day)} y="228" textAnchor="middle">{fmt(day)}</text>})}<text x="301" y="247" textAnchor="middle">Lebenstage</text><path d={area} fill="url(#milkCurveFill)"/><path d={line} fill="none" stroke="#34784e" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>{points.map(p=><g key={p.day} role="button" tabIndex={0} aria-label={`Tag ${p.day}: ${fmt(p.liters)} Liter`} onClick={()=>setSelected(p.day)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(p.day)}}}><circle cx={x(p.day)} cy={y(p.liters)} r="16" fill="transparent"/><circle cx={x(p.day)} cy={y(p.liters)} r={selected===p.day?7:4.5} fill={selected===p.day?'#34784e':'white'} stroke="#34784e" strokeWidth="2.5"/><title>Tag {p.day}: {fmt(p.liters)} l</title></g>)}</svg><label className="curve-day-picker">Altersstufe auswählen<select value={current?String(current.day):''} onChange={e=>setSelected(e.target.value===''?null:Number(e.target.value))}><option value="">Alle Altersstufen</option>{points.map(p=><option key={p.day} value={p.day}>Tag {p.day} · {fmt(p.liters)} l</option>)}</select></label></div>
}

function WeaningBadge({calf}:{calf:Calf}){return calf.weaning?<small className="weaning-badge">{weaningLabel(calf.weaning,dateInFarmTime())}</small>:null}
function WeaningControls({farmId,calves,onRefresh}:{farmId:string;calves:Calf[];onRefresh:()=>void}){
 const [open,setOpen]=useState(false),[selected,setSelected]=useState<string[]>([]),[curves,setCurves]=useState<MilkCurve[]>([]),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[ready,setReady]=useState(false);
 const date=dateInFarmTime();
 const eligible=calves.filter(c=>c.status==='active'&&!c.weaning);
 const running=calves.filter(c=>c.status==='active'&&c.weaning&&weaningLiters(c.weaning,date)>0);
 const plan=(c:Calf)=>{const curve=curves.find(x=>x.id===c.milk_curve_id)??curves.filter(x=>x.breed===c.breed&&x.sex===c.sex).sort((a,b)=>a.id.localeCompare(b.id))[0];return curve?{days:curve.weaning_days??10,liters:litersFor260(curve.points,Math.max(0,Math.floor((Date.parse(date)-Date.parse(c.birth_date))/86400000)))}:null};
 async function prepare(){if(!db||!navigator.onLine)return;setOpen(true);setReady(false);setSelected(eligible.map(c=>c.id));setNotice('');const {data,error}=await db.from('farm_milk_curves').select('*').eq('farm_id',farmId);if(error)setNotice(error.message);else{setCurves((data??[]) as MilkCurve[]);setReady(true)}}
 async function submit(ids:string[],cancel:boolean){if(!db||busy||!navigator.onLine||!ids.length)return;if(!await ask18(cancel?'Abtränken abbrechen und reguläre Tränkekurve wieder verwenden?':`Abtränken für ${ids.length} Kalb/Kälber verbindlich starten?`))return;setBusy(true);setNotice('');try{const {error}=await db.rpc('weaning_346',{p_farm_id:farmId,p_ids:ids,p_cancel:cancel});if(error)setNotice(error.message);else{setOpen(false);setNotice(cancel?'Abtränken abgebrochen.':'Abtränken gestartet.');onRefresh()}}finally{setBusy(false)}}
 return <div className="weaning-controls">{eligible.length>0&&<button type="button" className="outline" disabled={busy||!navigator.onLine} onClick={()=>void prepare()}>Abtränken</button>}{running.map(c=><div key={c.id}><WeaningBadge calf={c}/> <button type="button" className="outline" disabled={busy||!navigator.onLine} onClick={()=>void submit([c.id],true)}>Abbrechen · {c.ear_tag}</button></div>)}{open&&<div className="weaning-preview"><strong>Abtränken vorbereiten</strong>{eligible.map(c=>{const p=plan(c);return <label key={c.id}><input type="checkbox" checked={selected.includes(c.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))}/>{c.ear_tag} · {p?`${p.liters.toFixed(2)} l / ${p.days} Tage · Ende ${date19(new Date(Date.parse(date)+(p.days-1)*86400000).toISOString().slice(0,10))}`:'Keine Tränkekurve'}</label>})}<button type="button" className="primary" disabled={!ready||busy||!selected.length||selected.some(id=>{const c=eligible.find(x=>x.id===id);return !c||!( (plan(c)?.liters??0)>0)})} onClick={()=>void submit(selected,false)}>Abtränken starten</button> <button type="button" disabled={busy} onClick={()=>setOpen(false)}>Schließen</button></div>}{notice&&<p role="status">{notice}</p>}</div>
}

function TreatmentArchive({farmId}:{farmId:string}){const [rows,setRows]=useState<{id:string;kind:string;ear_tag:string;event_date:string;record:Record<string,unknown>}[]>([]);const [notice,setNotice]=useState('');const [open,setOpen]=useState(false);const [page,setArchivePage]=useState(0);useEffect(()=>{if(!open||!db)return;let active=true;void Promise.resolve(db.from('treatment_archive_353').select('*').eq('farm_id',farmId).order('event_date',{ascending:false}).order('kind').order('id').range(page*50,page*50+50)).then(({data,error})=>{if(active){setRows(data??[]);setNotice(error?.message??'')}});return()=>{active=false}},[farmId,open,page]);return <section className="panel"><button className="outline" onClick={()=>setOpen(v=>!v)}>Behandlungsarchiv {open?'schließen':'öffnen'}</button>{open&&<><p>{notice||`Seite ${page+1}`}</p><button disabled={page===0} onClick={()=>setArchivePage(v=>v-1)}>Zurück</button><button disabled={rows.length<=50} onClick={()=>setArchivePage(v=>v+1)}>Weiter</button>{rows.slice(0,50).map(r=><details key={r.kind+r.id}><summary>{date19(r.event_date)} · {r.ear_tag} · {r.kind}</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(r.record,null,2)}</pre></details>)}</>}</section>}

import {LayoutDashboard as Grid367,Users as People367,Tractor as Farm367,Activity as Pulse367,Wallet as Money367,MapPin as Pin367,MonitorPlay as Film367} from 'lucide-react'
import './board367.css'
