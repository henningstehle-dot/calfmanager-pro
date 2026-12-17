import React,{useEffect,useRef,useState} from 'react';
export type DeleteFarm={farm_id:string;farm_name:string;role:string;calves:number;other_members:number;action:string};
export type DeletePreview={user_id:string;email:string;farms:DeleteFarm[];ownership_transfer_required:boolean;farm_delete_confirmation_required:boolean};
export function AdminDeleteDialog({preview,busy,onClose,onConfirm}:{preview:DeletePreview;busy:boolean;onClose:()=>void;onConfirm:(email:string,farm?:DeleteFarm)=>void}){
 const ref=useRef<HTMLDialogElement>(null);const [email,setEmail]=useState(''),[confirmed,setConfirmed]=useState(false);
 useEffect(()=>{ref.current?.showModal()},[]);
 const owners=preview.farms.filter(f=>f.role==='owner');const farm=owners.length===1?owners[0]:undefined;
 const blocked=preview.ownership_transfer_required||owners.length>1||!!(farm&&farm.other_members!==0);
 return <dialog ref={ref} className="modal" aria-labelledby="delete-title" onCancel={e=>{e.preventDefault();if(!busy)onClose()}} style={{width:'min(560px,92vw)',maxHeight:'85vh',overflow:'auto',border:'1px solid #d5ddd5',borderRadius:16}}>
 <form onSubmit={e=>{e.preventDefault();if(!blocked&&!busy&&confirmed&&email.trim().toLowerCase()===preview.email.toLowerCase())onConfirm(email.trim(),farm)}}>
 <h2 id="delete-title">{farm?'Benutzer und Betrieb dauerhaft löschen':'Benutzer dauerhaft löschen'}</h2><p>{preview.email}</p>
 {preview.farms.map(f=><div key={f.farm_id} style={{padding:10,borderBottom:'1px solid #ddd'}}><strong>{f.farm_name}</strong><p>{f.role==='owner'?'Betriebsinhaber':'Mitarbeiter'} · {f.calves} Kälber (inkl. Archiv) · {f.other_members} weitere Mitglieder</p></div>)}
 {blocked?<p role="alert">{preview.ownership_transfer_required?'Zunächst muss die Betriebsinhaberschaft übertragen werden.':'Mehrere eigene Betriebe müssen gesondert bearbeitet werden.'}</p>:<><p style={{color:'#a33'}}>{farm?'Der ausgewählte Betrieb und seine Daten werden dauerhaft gelöscht. Andere Betriebe bleiben erhalten.':'Das Konto wird dauerhaft gelöscht. Zugehörige Betriebsdaten bleiben erhalten.'} Dieser Vorgang kann nicht rückgängig gemacht werden.</p><label style={{display:'flex',gap:10,alignItems:'center'}}><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>{farm?'Ich bestätige die vollständige Betriebslöschung.':'Ich bestätige die dauerhafte Kontolöschung.'}</label><label>E-Mail-Adresse zur Bestätigung<input type="email" required value={email} disabled={busy} onChange={e=>setEmail(e.target.value)}/></label></>}
 <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}><button type="button" className="outline" disabled={busy} onClick={onClose}>Abbrechen</button>{!blocked&&<button type="submit" className="icon-danger" disabled={busy||!confirmed||email.trim().toLowerCase()!==preview.email.toLowerCase()}>{busy?'Löschung läuft …':farm?'Benutzer und Betrieb löschen':'Benutzer löschen'}</button>}</div></form></dialog>
}
