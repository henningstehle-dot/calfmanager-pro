import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {chromium}=createRequire(import.meta.url)(process.env.CALFMANAGER_PLAYWRIGHT||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CALFMANAGER_CHROMIUM||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 await page.route('**/*',route=>route.abort())
 await page.setContent(readFileSync('src/showcase/showcase.html','utf8'))
 for(const width of [320,390,820,1366]){
  await page.setViewportSize({width,height:844})
  for(const scene of [0,1]){
   const rows=await page.evaluate(i=>{
    show(i)
    const ns=[...document.querySelectorAll('[data-n]')]
    ns[0].dataset.n=1254+''
    ns[1].dataset.n=129+''
    const old=window.requestAnimationFrame
    window.requestAnimationFrame=()=>0
    const frames=[]
    for(let n=0;n<=30;n++){
      elapsed=n/10
      frame(last)
      const r=ns[1].getBoundingClientRect()
      frames.push([r.x,r.y,ns[1].textContent,r.right])
    }
    window.requestAnimationFrame=old
    return frames
   },scene)
   assert.equal(new Set(rows.map(r=>r[0])).size,1)
   assert.equal(new Set(rows.map(r=>r[1])).size,1)
   assert.equal(rows.at(-1)[2],'129')
   assert.ok(rows.every(r=>r[3]<=width&&/^\d+$/.test(r[2])))
   console.log(width,scene+1,rows[0],rows.at(-1))
  }
  assert.equal(await page.evaluate(()=>{show(2);return document.querySelector('#stage').classList.contains('intro368')}),false)
 }
}finally{await browser.close()}
