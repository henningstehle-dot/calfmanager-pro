import {createClient} from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@7";

Deno.serve(async (req:Request)=>{
  if(req.method!=="POST")return new Response(null,{status:405});
  const ticket=req.headers.get("x-cm-ticket");
  if(!ticket||!/^([a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(ticket))return new Response(null,{status:403});
  const env=(name:string)=>Deno.env.get(name);
  const url=env("SUPABASE_URL"),key=env("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)return new Response(null,{status:503});
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const job=await db.rpc("cm_claim_366",{p_ticket:ticket});
  if(job.error||!job.data)return new Response(null,{status:403});
  const host=env("SMTP_HOST"),port=Number(env("SMTP_PORT")),user=env("SMTP_USER"),pass=env("SMTP_PASSWORD"),from=env("INVITE_FROM_EMAIL");
  let result="config";
  if(host&&user&&pass&&from&&(port===465||port===587)){
    const smtp=nodemailer.createTransport({host,port,secure:port===465,requireTLS:true,auth:{user,pass},
      tls:{rejectUnauthorized:true},connectionTimeout:8000,greetingTimeout:8000,socketTimeout:15000});
    try{
      const response=await smtp.sendMail({
        from:{name:"CalfManager Pro",address:from},
        to:{name:"Administration",address:"webmaster@calfmanager-pro.de"},
        messageId:"<digest-"+job.data.id+"@calfmanager-pro.de>",
        subject:job.data.test?"CalfManager Pro · Test der Tagesübersicht":"CalfManager Pro · Tagesübersicht",
        text:job.data.text,disableFileAccess:true,disableUrlAccess:true
      });
      result=response.accepted?.length===1?"accepted":"smtp";
    }catch(error){
      const e=error as {code?:string,responseCode?:number,command?:string};
      result=(Number(e.responseCode)>=400||["EAUTH","EDNS","ECONNECTION","EENVELOPE"].includes(e.code||"")||e.command==="CONN")?"smtp":"unknown";
    }finally{smtp.close()}
  }
  for(let i=0;i<3;i++){
    const ack=await db.rpc("cm_finish_366",{p_ticket:ticket,p_result:result});
    if(!ack.error)return new Response(null,{status:result==="accepted"&&ack.data?204:502});
    await new Promise(resolve=>setTimeout(resolve,300*(i+1)));
  }
  return new Response(null,{status:503});
});
