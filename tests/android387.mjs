import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {loadEnv} from 'vite'
const read=p=>readFileSync(p,'utf8')
const env=loadEnv('android',process.cwd())
const url=env.VITE_SUPABASE_URL||'',key=env.VITE_SUPABASE_ANON_KEY||''
assert(/^https:\/\/[^/]+\/?$/.test(url),'Bitte VITE_SUPABASE_URL als HTTPS-Adresse hinterlegen.')
let anon=false
try {anon=JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role==='anon'} catch {}
assert(anon||key.startsWith('sb_publishable_'),'Nur öffentlichen Supabase-Schlüssel verwenden. Siehe START-3.8.7.md.')
if(process.argv.includes('--config'))process.exit(0)
const dir='android/app/src/main/assets/'
const config=JSON.parse(read(dir+'capacitor.config.json'))
assert.deepEqual(config,JSON.parse(read('capacitor.config.json')))
assert(!config.server?.url)
const app=dir+'public/'
const html=read(app+'index.html')
assert(!existsSync(app+'sw.js')&&!html.includes('manifest.webmanifest'))
assert.equal(html,read('dist-android/index.html'))
for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 const path=match[1].split('?')[0]
 assert(!path.includes('://')&&existsSync(app+path),'Lokale Datei fehlt: '+path)
}
for(const file of readdirSync('dist-android/assets'))assert(readFileSync(app+'assets/'+file).equals(readFileSync('dist-android/assets/'+file)))
const pkg=JSON.parse(read('package.json'))
const gradle=read('android/app/build.gradle')
assert(gradle.includes('versionName "'+pkg.version+'"')&&gradle.includes('applicationId "'+config.appId+'"'))
console.log('Android-Projekt '+pkg.version+': lokale Dateien, App-ID und Version geprüft.')
