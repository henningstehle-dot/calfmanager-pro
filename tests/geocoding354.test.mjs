import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmedHit} from '../src/farm-geocoding.ts';
const hit={lat:'49.9',lon:'12.3',address:{country_code:'de',postcode:'95643',house_number:'2',hamlet:'Gründlbach'}};
test('rural address with matching house and district',()=>assert.equal(confirmedHit([hit],'Gründlbach 2','95643'),hit));
test('wrong house or street is rejected',()=>{assert.equal(confirmedHit([hit],'Gründlbach 10','95643'),undefined);assert.equal(confirmedHit([hit],'Lengenfeld 2','95643'),undefined)});
test('ambiguous positions rejected',()=>assert.equal(confirmedHit([hit,{...hit,lat:'49.91'}],'Gründlbach 2','95643'),undefined));
