import {test} from 'node:test';import assert from 'node:assert/strict';import {resolveRegion,areaName,shade} from '../src/area-model.ts';
const row={postalCode:'95643',name:'Tirschenreuth',federalState:{name:'Bayern'},governmentRegion:{name:'Oberpfalz'},district:{name:'Tirschenreuth'}};
test('PLZ and town exact match, Bavaria district',()=>{assert.equal(areaName(resolveRegion([row],'95643',' tirschenreuth ')),'Oberpfalz');assert.equal(resolveRegion([row],'95644','Tirschenreuth'),undefined);assert.equal(resolveRegion([row],'95643','Other'),undefined)});
test('ambiguous matches are not assigned',()=>assert.equal(resolveRegion([row,{...row,district:{name:'Other'}}],'95643','Tirschenreuth'),undefined));
test('density colors distinguish zero and high',()=>assert.notEqual(shade(0),shade(11)));
