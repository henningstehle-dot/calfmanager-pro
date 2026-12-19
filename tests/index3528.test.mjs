import test from 'node:test'
import assert from 'node:assert/strict'
import {eventIndex} from '../src/index3528.ts'
test('Letztes Ereignis bleibt je Kalb und Art korrekt, auch bei gleichem Datum',()=>{
 const row={calf_id:'a',kind:'feeding',event_date:'2026-03-02'}
 const history=[row,{...row,event_date:'2026-01-01'},{...row},{...row,kind:'health'},{...row,calf_id:'b',event_date:'2026-04-04'}]
 const index=eventIndex(history)
 assert.equal(index.latest('a','feeding'),row)
 assert.equal(index.latest('a','health'),history[3])
 assert.equal(index.latest('b','feeding'),history[4])
 assert.equal(index.latest('b','health'),undefined)
 assert.deepEqual(index.calfEvents('a'),history.slice(0,4))
 assert.deepEqual(index.calfEvents('c'),[])
})
test('100.000 Ereignisse für 1.000 Kälber bleiben vollständig zugeordnet',()=>{
 const data=Array.from({length:100000},(_,i)=>({calf_id:String(i%1000),kind:'feeding',event_date:'2026-01-'+String(1+Math.floor(i/1000)%28).padStart(2,'0')}))
 const {calfEvents,latest}=eventIndex(data)
 for(let i=0;i<1000;i++){
  assert.equal(calfEvents(String(i)).length,100)
  assert.equal(latest(String(i),'feeding').event_date,'2026-01-28')
 }
})
