import ts from 'typescript'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=ts.transpileModule(readFileSync('supabase/functions/notify-digest/index.ts','utf8').replace(/^import .*$/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
let handler,result,error,count=0
const ticket=crypto.randomUUID()
new Function('Deno','nodemailer','createClient',code)({serve:h=>handler=h,env:{get:k=>k==='SMTP_PORT'?'465':'stub'}},
{createTransport:()=>({sendMail:async opts=>{
 count++
 assert.equal(opts.to.address,'webmaster@calfmanager-pro.de')
 if(error)throw error
 return {accepted:['ok']}
},close(){}})},()=>({rpc:async(name,p)=>{
 if(name==='cm_claim_366')return {data:p.p_ticket===ticket?{id:'sample',text:'demo'}:null}
 result=p.p_result
 return {data:true}
}}))
const post=async value=>(await handler(new Request('https://example.invalid',{method:'POST',headers:{'x-cm-ticket':value}}))).status
assert.equal(await post(''),403)
assert.equal(await post(crypto.randomUUID()),403)
assert.equal(count,0)
assert.equal(await post(ticket),204)
assert.equal(result,'accepted')
error={responseCode:550}
assert.equal(await post(ticket),502)
assert.equal(result,'smtp')
error={command:'DATA',code:'ETIMEDOUT'}
assert.equal(await post(ticket),502)
assert.equal(result,'unknown')
console.log('Edge OK')
