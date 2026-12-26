// Nur außerhalb des Browsers. Zugang über lokalen libpq-Dienst.
import {spawnSync} from 'node:child_process'
import {realpathSync,statSync,renameSync,mkdtempSync,rmSync} from 'node:fs'
import {join,dirname,isAbsolute,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
export function checkInventory(list){
 const entries=new Set(list.split(/\r?\n/).map(line=>line.match(/^\d+;\s+\d+\s+\d+\s+TABLE DATA\s+(\S+\s+\S+)/)?.[1]))
 for(const table of ['public farms','public farm_members','public calves','public calf_events','cm363 profile','cm364 contracts','cm365 items']){
  if(!entries.has(table))throw Error('Fehlende Tabellendaten im Verzeichnis · '+table)
 }
}
export function backup(dir,run=spawnSync){
 if(!dir||!isAbsolute(dir)||!process.env.PGSERVICE)throw Error('Absoluten Zielordner und PGSERVICE angeben.')
 const dest=realpathSync(dir)
 const repo=realpathSync(join(dirname(fileURLToPath(import.meta.url)),'..'))
 const rel=relative(repo,dest)
 if(!isAbsolute(rel)&&!/^\.\.([\\/]|$)/.test(rel))throw Error('Ziel außerhalb des Projekts wählen.')
 const work=mkdtempSync(join(dest,'.cmp-'))
 const file=join(work,'data.dump')
 const output=join(dest,'CMP-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+work.slice(-6)+'.dump')
 const command=(name,args)=>{
  const r=run(name,args,{encoding:'utf8',shell:false,env:{...process.env,PGSSLMODE:'verify-full'}})
  if(r.status!==0)throw Error(name+' fehlgeschlagen. Installation, Dienst, Zertifikat und Berechtigungen prüfen.')
  return r.stdout
 }
 try{
  command('pg_dump',['--no-password','--format=custom','--no-owner','--no-privileges','--schema=public','--schema=cm362','--schema=cm363','--schema=cm364','--schema=cm365','--schema=cm366','--file',file])
  if(!statSync(file).size)throw Error('Leere Sicherung')
  checkInventory(command('pg_restore',['--list',file]))
  renameSync(file,output)
  return output
 }finally{rmSync(work,{force:true,recursive:true})}
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
 try{console.log('Archiv und Inhaltsverzeichnis erstellt · '+backup(process.argv[2]))}
 catch(e){console.error(e.message);process.exitCode=1}
}
