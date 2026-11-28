import test from 'node:test';
import assert from 'node:assert/strict';
import {weaningDay,weaningLiters,weaningLabel} from '../src/weaning-model.ts';
const w={start_date:'2026-11-28',days:10,liters:8};
test('weaning starts with first reduction and ends at zero',()=>{assert.equal(weaningDay(w,'2026-11-28'),1);assert.equal(weaningLiters(w,'2026-11-28'),7.2);assert.equal(weaningLiters(w,'2026-12-07'),0);assert.equal(weaningLiters(w,'2027-01-01'),0);assert.equal(weaningLabel(w,'2026-12-07'),'Abgetränkt')});
test('individual starting amounts and duration',()=>{assert.equal(weaningLiters({...w,days:4,liters:6},'2026-11-29'),3);assert.equal(weaningLiters(w,'2026-11-27'),8)});
