import test from 'node:test'
import assert from 'node:assert/strict'
import {checkStock,duplicate,birthIssue} from '../src/check3527.ts'
const calf={id:'a',farm_id:'one',ear_tag:'de 1',status:'active',birth_date:'2026-01-01',sex:'female'}
const today='2026-12-19'
test('Ohrmarken berücksichtigen Betrieb, Archiv, Leerzeichen und Großschreibung',()=>{
 assert(duplicate([{...calf,status:'archived'}],'one',' DE1 '))
 assert(!duplicate([calf],'two','DE1'))
 assert(!duplicate([calf],'one','DE1','a'))
})
test('Geburtsdatum ist real und nicht zukünftig',()=>{
 for(const bad of ['','2026-02-29','2026-12-20'])assert(birthIssue(bad,today))
 assert.equal(birthIssue(today,today),'')
})
test('Datenprüfung blendet fremde Tiere aus und ignoriert noch nicht geladene Boxen',()=>{
 const rows=[{...calf,box_id:'box'},{...calf,id:'b',farm_id:'two'}]
 assert.equal(checkStock('one',rows,null,null,today).findings.length,0)
 const r=checkStock('one',rows,[],[{calf_id:'b'},{calf_id:'a'}],today)
 assert.equal(r.unlinked,1)
 assert.equal(r.findings.length,1)
 assert.match(r.findings[0].message,/Box/)
})
test('Fehlende Angaben und doppelte Ohrmarken werden pro Tier gruppiert',()=>{
 const rows=[calf,{...calf,id:'b',ear_tag:'DE1',sex:''},{...calf,id:'c',ear_tag:' ',birth_date:''}]
 const r=checkStock('one',rows,[],[],today)
 assert.equal(r.findings.length,3)
 assert.match(r.findings[1].message,/mehrfach.*Geschlecht/)
 assert.match(r.findings[2].message,/Ohrmarke.*Geburtsdatum/)
})
