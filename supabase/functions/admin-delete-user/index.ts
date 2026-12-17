import { createClient } from "npm:@supabase/supabase-js@2";
const url = Deno.env.get("SUPABASE_URL")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cors = {"Access-Control-Allow-Origin":"https://henningstehle-dot.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (message:string,status:number,extra:Record<string,unknown>={}) => new Response(JSON.stringify({...extra,message}),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
Deno.serve(async req => {
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply('Methode nicht erlaubt',405);
  let farmDeleted=false;
  try {
    const header=req.headers.get('Authorization');
    if(!header?.startsWith('Bearer '))return reply('Anmeldung erforderlich',401);
    const token=header.slice(7);
    const client=createClient(url,anon,{global:{headers:{Authorization:header}},auth:{persistSession:false,autoRefreshToken:false}});
    const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error:authError}=await client.auth.getUser(token);
    if(authError||!user)return reply('Ungültige Anmeldung',401);
    const {data:isAdmin,error:adminError}=await client.rpc('is_platform_admin');
    if(adminError||isAdmin!==true)return reply('Keine Administratorberechtigung',403);
    const body=await req.json().catch(()=>null);
    if(!body||typeof body!=='object'||Array.isArray(body))return reply('Ungültige Anfrage',400);
    const target=body.target_id, action=body.action??'delete', email=body.confirmation_email;
    if(typeof target!=='string'||!uuid.test(target)||target.toLowerCase()===user.id.toLowerCase())return reply('Ungültiges oder geschütztes Zielkonto',403);
    if(!['preview','delete','delete_farm'].includes(action))return reply('Unbekannte Aktion',400);
    const {data:preview,error:previewError}=await client.rpc('admin_delete_preview',{p_target:target});
    if(previewError||!preview||!Array.isArray(preview.farms)){console.error('preview',previewError);return reply('Löschvorschau nicht verfügbar oder Konto geschützt',409);}
    if(action==='preview')return reply('Löschvorschau erstellt',200,{success:true,preview});
    if(typeof email!=='string'||!email.trim()||typeof preview.email!=='string'||email.trim().toLowerCase()!==preview.email.trim().toLowerCase())return reply('E-Mail-Bestätigung stimmt nicht überein',400);
    if(preview.ownership_transfer_required)return reply('Zunächst muss die Betriebsinhaberschaft übertragen werden.',409);
    const owners=preview.farms.filter((f:{role:string})=>f.role==='owner');
    if(action==='delete_farm'){
      if(owners.length!==1)return reply('Genau ein eigener Betrieb erforderlich. Mehrere eigene Betriebe müssen gesondert bearbeitet werden.',409);
      const farm=owners[0];
      if(body.confirm_delete!==true||body.farm_id!==farm.farm_id||body.farm_name!==farm.farm_name||body.calf_count!==farm.calves||farm.other_members!==0)return reply('Betriebsdaten oder Bestätigung stimmen nicht überein. Bitte erneut öffnen.',409);
    }else if(owners.length||preview.farm_delete_confirmation_required)return reply('Gesonderte Betriebslöschung erforderlich.',409,{reason:'farm_delete_confirmation_required',preview});
    const {error:auditError}=await client.rpc('admin_log_user_deletion',{p_target:target,p_action:'delete_requested'});
    if(auditError){console.error('audit',auditError);return reply('Löschanforderung konnte nicht protokolliert werden',500);}
    if(action==='delete_farm'){
      const {data,error}=await client.rpc('admin_delete_farm_confirmed',{p_target:target,p_farm_id:body.farm_id,p_confirm_email:email,p_confirm_farm_name:body.farm_name,p_confirm_calf_count:body.calf_count,p_confirm_delete:true});
      if(error||data?.farm_deleted!==true){console.error('farm deletion',error);return reply('Betriebslöschung nicht bestätigt. Bitte Status aktualisieren und Logs prüfen.',409);}
      farmDeleted=true;
    }
    const {data:check,error:checkError}=await client.rpc('admin_delete_prepare',{p_target:target,p_confirm_email:email});
    if(checkError||check?.allowed!==true)return reply(farmDeleted?'Betrieb gelöscht, Konto weiterhin vorhanden. Bitte erneut prüfen.':'Löschfreigabe nicht mehr gültig',409,{farm_deleted:farmDeleted});
    const {error:deleteError}=await admin.auth.admin.deleteUser(target,false);
    if(deleteError){console.error('user deletion',deleteError);return reply(farmDeleted?'Betrieb gelöscht, Konto konnte nicht gelöscht werden.':'Benutzerkonto konnte nicht gelöscht werden',500,{farm_deleted:farmDeleted});}
    const {error:successAuditError}=await client.rpc('admin_log_user_deletion',{p_target:target,p_action:'delete'});
    if(successAuditError)console.error('success audit',successAuditError);
    return reply(farmDeleted?'Benutzerkonto und Betrieb wurden dauerhaft gelöscht.':'Benutzerkonto wurde dauerhaft gelöscht.',200,{success:true,user_deleted:true,farm_deleted:farmDeleted,audit_logged:!successAuditError});
  }catch(error){console.error('admin-delete-user',error);return reply(farmDeleted?'Betrieb gelöscht. Kontostatus bitte prüfen.':'Interner Fehler. Bitte Löschstatus prüfen.',500,{farm_deleted:farmDeleted});}
});
