// Nur lokal mit Node 22. Keine Zugangsdaten als Argumente übergeben.
import {spawnSync} from 'node:child_process'
import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto'
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {isAbsolute,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)))
const [mode,keyfile,target]=process.argv.slice(2)
function external(file) {
 if(!file||!isAbsolute(file)||realpathSync(dirname(file)).toLowerCase().startsWith(root.toLowerCase()))throw Error('Absoluten Pfad außerhalb des Projekts verwenden.')
}
function check(raw){
 const v=JSON.parse(raw.toString('utf8'))
 if(!v.tested||!/^\d{4}-\d{2}-\d{2}$/.test(v.day)||v.missing.length||!['farms','farm_members','calves','calf_events'].every(k=>Array.isArray(v.payload[k]))||Object.keys(v.sizes).length!==22||Object.keys(v.payload).length!==22||Object.entries(v.sizes).some(([k,n])=>!Array.isArray(v.payload[k])||v.payload[k].length!==n))throw Error('Sicherungsumfang prüfen.')
 return v.day
}
function main(){
 external(keyfile)
 const write=(file,b)=>writeFileSync(file,b,{mode:0o600,flag:'wx'})
 if(mode==='key'){write(keyfile,randomBytes(32));return console.log('Schlüssel erzeugt. Separat sichern.')}
 external(target)
 const key=readFileSync(keyfile)
 if(key.length!==32)throw Error('Schlüsseldatei prüfen.')
 if(mode==='export'){
  const {PGHOST,PGUSER,PGSSLROOTCERT}=process.env
  if(!PGHOST||!PGUSER||!PGSSLROOTCERT)throw Error('Verbindungsangaben oder CA-Zertifikat fehlen.')
  const sql="select to_jsonb(c)::text from cm_safe16.copies c where made>now()-interval '26 hours' order by day desc limit 1"
  const p=spawnSync('psql',['-X','-qAt','-W','-v','ON_ERROR_STOP=1','-d','postgres','-c',sql],{env:{...process.env,PGSSLMODE:'verify-full',PGCLIENTENCODING:'UTF8'},stdio:['inherit','pipe','inherit'],maxBuffer:64*1024*1024})
  if(p.status!==0||!p.stdout.length)throw Error('Abruf fehlgeschlagen oder Sicherung überfällig.')
  check(p.stdout)
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
  const body=Buffer.concat([cipher.update(p.stdout),cipher.final()])
  write(target,Buffer.concat([Buffer.from('CMP17'),iv,cipher.getAuthTag(),body]))
 }else if(mode!=='verify')throw Error('key, export oder verify verwenden.')
 const b=readFileSync(target)
 if(b.subarray(0,5).toString()!=='CMP17')throw Error('Unbekanntes Format.')
 const decipher=createDecipheriv('aes-256-gcm',key,b.subarray(5,17))
 decipher.setAuthTag(b.subarray(17,33))
 const raw=Buffer.concat([decipher.update(b.subarray(33)),decipher.final()])
 console.log('Datei entschlüsselt und geprüft · UTC-Stand '+check(raw))
}
try{main()}catch{console.error('Vorgang fehlgeschlagen. Pfade, Schlüssel, Verbindung und geprüften Sicherungsstand kontrollieren. Bestehende Dateien werden nicht überschrieben.');process.exitCode=1}
