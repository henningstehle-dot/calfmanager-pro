import test from 'node:test';
import assert from 'node:assert/strict';
import {roundFeedingPortion,weaningDay,weaningLiters,weaningLabel} from '../src/weaning-model.ts';
const w={start_date:'2026-11-28',days:10,liters:8};
test('weaning starts with first reduction and ends at zero',()=>{assert.equal(weaningDay(w,'2026-11-28'),1);assert.equal(weaningLiters(w,'2026-11-28'),7.2);assert.equal(weaningLiters(w,'2026-12-07'),0);assert.equal(weaningLiters(w,'2027-01-01'),0);assert.equal(weaningLabel(w,'2026-12-07'),'Abgetränkt')});
test('individual starting amounts and duration',()=>{assert.equal(weaningLiters({...w,days:4,liters:6},'2026-11-29'),3);assert.equal(weaningLiters(w,'2026-11-27'),8)});

test('weaning uses half-liter portions for two and three daily feedings',()=>{
 for(const feedings of [2,3]){
  const portions=Array.from({length:10},(_,i)=>roundFeedingPortion(weaningLiters(w,new Date(Date.UTC(2026,10,28+i)).toISOString().slice(0,10))/feedings));
  assert.equal(portions[0],feedings===2?3.5:2.5);
  assert.equal(portions[9],0);
  assert.ok(portions.every((v,i)=>Number.isInteger(v*2)&&(i===0||v<=portions[i-1])));
 }
 assert.equal(roundFeedingPortion(2.24),2);
 assert.equal(roundFeedingPortion(2.25),2.5);
 assert.equal(roundFeedingPortion(2.75),3);
});
