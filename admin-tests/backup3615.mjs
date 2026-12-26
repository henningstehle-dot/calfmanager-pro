import {backup} from '../scripts/backup3615.mjs'
import {mkdtempSync,writeFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'fixture15-'))
process.env.PGSERVICE='fixture'
const list=['public farms','public farm_members','public calves','public calf_events','cm363 profile','cm364 contracts','cm365 items'].map(x=>'120; 0 42 TABLE DATA '+x+' postgres').join('\n')
const mock=out=>(cmd,args)=>{if(cmd==='pg_dump')writeFileSync(args.at(-1),'fixture');return {status:0,stdout:out}}
try{
 assert.throws(()=>backup(process.cwd(),mock(list)))
 assert.throws(()=>backup(dir,mock('')))
 assert.throws(()=>backup(dir,()=>({status:1})))
 assert.equal(readdirSync(dir).length,0)
 assert.ok(backup(dir,mock(list)).endsWith('.dump'))
 console.log('Backup tool mock OK')
}finally{rmSync(dir,{recursive:true,force:true})}
