import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@7";

// Aufruf nur mit einem kurzlebigen, einmalig verwendbaren Auftrag aus PostgreSQL.
Deno.serve(async (req) => {
  if(req.method!=="POST") return new Response(null,{status:405});
  const ticket=req.headers.get("x-cm-ticket");
  if(!ticket||!/^([a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(ticket))
    return new Response(null,{status:403});
  const env=(name:string)=>Deno.env.get(name);
  const host=env("SMTP_HOST"), user=env("SMTP_USER"), pass=env("SMTP_PASSWORD"), from=env("INVITE_FROM_EMAIL");
  const key=env("SUPABASE_SERVICE_ROLE_KEY"), url=env("SUPABASE_URL");
  if(!host||Number(env("SMTP_PORT"))!==465||!user||!pass||!from||!url||!key)
    return new Response(null,{status:503});
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const job=await db.rpc("cm_claim_3517",{p_ticket:ticket});
  if(job.error||!job.data) return new Response(null,{status:403});
  const {recipient,problems,test}=job.data;
  const smtp=nodemailer.createTransport({host,port:465,secure:true,auth:{user,pass},
    tls:{rejectUnauthorized:true},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000});
  let ok=false;
  try{
    const result=await smtp.sendMail({
      from:{name:"CalfManager Pro",address:from},to:{name:"Administration",address:recipient},
      subject:test?"CalfManager Pro – Test der Systemwarnungen":"CalfManager Pro – Systemprüfung erforderlich",
      text:test?"Der Versand der Systemwarnungen funktioniert. Dies ist eine Testnachricht.":"Die automatische Prüfung meldet folgende Probleme:\n\n"+problems.join("\n")+"\n\nBitte im Administrator-Dashboard unter Systemstatus prüfen."
    });
    ok=result.accepted.length===1;
  }catch{ok=false}finally{smtp.close()}
  const saved=await db.rpc("cm_finish_3517",{p_ticket:ticket,p_ok:ok});
  return new Response(null,{status:ok&&!saved.error?204:502});
});
